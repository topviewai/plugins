#!/usr/bin/env python3
"""Send one local file to Topview and check that it arrived.

    python3 send_file.py <<'JSON'
    {"file": "/path/final.mp4", "upload": {"endpoint": "...", "ticket": "..."}}
    JSON

`upload` is what attach_topview_ad_creative returned: the file goes in parts, and a later call
continues where it stopped. For an address from one of the prepare tools use
{"file": "...", "uploadUrl": "...", "requiredHeaders": {...}}: the file goes in one piece,
up to three times.

Every call answers within about 40 seconds ("wait" in the JSON changes that), while the upload goes on
in the background. The answer is one line of JSON:
  stored     exit 0   the file is there and matches this one
  uploading  exit 3   not finished: run the same command again
  failed     exit 1   not there: `reason` says why, `next` what to do

Needs Python 3.8 or later and nothing else. The address and the ticket are never written to disk or shown.
"""

from __future__ import annotations

import functools
import hashlib
import ipaddress
import json
import mimetypes
import os
import random
import ssl
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlsplit

PAUSES = (1, 2, 4, 8, 15, 30)  # seconds before each new try of a part
SINGLE_PAUSES = (3, 10)  # before the second and third try of a whole file
WAIT = 40  # one call, shorter than the usual command limit
SILENT = 15  # no sign of life from the background process for this long: it is gone
SOCKET_TIMEOUT = 60
FAST = 2 * 1024 * 1024  # bytes per second from which three parts go at the same time
AGENT = "topview-upload/1"
MAC_ROOTS = "/System/Library/Keychains/SystemRootCertificates.keychain"
AGAIN = "Not finished. Run the same command again."
CONTINUE = "Not in Topview yet; say so. To continue, call attach_topview_ad_creative again with the same creativeId, fileName and fileSize, then run this with the new upload."
PREPARE = "Not in Topview; say so and create nothing from it. To try again, prepare a new upload address first."


class Failed(Exception):
    """Stop: `again` tells whether another try can help."""

    def __init__(self, reason: str, status: int = 0, part: int = 0, tries: int = 0, final: bool = False):
        super().__init__(reason)
        self.reason, self.status, self.part, self.tries, self.final = reason, status, part, tries, final


@functools.lru_cache(maxsize=None)
def tls() -> ssl.SSLContext:
    context = ssl.create_default_context()
    if sys.platform == "darwin":  # the Python an app brings along can miss roots that macOS trusts
        try:
            context.load_verify_locations(cadata=subprocess.run(
                ["/usr/bin/security", "find-certificate", "-a", "-p", MAC_ROOTS],
                stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=10, check=True).stdout.decode("ascii"))
        except (OSError, ValueError, subprocess.SubprocessError):  # ssl.SSLError is an OSError
            pass
    if not context.get_ca_certs():
        for path in ("/etc/ssl/cert.pem", "/etc/ssl/certs/ca-certificates.crt"):
            if os.path.exists(path):
                context.load_verify_locations(path)
                break
    return context


def this_computer(host) -> bool:
    try:
        return ipaddress.ip_address(host).is_loopback
    except ValueError:
        return False


def request(method: str, url: str, body=None, headers=None, size=None):
    """(status, headers, bytes). Status 0: no answer, the text says why."""
    parts = urlsplit(url)
    if parts.scheme != "https" and not this_computer(parts.hostname):
        raise Failed("the upload address is not https", final=True)
    headers = {"User-Agent": AGENT, **(headers or {})}
    if size is not None:
        headers["Content-Length"] = str(size)
    call = urllib.request.Request(url, data=body, method=method, headers=headers)
    try:
        with urllib.request.urlopen(call, timeout=SOCKET_TIMEOUT, context=tls() if parts.scheme == "https" else None) as answer:
            return answer.status, answer.headers, answer.read()
    except urllib.error.HTTPError as error:
        return error.code, error.headers, error.read()
    except (OSError, ValueError) as error:  # URLError, timeouts, a connection cut while sending
        why = getattr(error, "reason", error)
        return 0, {}, type(why).__name__.encode()


