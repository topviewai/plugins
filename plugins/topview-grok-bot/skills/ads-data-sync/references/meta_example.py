"""Meta ads -> Ads Studio, read-only. A starting point, not a finished tool.

Uses the Marketing API insights endpoint with the user's own read-only access token, kept on their machine
in the environment (META_ACCESS_TOKEN). The token never goes into this script or to Ads Studio.

Run:  python3 meta_example.py act_<id> [days]
"""
import datetime as dt
import json
import os
import sys
import urllib.parse
import urllib.request
from zoneinfo import ZoneInfo

from ads_upload import upload_batch

GRAPH = "https://graph.facebook.com/v21.0"  # PLATFORM-SPECIFIC: use the API version your app is on
# PLATFORM-SPECIFIC: the one conversion you count. "purchase" already includes the pixel's own
# "offsite_conversion.fb_pixel_purchase"; adding both would count each pixel purchase twice.
PURCHASE = {"purchase"}


def get(path, **params):
    params["access_token"] = os.environ["META_ACCESS_TOKEN"]
    url = f"{GRAPH}/{path}?{urllib.parse.urlencode(params)}"
    while url:
        with urllib.request.urlopen(url, timeout=120) as response:
            page = json.loads(response.read())
        yield from page.get("data", [page] if "data" not in page else [])
        url = page.get("paging", {}).get("next")


def count(entries, kinds):
    return sum(float(item["value"]) for item in entries or [] if item.get("action_type") in kinds) if entries is not None else None


def total(entries):
    """Video fields come as a list of {action_type, value}; add them up (None when Meta sent nothing)."""
    return sum(float(item["value"]) for item in entries) if entries else None


def main():
    account_id = sys.argv[1]
    days = int(sys.argv[2]) if len(sys.argv) > 2 else 30
    info = next(get(account_id, fields="name,currency,timezone_name"))
    today = dt.datetime.now(ZoneInfo(info["timezone_name"])).date()
    end = today - dt.timedelta(days=1)
    start = end - dt.timedelta(days=days - 1)
    account = {
        "platform": "meta", "accountId": account_id, "name": info["name"], "currency": info["currency"],
        "timezone": info["timezone_name"], "conversionAction": "Purchase", "resultType": "purchase", "completeThrough": end.isoformat(),
    }

    # --- PLATFORM-SPECIFIC: one row per ad per day ---
    creatives, links, daily = {}, {}, []
    for row in get(f"{account_id}/insights", level="ad", time_increment=1,
                   time_range=json.dumps({"since": start.isoformat(), "until": end.isoformat()}),
                   fields="ad_id,ad_name,adset_id,adset_name,campaign_id,campaign_name,spend,impressions,reach,clicks,inline_link_clicks,"
                          "actions,action_values,video_play_actions,video_thruplay_watched_actions,video_p25_watched_actions,"
                          "video_p50_watched_actions,video_p75_watched_actions,video_p100_watched_actions,video_avg_time_watched_actions"):
        creative_id = row["ad_id"]  # swap for the creative's video id if several ads share one video
        creatives.setdefault(creative_id, {"creativeId": creative_id, "title": row.get("ad_name") or creative_id})
        links[row["ad_id"]] = {
            "linkId": row["ad_id"], "campaignId": row["campaign_id"], "campaignName": row.get("campaign_name"),
            "adGroupId": row["adset_id"], "adGroupName": row.get("adset_name"), "creativeId": creative_id,
        }
        daily.append({
            "linkId": row["ad_id"], "date": row["date_start"],
            "spend": float(row.get("spend", 0)), "impressions": int(row.get("impressions", 0)), "clicks": int(row.get("clicks", 0)),
            "conversions": count(row.get("actions") or [], PURCHASE), "value": count(row.get("action_values") or [], PURCHASE),
            # Optional video and click fields (Ads overview): 3-second plays are actions of type video_view
            "reach": int(row["reach"]) if row.get("reach") else None,
            "linkClicks": int(row["inline_link_clicks"]) if row.get("inline_link_clicks") else None,
            "hookViews": count(row.get("actions") or [], {"video_view"}) or None,
            "holdViews": total(row.get("video_thruplay_watched_actions")),
            "videoPlays": total(row.get("video_play_actions")),
            "videoP25": total(row.get("video_p25_watched_actions")),
            "videoP50": total(row.get("video_p50_watched_actions")),
            "videoP75": total(row.get("video_p75_watched_actions")),
            "videoP100": total(row.get("video_p100_watched_actions")),
            "avgWatchSeconds": total(row.get("video_avg_time_watched_actions")),
        })

    # Ad set totals per day are the sum of their ads here; fetch level=adset instead if some ads are filtered out.
    groups = {}
    for row in daily:
        group = links[row["linkId"]]["adGroupId"]
        acc = groups.setdefault((group, row["date"]), {"adGroupId": group, "date": row["date"], "spend": 0.0, "impressions": 0, "clicks": 0, "conversions": 0.0, "value": 0.0})
        for name in ("spend", "impressions", "clicks", "conversions", "value"):
            acc[name] += row[name] or 0

    upload_batch(account, {"from": start.isoformat(), "to": end.isoformat()},
                 creatives.values(), links.values(), daily, groups.values())


if __name__ == "__main__":
    main()
