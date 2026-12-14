#!/usr/bin/env python3
"""Promote byte-verified Wikimedia Commons staged covers for uncovered Sacred Places."""

from __future__ import annotations

import hashlib
import io
import json
import pathlib
import ssl
import sys
import time
import urllib.error
import urllib.request
import certifi
from PIL import Image, ImageOps

SSL_CTX = ssl.create_default_context(cafile=certifi.where())

ROOT = pathlib.Path(__file__).resolve().parents[2]
STAGING_PATH = ROOT / "data/geography/research/sacred-atlas-142-uncovered-commons-staging-20261207.v1.json"
APPROVED_PATH = ROOT / "data/geography/approved-place-media.v1.json"
ASSET_DIR = ROOT / "assets/approved/place-media"

USER_AGENT = "AdOrientemMediaBot/1.0 (https://ad-orientem.org) Python-urllib"
MAX_DIM = 1600
HELD_PLACES = {
    "place:CU:el-cobre-caridad-basilica",
    "place:KW:holy-family-cocathedral-kuwait-city",
    "place:DE:friedhofskirche-st-michael-altoetting",
    "place:FR:basilique-saint-bernard-fontaine-les-dijon",
    "place:FR:saint-louis-de-gonzague-pau",
}


def fetch_bytes(url: str, retries: int = 4) -> bytes:
    last_err: Exception | None = None
    for attempt in range(retries):
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        try:
            with urllib.request.urlopen(req, timeout=30, context=SSL_CTX) as resp:
                return resp.read()
        except urllib.error.HTTPError as err:
            last_err = err
            if err.code in (429, 500, 502, 503, 504) and attempt < retries - 1:
                retry_after = err.headers.get("Retry-After") if err.headers else None
                wait = float(retry_after) if (retry_after and retry_after.isdigit()) else (2.0 ** (attempt + 1))
                time.sleep(min(wait, 20.0))
                continue
            raise
        except Exception as err:
            last_err = err
            if attempt < retries - 1:
                time.sleep(1.5 * (attempt + 1))
                continue
            raise
    assert last_err is not None
    raise last_err


def normalize_to_webp(raw: bytes) -> tuple[bytes, int, int, str]:
    with Image.open(io.BytesIO(raw)) as img:
        img = ImageOps.exif_transpose(img)
        if img.mode not in ("RGB", "RGBA"):
            img = img.convert("RGB")
        w, h = img.size
        if max(w, h) > MAX_DIM:
            scale = MAX_DIM / float(max(w, h))
            w = max(1, int(round(w * scale)))
            h = max(1, int(round(h * scale)))
            img = img.resize((w, h), Image.Resampling.LANCZOS)
        out = io.BytesIO()
        img.save(out, format="WEBP", quality=82, method=4)
        webp_bytes = out.getvalue()
    orientation = "portrait" if h > w else "landscape"
    return webp_bytes, w, h, orientation


def build_alt(name: str, city: str, country: str, lang: str) -> str:
    loc = ", ".join([x for x in (city, country) if x])
    if lang == "fr":
        base = f"Photographie documentaire extérieure du sanctuaire ou lieu sacré : {name}"
        return f"{base} ({loc})." if loc else f"{base}."
    base = f"Documentary exterior photograph of the Catholic sacred place: {name}"
    return f"{base} ({loc})." if loc else f"{base}."


def main() -> int:
    ASSET_DIR.mkdir(parents=True, exist_ok=True)
    staging = json.loads(STAGING_PATH.read_text(encoding="utf-8"))
    approved = json.loads(APPROVED_PATH.read_text(encoding="utf-8"))

    existing_ids = {item["place_id"] for item in approved.get("items", [])}
    existing_sha1s = {item.get("source_sha1") for item in approved.get("items", []) if item.get("source_sha1")}

    promoted = 0
    skipped = []

    places = staging.get("places") or staging.get("records") or []
    for place in places:
        place_id = place.get("place_id")
        if not place_id or place_id in existing_ids or place_id in HELD_PLACES:
            continue
        verified_candidates = [c for c in place.get("candidates", []) if c.get("byte_verified")]
        if not verified_candidates:
            continue

        chosen = None
        for cand in verified_candidates:
            sha1 = cand.get("source_sha1")
            if not sha1 or sha1 in existing_sha1s:
                continue
            url = cand.get("image_url")
            if not url:
                continue
            try:
                raw = fetch_bytes(url)
                actual_sha1 = hashlib.sha1(raw).hexdigest()
                if actual_sha1 != sha1:
                    skipped.append((place_id, f"sha1_mismatch:{actual_sha1}!={sha1}"))
                    continue
                webp_bytes, w, h, orientation = normalize_to_webp(raw)
                chosen = (cand, sha1, webp_bytes, w, h, orientation)
                break
            except Exception as err:
                skipped.append((place_id, f"download_or_decode_error:{err}"))
                time.sleep(0.5)
                continue

        if not chosen:
            continue

        cand, sha1, webp_bytes, w, h, orientation = chosen
        rel_asset = f"assets/approved/place-media/ao-20261208-{sha1[:12]}.webp"
        out_path = ROOT / rel_asset
        out_path.write_bytes(webp_bytes)
        deriv_sha256 = hashlib.sha256(webp_bytes).hexdigest()

        name = str(place.get("name") or place_id).strip()
        city = str(place.get("city") or "").strip()
        country = str(place.get("country_code") or "").strip()

        record = {
            "place_id": place_id,
            "status": "APPROVED",
            "asset_path": rel_asset,
            "source_url": str(cand["source_url"]).replace("'", "%27").replace(" ", "%20"),
            "source_sha1": sha1,
            "derivative_sha256": deriv_sha256,
            "credit": cand.get("author") or cand.get("credit") or "Wikimedia Commons contributor",
            "license": cand["license"],
            "license_url": cand["license_url"],
            "rights_verified": True,
            "subject_verified": True,
            "crop_reviewed": True,
            "width": w,
            "height": h,
            "orientation": orientation,
            "alt_en": build_alt(name, city, country, "en"),
            "alt_fr": build_alt(name, city, country, "fr"),
            "changes_en": "Original Wikimedia Commons image EXIF-normalized, resized to max 1600px, encoded as WebP without cropping or retouching.",
            "changes_fr": "Image originale Wikimedia Commons normalisée EXIF, redimensionnée à 1 600 px max et encodée en WebP sans recadrage ni retouche.",
            "reviewed_at": "2026-12-08",
            "review_method": "User-authorized batch promotion (2026-12-08) from SHA-1, license and credit verified Wikimedia Commons staging.",
            "source_place_ref": "ATLAS_PROMOTION_2026-12-08",
        }
        approved["items"].append(record)
        existing_ids.add(place_id)
        existing_sha1s.add(sha1)
        promoted += 1
        if promoted % 10 == 0:
            print(f"[places] promoted={promoted} ({place_id})", flush=True)
        time.sleep(0.15)

    APPROVED_PATH.write_text(json.dumps(approved, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    print(json.dumps({"promoted": promoted, "total_approved_place_media": len(approved["items"]), "skipped": len(skipped), "skipped_sample": skipped[:10]}, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
