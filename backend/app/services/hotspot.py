from typing import List, Dict, Any
from backend.app.services.duplicate import haversine_distance

def calculate_hotspots(issues: List[Dict[str, Any]], radius_meters: float = 500.0, min_issues: int = 3) -> List[Dict[str, Any]]:
    hotspots = []
    visited = set()

    active_issues = [i for i in issues if i.get("status") not in ["RESOLVED", "REJECTED"]]

    for i, issue in enumerate(active_issues):
        if issue["id"] in visited:
            continue

        cluster = [issue]
        cat_counts = {issue.get("category", "Other"): 1}

        for j, other in enumerate(active_issues):
            if i == j or other["id"] in visited:
                continue

            dist = haversine_distance(
                issue["latitude"], issue["longitude"],
                other["latitude"], other["longitude"]
            )

            if dist <= radius_meters:
                cluster.append(other)
                cat = other.get("category", "Other")
                cat_counts[cat] = cat_counts.get(cat, 0) + 1

        if len(cluster) >= min_issues:
            # Mark all in cluster as visited
            for item in cluster:
                visited.add(item["id"])

            avg_lat = sum(c["latitude"] for c in cluster) / len(cluster)
            avg_lon = sum(c["longitude"] for c in cluster) / len(cluster)
            top_category = max(cat_counts, key=cat_counts.get)

            hotspots.append({
                "cluster_id": f"hotspot-{len(hotspots) + 1}",
                "latitude": round(avg_lat, 6),
                "longitude": round(avg_lon, 6),
                "issue_count": len(cluster),
                "primary_category": top_category,
                "radius_meters": radius_meters,
                "description": f"{len(cluster)} {top_category.lower()} related issues reported within {radius_meters}m radius.",
                "issues": [{"id": c["id"], "title": c["title"], "category": c["category"]} for c in cluster]
            })

    return sorted(hotspots, key=lambda x: x["issue_count"], reverse=True)
