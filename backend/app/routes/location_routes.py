import requests
from fastapi import APIRouter, HTTPException, Query

router = APIRouter()


def _extract_location_fields(data: dict) -> dict:
    address = data.get("address") or {}

    area = (
        address.get("suburb")
        or address.get("neighbourhood")
        or address.get("residential")
        or address.get("quarter")
        or address.get("locality")
        or address.get("village")
        or address.get("hamlet")
        or address.get("road")
        or ""
    )

    district = (
        address.get("state_district")
        or address.get("county")
        or address.get("district")
        or address.get("city_district")
        or ""
    )

    city = (
        address.get("city")
        or address.get("town")
        or address.get("municipality")
        or address.get("village")
        or address.get("county")
        or ""
    )

    state = address.get("state") or ""
    country = address.get("country") or ""

    return {
        "city": city or district or "Unknown City",
        "district": district or city or "Unknown District",
        "area": area or city or "Unknown Area",
        "state": state,
        "country": country,
        "display_name": data.get("display_name") or "",
    }


@router.get("/reverse")
def reverse_geocode(
    lat: float = Query(..., ge=-90, le=90),
    lon: float = Query(..., ge=-180, le=180),
):
    try:
        response = requests.get(
            "https://nominatim.openstreetmap.org/reverse",
            params={
                "format": "jsonv2",
                "lat": lat,
                "lon": lon,
                "zoom": 18,
                "addressdetails": 1,
            },
            headers={"User-Agent": "SkinovaAI/1.0 (skin-health-screening-app)"},
            timeout=8,
        )
        response.raise_for_status()
        payload = response.json()
    except requests.RequestException as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Could not look up address details right now: {exc}",
        ) from exc

    parsed = _extract_location_fields(payload)
    return {
        "latitude": round(lat, 6),
        "longitude": round(lon, 6),
        **parsed,
    }
