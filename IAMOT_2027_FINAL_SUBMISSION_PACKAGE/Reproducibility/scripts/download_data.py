"""Download every public input the notebooks use and cache it in notebooks/data/.

The notebooks download the same files on first run, so this script is optional. It is useful for fetching
everything once (about 20 minutes) before running the notebooks offline.

Usage:  python scripts/download_data.py            # all datasets
        python scripts/download_data.py --skip-tracts   # skip the parcel to tract file (slow)
"""
import argparse, io, os, sys, time
import pandas as pd
import requests

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT, "notebooks", "data")
BASE = "https://datacatalog.cookcountyil.gov/resource/{}.csv"
RES_CLASSES = ["202", "203", "204", "205", "206", "207", "208", "209",
               "210", "211", "212", "234", "278", "295"]
CLASS_SQL = "(" + ",".join(f"'{c}'" for c in RES_CLASSES) + ")"


def socrata(dataset, select, where, path, page=200_000, tries=5):
    """Download a filtered Socrata dataset in pages, with retries, and cache it as parquet."""
    if os.path.exists(path):
        print(f"cached  {os.path.relpath(path, ROOT)}")
        return
    t, parts, offset = time.time(), [], 0
    while True:
        params = {"$select": select, "$where": where, "$order": ":id", "$limit": page, "$offset": offset}
        for attempt in range(tries):
            try:
                r = requests.get(BASE.format(dataset), params=params, timeout=300)
                r.raise_for_status()
                chunk = pd.read_csv(io.StringIO(r.text), dtype=str)
                break
            except (requests.RequestException, pd.errors.ParserError) as e:
                if attempt == tries - 1:
                    raise
                print(f"  retry {attempt + 1} after {type(e).__name__}")
                time.sleep(5 * (attempt + 1))
        parts.append(chunk)
        offset += page
        if len(chunk) < page:
            break
    df = pd.concat(parts, ignore_index=True)
    df.to_parquet(path, index=False)
    print(f"saved   {os.path.relpath(path, ROOT)}: {len(df):,} rows in {time.time() - t:.0f}s")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--skip-tracts", action="store_true")
    args = ap.parse_args()
    os.makedirs(DATA_DIR, exist_ok=True)
    d = lambda name: os.path.join(DATA_DIR, name)

    # Assessed values by year (mailed, certified and Board of Review), 2016 to 2026
    for y in range(2016, 2027):
        socrata("uzyt-m557", "pin,year,class,township_code,township_name,nbhd,mailed_tot,certified_tot,board_tot",
                f"year='{y}' AND class in {CLASS_SQL}", d(f"av_{y}.parquet"))
    # Parcel sales, 2018 to 2026
    socrata("wvhk-k5uv",
            "pin,year,township_code,nbhd,class,sale_date,sale_price,doc_no,deed_type,is_multisale,"
            "num_parcels_sale,sale_type,sale_filter_same_sale_within_365,sale_filter_less_than_10k,"
            "sale_filter_deed_type",
            f"year between 2018 and 2026 AND class in {CLASS_SQL}", d("sales.parquet"))
    # 2019 values at every stage (archived dataset)
    socrata("uqb9-r7vn",
            "pin,class,nbhd,town,town_name,model_result,pipeline_result,first_pass,certified,bor_result,appealed",
            "year='2019' AND pipeline_result IS NOT NULL", d("stages_2019.parquet"))
    # 2020 COVID adjustment replication file
    socrata("sypz-gxn2",
            "pin10,town,town_name,nbhd,class,triad_name,reference,reference_value,covid_19_adjustment,adjusted_value",
            "triad_name='South'", d("covid_2020.parquet"))
    # Neighborhood centroids (Notebook 6, spatial test)
    for y in (2019, 2020):
        p = d(f"nbhd_xy_{y}.csv")
        if not os.path.exists(p):
            r = requests.get(BASE.format("nj4t-kc8j"), timeout=300, params={
                "$select": "nbhd_code,avg(lat) as mlat,avg(lon) as mlon,count(*) as n",
                "$where": f"year='{y}'", "$group": "nbhd_code", "$limit": 5000})
            r.raise_for_status(); open(p, "w").write(r.text); print(f"saved   {os.path.relpath(p, ROOT)}")
    # Parcel to census tract (Notebook 5)
    if not args.skip_tracts:
        socrata("nj4t-kc8j", "pin,census_acs5_tract_geoid,census_tract_geoid", "year='2022'",
                d("pin_tract_2022.parquet"))
    print("Done. Census ACS tract data are fetched by Notebook 5 from api.census.gov.")


if __name__ == "__main__":
    sys.exit(main())