def md5(data: bytes) -> str:
    return hashlib.md5(data).hexdigest()  # what the storage calls the ETag; not a security check


def matches(etag, digest: str) -> bool:
    """False only when the storage names an MD5 and it is another one."""
    value = (etag or "").strip('"').lower()
    return len(value) != 32 or any(c not in "0123456789abcdef" for c in value) or value == digest


class Slice:
    """The whole file as a request body, counting what went out."""

    def __init__(self, path: str, progress):
        self.file, self.digest, self.progress = open(path, "rb"), hashlib.md5(), progress

    def read(self, count: int = -1) -> bytes:
        data = self.file.read(max(count, 1024 * 256) if count and count > 0 else -1)
        self.digest.update(data)
        self.progress(len(data))
        return data


class Job:
    def __init__(self, spec: dict, note=lambda **_: None):
        self.spec, self.note = spec, note
        self.path = spec["file"]
        self.stat = os.stat(self.path)
        self.bytes = self.stat.st_size
        self.sent, self.lock, self.started = 0, threading.Lock(), time.time()

    def count(self, size: int) -> None:
        with self.lock:
            self.sent += size
            self.note(sentBytes=self.sent)

    def unchanged(self) -> None:
        now = os.stat(self.path)
        if (now.st_size, now.st_mtime_ns) != (self.stat.st_size, self.stat.st_mtime_ns):
            raise Failed("the file changed while it was being sent", final=True)

    # In parts, to Ads Studio

    def ask(self, step: str, body: dict) -> dict:
        upload = self.spec["upload"]
        headers = {"Authorization": f"Bearer {upload['ticket']}", "Content-Type": "application/json"}
        status, why = 0, ""
        for pause in (*PAUSES[:4], None):
            status, _, raw = request("POST", f"{upload['endpoint'].rstrip('/')}/{step}", json.dumps(body).encode(), headers)
            try:
                answer = json.loads(raw)
            except ValueError:
                answer = {}
            if status == 200 and isinstance(answer, dict):
                return answer
            why = str(answer.get("message") or answer.get("error") or "") if isinstance(answer, dict) else ""
            if pause is None or (400 <= status < 500 and status not in (408, 425, 429)):
                break
            time.sleep(pause * random.uniform(0.8, 1.2))
        if not status:
            raise Failed(f"Topview could not be reached ({raw.decode(errors='replace')}): this command may have no network access")
        raise Failed(why or f"Topview answered {status}", status, final=step == "complete")

    def read(self, start: int, size: int) -> bytes:
        with open(self.path, "rb") as file:
            file.seek(start)
            return file.read(size)

    def send_part(self, part: dict) -> None:
        data = self.read(part["start"], part["bytes"])
        digest, status, why = md5(data), 0, ""
        for tries, pause in enumerate((*PAUSES, None), 1):
            status, headers, raw = request("PUT", part["url"], data, {"Content-Type": "application/octet-stream"}, len(data))
            if 200 <= status < 300 and matches(headers.get("ETag"), digest):
                return self.count(len(data))
            why = "it arrived damaged" if 200 <= status < 300 else f"the storage answered {status}" if status else f"connection lost ({raw.decode(errors='replace')})"
            if status in (401, 403, 404):  # the address ran out, or the upload was cleared: get a new list
                raise Failed(why, status, part["n"], tries)
            if pause is None:
                raise Failed(why, status, part["n"], tries, final=True)
            time.sleep(pause * random.uniform(0.8, 1.2))

    def in_parts(self, plan: dict) -> None:
        lists = 0
        while True:
            size = plan["partSize"]
            redo = [d["n"] for d in plan["done"] if not matches(d["etag"], md5(self.read((d["n"] - 1) * size, size)))]
            if redo:  # sent earlier from another version of this file
                plan = self.ask("parts", {"redo": redo})
            with self.lock:
                self.sent = 0
            self.count(sum(min(size, self.bytes - (d["n"] - 1) * size) for d in plan["done"] if d["n"] not in redo))
            missing = plan["parts"]
            if not missing:
                return
            try:
                before = time.time()
                self.send_part(missing[0])
                fast = missing[0]["bytes"] / max(time.time() - before, 0.001) > FAST
                with ThreadPoolExecutor(3 if fast else 1) as pool:
                    running = [pool.submit(self.send_part, part) for part in missing[1:]]
                    try:
                        for one in running:
                            one.result()
                    except Failed:
                        for one in running:
                            one.cancel()
                        raise
            except Failed as error:
                lists += 1
                if error.final or lists > 3:
                    raise
            plan = self.ask("parts", {})

    # In one piece

    def in_one(self, url: str, headers: dict) -> None:
        kinds = {key.lower() for key in headers}
        if "content-type" not in kinds:
            headers = {**headers, "Content-Type": mimetypes.guess_type(self.path)[0] or "application/octet-stream"}
        for tries, pause in enumerate((*SINGLE_PAUSES, None), 1):
            with self.lock:
                self.sent = 0
            body = Slice(self.path, self.count)
            try:
                status, answer, raw = request("PUT", url, body, headers, self.bytes)
            finally:
                body.file.close()
            if 200 <= status < 300 and matches(answer.get("ETag"), body.digest.hexdigest()):
                return
            why = "it arrived damaged" if 200 <= status < 300 else f"the storage answered {status}" if status else f"connection lost ({raw.decode(errors='replace')})"
            if pause is None or status in (400, 401, 403, 404):
                raise Failed(why, status, 0, tries, final=True)
            time.sleep(pause * random.uniform(0.8, 1.2))

    def run(self) -> dict:
        if "upload" not in self.spec:
            self.in_one(self.spec["uploadUrl"], self.spec.get("requiredHeaders") or {})
            self.unchanged()
            return {"state": "stored", "bytes": self.bytes}
        stage = "send"
        try:
            plan = self.ask("parts", {})
            if plan.get("bytes") != self.bytes:
                raise Failed(f"this file has {self.bytes} bytes, but {plan.get('bytes')} were announced: give the right fileSize", final=True)
            if plan.get("mode") == "single":
                self.in_one(plan["uploadUrl"], plan.get("headers") or {})
                self.spec["upload"] = {**self.spec["upload"], "ticket": plan["ticket"]}
            else:
                self.in_parts(plan)
            self.unchanged()
            stage = "complete"
            return self.ask("complete", {})
        except Failed as error:
            if stage == "send":  # one line for the people who run the service; `complete` writes its own
                report = {"part": error.part, "status": error.status, "tries": error.tries, "sentBytes": self.sent, "seconds": time.time() - self.started}
                try:
                    self.once("failed", report)
                except Failed:
                    pass
            raise

    def once(self, step: str, body: dict) -> None:
        upload = self.spec["upload"]
        request("POST", f"{upload['endpoint'].rstrip('/')}/{step}", json.dumps(body).encode(),
                {"Authorization": f"Bearer {upload['ticket']}", "Content-Type": "application/json"})


