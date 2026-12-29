"""Exported report -> Ads Studio. For platforms without an API you can use: the user exports a daily
report (CSV) from the ad manager; this script only reads that file and uploads it.

Run:  python3 manual_export_example.py report.csv
Edit COLUMNS and ACCOUNT to match the export. Rows of one account per file.
"""
import csv
import sys

from ads_upload import upload_batch

# PLATFORM-SPECIFIC: the account this export is from
ACCOUNT = {"platform": "other", "accountId": "my-account", "name": "My account", "currency": "USD",
           "timezone": "America/Los_Angeles", "conversionAction": "Purchase"}

# PLATFORM-SPECIFIC: export column -> field
COLUMNS = {
    "Day": "date", "Campaign ID": "campaignId", "Campaign": "campaignName", "Ad group ID": "adGroupId",
    "Ad group": "adGroupName", "Ad ID": "linkId", "Creative ID": "creativeId", "Creative name": "title",
    "Cost": "spend", "Impressions": "impressions", "Clicks": "clicks", "Conversions": "conversions", "Conv. value": "value",
}


def number(text):
    text = (text or "").replace(",", "").replace("$", "").strip()
    return float(text) if text not in ("", "--") else None


def main():
    with open(sys.argv[1], newline="", encoding="utf-8-sig") as handle:
        records = [{COLUMNS[key]: value for key, value in row.items() if key in COLUMNS} for row in csv.DictReader(handle)]
    creatives, links, daily = {}, {}, []
    for record in records:
        creatives.setdefault(record["creativeId"], {"creativeId": record["creativeId"], "title": record.get("title") or record["creativeId"]})
        links[record["linkId"]] = {key: record[key] for key in ("linkId", "campaignId", "campaignName", "adGroupId", "adGroupName", "creativeId") if record.get(key)}
        daily.append({"linkId": record["linkId"], "date": record["date"],
                      **{name: number(record.get(name)) for name in ("spend", "impressions", "clicks", "conversions", "value")}})
    dates = sorted(row["date"] for row in daily)
    account = {**ACCOUNT, "completeThrough": dates[-1]}
    upload_batch(account, {"from": dates[0], "to": dates[-1]}, creatives.values(), links.values(), daily)


if __name__ == "__main__":
    main()
