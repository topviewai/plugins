"""Upload one ad account's data to Ads Studio as one batch. Platform-neutral.

Use it from a platform script:

    from ads_upload import upload_batch
    upload_batch(account, {"from": "2026-09-01", "to": "2026-11-29"},
                 creatives, links, daily, ad_group_daily, placements)

Environment:
    ADS_STUDIO_BASE        https://www.topview.ai/ads-studio (the part before /api/ingest/ads in the upload spec)
    ADS_STUDIO_UPLOAD_KEY  the Ads Studio upload key (create_topview_ad_upload_key); not a platform credential

Rows follow get_topview_ad_upload_spec (dataset "ads"). Send raw sums only; leave unknown numbers as None.
Nothing changes in Ads Studio until the final part arrives and every part is valid; if anything fails,
the account's old data stays and this exits non-zero so the scheduler log shows the failure.
"""
import json
import os
import ssl
import subprocess
import sys
import time
import urllib.error
import urllib.request

PART_BYTES = 1_500_000  # one request may hold at most 2 MB; a daily row with the video fields is about 350 bytes
TABLES = ("creatives", "links", "daily", "adGroupDaily", "placements")


def _tls():
    """The usual certificate checks. The Python an app brings along can miss roots that macOS trusts: add those."""
    context = ssl.create_default_context()
    if sys.platform == "darwin":
        try:
            context.load_verify_locations(cadata=subprocess.run(
                ["/usr/bin/security", "find-certificate", "-a", "-p", "/System/Library/Keychains/SystemRootCertificates.keychain"],
                stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=10, check=True).stdout.decode("ascii"))
        except (OSError, ValueError, subprocess.SubprocessError):
            pass
    return context


def _post(base, key, body):
    request = urllib.request.Request(
        f"{base.rstrip('/')}/api/ingest/ads",
        data=json.dumps(body, ensure_ascii=False).encode(),
        method="POST",
        # Name the script in the User-Agent: the default one of some HTTP libraries is blocked.
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json", "User-Agent": "ads-sync/1.0"},
    )
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=120, context=_tls()) as response:
                return response.status, json.loads(response.read() or b"{}")
        except urllib.error.HTTPError as error:
            if error.code in (429, 503) and attempt < 2:
                time.sleep(5 * (attempt + 1))
                continue
            return error.code, json.loads(error.read() or b"{}")
    return 0, {}


def _split(rows):
    """Group (table, row) pairs so that each group stays under PART_BYTES."""
    chunks, size = [[]], 0
    for name, row in rows:
        length = len(json.dumps(row, ensure_ascii=False).encode()) + 2
        if chunks[-1] and size + length > PART_BYTES:
            chunks.append([])
            size = 0
        chunks[-1].append((name, row))
        size += length
    return chunks


def upload_batch(account, date_range, creatives, links, daily, ad_group_daily=(), placements=(), note=None):
    base = os.environ["ADS_STUDIO_BASE"]
    if not base.startswith("https://"):
        sys.exit("ADS_STUDIO_BASE must start with https:// (the upload key is sent to it)")
    key = os.environ["ADS_STUDIO_UPLOAD_KEY"]
    tables = {"creatives": list(creatives), "links": list(links), "daily": list(daily),
              "adGroupDaily": list(ad_group_daily), "placements": list(placements)}
    rows = [(name, row) for name in TABLES for row in tables[name]]
    chunks = _split(rows)
    batch_id = f"{account['platform']}-{account['accountId']}-{time.strftime('%Y%m%d%H%M%S')}"
    result = {}
    for index, chunk in enumerate(chunks):
        final = index == len(chunks) - 1
        part = {"batch": {"id": batch_id, "part": index + 1, "final": final}, "account": account}
        for name in TABLES:
            part[name] = [row for table, row in chunk if table == name]
        if final:
            part["range"] = date_range
            part["run"] = {"status": "success", "rows": len(rows), "asOf": account.get("completeThrough"), **({"note": note} if note else {})}
        status, result = _post(base, key, part)
        if status != 200:
            print(f"upload failed at part {index + 1}: {status} {json.dumps(result)[:500]}", file=sys.stderr)
            print("Nothing was replaced; the old data in Ads Studio stays.", file=sys.stderr)
            sys.exit(1)
    print(f"{account['platform']} {account['accountId']}: {len(rows)} rows, {date_range['from']} to {date_range['to']} -> {result.get('state')}")
    return result
