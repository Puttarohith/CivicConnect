import math
from typing import List, Dict, Any

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    # Earth radius in meters
    R = 6371000.0
    
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)
    
    a = (math.sin(delta_phi / 2.0) ** 2 +
         math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2)
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    
    return R * c

def check_potential_duplicates(
    new_lat: float,
    new_lon: float,
    new_category: str,
    existing_issues: List[Dict[str, Any]],
    distance_threshold_meters: float = 300.0
) -> Dict[str, Any]:
    nearby_duplicates = []
    max_likelihood = 0.0

    for issue in existing_issues:
        # Ignore resolved or rejected issues
        if issue.get("status") in ["RESOLVED", "REJECTED"]:
            continue

        lat = issue.get("latitude")
        lon = issue.get("longitude")
        if lat is None or lon is None:
            continue

        dist = haversine_distance(new_lat, new_lon, lat, lon)
        if dist <= distance_threshold_meters:
            cat_match = (issue.get("category") == new_category)
            # Likelihood based on distance and category match
            dist_factor = max(0.0, (distance_threshold_meters - dist) / distance_threshold_meters)
            likelihood = (dist_factor * 0.6) + (0.4 if cat_match else 0.0)
            
            if likelihood > max_likelihood:
                max_likelihood = likelihood

            if likelihood >= 0.3:
                nearby_duplicates.append({
                    "id": issue.get("id"),
                    "title": issue.get("title"),
                    "distance_meters": round(dist, 1),
                    "category": issue.get("category"),
                    "status": issue.get("status"),
                    "likelihood": round(likelihood, 2)
                })

    return {
        "duplicate_likelihood": round(max_likelihood, 2),
        "nearby_duplicates": sorted(nearby_duplicates, key=lambda x: x["distance_meters"])
    }
