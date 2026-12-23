"""Google Ads -> Ads Studio, read-only. A starting point, not a finished tool.

Needs the official client (pip install google-ads) and the user's own google-ads.yaml on their machine
(created when they authorize read-only access; it holds their OAuth refresh token,
so it never goes into this script or to Ads Studio).

Run:  python3 google_ads_example.py <customer_id> [days]
Daily: the OS scheduler runs it with days=30; the first run uses days=90.
"""
import datetime as dt
import sys
from zoneinfo import ZoneInfo

from google.ads.googleads.client import GoogleAdsClient  # PLATFORM-SPECIFIC

from ads_upload import upload_batch


def rows(service, customer_id, query):
    for batch in service.search_stream(customer_id=customer_id, query=query):
        yield from batch.results


def main():
    customer_id = sys.argv[1].replace("-", "")
    days = int(sys.argv[2]) if len(sys.argv) > 2 else 30
    client = GoogleAdsClient.load_from_storage()  # reads the user's local google-ads.yaml
    service = client.get_service("GoogleAdsService")

    # --- PLATFORM-SPECIFIC: account ---
    customer = next(rows(service, customer_id, "SELECT customer.id, customer.descriptive_name, customer.currency_code, customer.time_zone FROM customer")).customer
    today = dt.datetime.now(ZoneInfo(customer.time_zone)).date()
    end = today - dt.timedelta(days=1)  # assume yesterday is complete; move back a day if your numbers still change
    start = end - dt.timedelta(days=days - 1)
    account = {
        "platform": "google",
        "accountId": str(customer.id),
        "name": customer.descriptive_name,
        "currency": customer.currency_code,
        "timezone": customer.time_zone,
        "conversionAction": "Purchase",  # say which conversion the conversions column counts
        "completeThrough": end.isoformat(),
    }

    # --- PLATFORM-SPECIFIC: one row per ad per day ---
    query = f"""
        SELECT segments.date, campaign.id, campaign.name, ad_group.id, ad_group.name,
               ad_group_ad.ad.id, ad_group_ad.ad.name, ad_group_ad.status,
               metrics.cost_micros, metrics.impressions, metrics.clicks, metrics.conversions, metrics.conversions_value
        FROM ad_group_ad
        WHERE segments.date BETWEEN '{start}' AND '{end}'"""
    creatives, links, daily = {}, {}, []
    for row in rows(service, customer_id, query):
        ad = row.ad_group_ad.ad
        # The ad id stands in for the creative here. For video ads you may prefer the YouTube video id
        # (an extra query on the ad's video asset), so the same video in several ads counts as one creative.
        creative_id = str(ad.id)
        creatives.setdefault(creative_id, {"creativeId": creative_id, "title": ad.name or creative_id})
        link_id = f"{row.ad_group.id}~{ad.id}"
        links[link_id] = {
            "linkId": link_id,
            "campaignId": str(row.campaign.id), "campaignName": row.campaign.name,
            "adGroupId": str(row.ad_group.id), "adGroupName": row.ad_group.name,
            "creativeId": creative_id,
            "enabled": row.ad_group_ad.status.name == "ENABLED",
        }
        metrics = row.metrics
        daily.append({
            "linkId": link_id, "date": row.segments.date,
            "spend": metrics.cost_micros / 1_000_000, "impressions": metrics.impressions, "clicks": metrics.clicks,
            "conversions": metrics.conversions, "value": metrics.conversions_value,
        })

    # --- PLATFORM-SPECIFIC: ad group totals per day (same-group reference values) ---
    group_query = f"""
        SELECT segments.date, ad_group.id, metrics.cost_micros, metrics.impressions, metrics.clicks,
               metrics.conversions, metrics.conversions_value
        FROM ad_group WHERE segments.date BETWEEN '{start}' AND '{end}'"""
    groups = [{
        "adGroupId": str(row.ad_group.id), "date": row.segments.date,
        "spend": row.metrics.cost_micros / 1_000_000, "impressions": row.metrics.impressions, "clicks": row.metrics.clicks,
        "conversions": row.metrics.conversions, "value": row.metrics.conversions_value,
    } for row in rows(service, customer_id, group_query)]

    upload_batch(account, {"from": start.isoformat(), "to": end.isoformat()},
                 creatives.values(), links.values(), daily, groups)


if __name__ == "__main__":
    main()