class Note:
    """What the background process tells the next call. Never holds an address or a ticket."""

    def __init__(self, path: Path):
        self.path, self.data, self.lock, self.written = path, {}, threading.Lock(), 0.0

    def read(self) -> dict:
        try:
            return json.loads(self.path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return {}

    def write(self, now: bool = False, **more) -> None:
        with self.lock:
            self.data.update(more)
            if not now and time.time() - self.written < 1:
                return
            self.written = self.data["seen"] = time.time()
            fresh = self.path.with_suffix(f".{os.getpid()}")
            fresh.write_text(json.dumps(self.data), encoding="utf-8")
            os.replace(fresh, self.path)


def note_for(spec: dict) -> Note:
    stat = os.stat(spec["file"])
    target = spec["upload"]["ticket"] if "upload" in spec else spec["uploadUrl"]
    name = hashlib.sha256(f"{os.path.realpath(spec['file'])}|{stat.st_size}|{stat.st_mtime_ns}|{target}".encode()).hexdigest()[:32]
    folder = Path(tempfile.gettempdir()) / f"topview-upload-{getattr(os, 'getuid', lambda: 0)()}"
    if not folder.is_dir():  # WorkBuddy's Python fails on a folder that is there, even with exist_ok
        folder.mkdir(mode=0o700, exist_ok=True)
    for old in folder.iterdir():
        try:
            if time.time() - old.stat().st_mtime > 86400:
                old.unlink()
        except OSError:
            pass
    return Note(folder / f"{name}.json")


def background(spec: dict) -> None:
    note = note_for(spec)
    note.write(True, state="uploading", bytes=os.path.getsize(spec["file"]), sentBytes=0)
    stop = threading.Event()

    def alive() -> None:
        while not stop.wait(3):
            note.write(True)

    threading.Thread(target=alive, daemon=True).start()
    try:
        done = Job(spec, note.write).run()
        note.write(True, **done)
    except Failed as error:
        note.write(True, state="failed", reason=error.reason)
    except Exception as error:  # noqa: BLE001 - the next call has to learn that it ended
        note.write(True, state="failed", reason=type(error).__name__)
    finally:
        stop.set()


def start(spec: dict) -> None:
    detached = {"creationflags": 0x00000008 | 0x00000200} if os.name == "nt" else {"start_new_session": True}
    child = subprocess.Popen([sys.executable, os.path.abspath(__file__), "--background"], stdin=subprocess.PIPE,
                             stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, **detached)
    child.stdin.write(json.dumps(spec).encode())
    child.stdin.close()


def answer(code: int, **body) -> int:
    print(json.dumps(body, ensure_ascii=False))
    return code


def main() -> int:
    try:
        spec = json.loads(sys.stdin.read())
        spec["file"] = os.path.abspath(os.path.expanduser(spec["file"]))
        if not (spec.get("uploadUrl") or (spec["upload"]["endpoint"] and spec["upload"]["ticket"])):
            raise KeyError("uploadUrl")
    except (ValueError, KeyError, TypeError):
        return answer(2, state="failed", reason='expected JSON on standard input with "file" and either "upload" (endpoint, ticket) or "uploadUrl"')
    if not os.path.isfile(spec["file"]) or not os.path.getsize(spec["file"]):
        return answer(1, state="failed", reason="there is no such file, or it is empty")
    if "--background" in sys.argv:
        background(spec)
        return 0

    retry = CONTINUE if "upload" in spec else PREPARE
    note = note_for(spec)
    last = note.read()
    began = time.time()
    running = last.get("state") == "uploading" and time.time() - last.get("seen", 0) < SILENT
    stopped = last.get("state") == "uploading" and not running
    if last.get("state") != "stored" and not running:
        note.write(True, state="uploading", bytes=os.path.getsize(spec["file"]), sentBytes=0)
        start(spec)
    try:
        limit = min(max(float(spec.get("wait", WAIT)), 1), 3600)
    except (TypeError, ValueError):
        limit = WAIT
    while True:
        now = note.read()
        if now.get("state") == "stored":
            return answer(0, **{key: value for key, value in now.items() if key not in ("seen", "sentBytes")})
        if now.get("state") == "failed":
            return answer(1, state="failed", reason=now.get("reason"), sentBytes=now.get("sentBytes", 0), bytes=now.get("bytes"), next=retry)
        if time.time() - now.get("seen", began) > SILENT:
            return answer(3, state="uploading", sentBytes=now.get("sentBytes", 0), bytes=now.get("bytes"), next=AGAIN)
        if time.time() - began > limit:
            hint = AGAIN
            if stopped and "upload" not in spec:
                hint += ' This app ends the upload together with the command: add "wait" (seconds) to the JSON and allow the command that long.'
            return answer(3, state="uploading", sentBytes=now.get("sentBytes", 0), bytes=now.get("bytes"), next=hint)
        time.sleep(0.5)


if __name__ == "__main__":
    sys.exit(main())
