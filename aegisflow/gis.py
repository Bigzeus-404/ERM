import json
from typing import Dict, List, Optional

class GISAssetMapper:
    """
    Simulates local, offline-first GIS & Physical-to-Logical Corporate Network Topology caching.
    Responders can load offline mapping tiles or logical subnets to isolate physical threat clusters
    (e.g., infected physical servers or terminals on local campus floors) without internet access.
    """

    def __init__(self):
        # Local mock asset registry with coordinates (representing rooms / desk locations) and subnets
        self.asset_registry = {
            "HQ-SRV-01": {
                "name": "Primary Database Cluster server-room",
                "subnet": "10.15.1.10",
                "location": {"floor": 3, "room": "301A", "lat": 37.7749, "lon": -122.4194},
                "criticality": "HIGH"
            },
            "HQ-DEV-44": {
                "name": "Engineering Workstation 44",
                "subnet": "10.15.2.44",
                "location": {"floor": 2, "room": "205-B", "lat": 37.7750, "lon": -122.4192},
                "criticality": "MEDIUM"
            },
            "HQ-EXEC-01": {
                "name": "C-Suite Executive Presentation Laptop",
                "subnet": "10.15.3.100",
                "location": {"floor": 5, "room": "512", "lat": 37.7745, "lon": -122.4198},
                "criticality": "HIGH"
            },
            "HQ-PRN-09": {
                "name": "Reception Desk Printer",
                "subnet": "10.15.4.12",
                "location": {"floor": 1, "room": "Lobby", "lat": 37.7752, "lon": -122.4190},
                "criticality": "LOW"
            }
        }

    def resolve_subnet_to_physical_asset(self, subnet_ip: str) -> Optional[Dict]:
        """
        Translates logical IP networks to physical corporate campus assets and geolocations
        representing offline GIS mapping targets.
        """
        for asset_id, info in self.asset_registry.items():
            # Match exact IP or same subnet prefix
            if info["subnet"] == subnet_ip:
                return {"asset_id": asset_id, **info}

            # Simple subnet matching: compare first three octets (e.g. 10.15.2.x)
            ip_octets = subnet_ip.split(".")
            asset_octets = info["subnet"].split(".")
            if len(ip_octets) == 4 and len(asset_octets) == 4:
                if ip_octets[:3] == asset_octets[:3]:
                    return {"asset_id": asset_id, **info}

        return None

    def export_leaflet_geojson(self, affected_ips: List[str]) -> str:
        """
        Generates GeoJSON data structured specifically to render marker hotspots
        on an offline Leaflet.js interactive incident response map.
        """
        features = []
        for ip in affected_ips:
            asset = self.resolve_subnet_to_physical_asset(ip)
            if asset:
                loc = asset["location"]
                feature = {
                    "type": "Feature",
                    "properties": {
                        "asset_id": asset["asset_id"],
                        "name": asset["name"],
                        "criticality": asset["criticality"],
                        "floor": loc["floor"],
                        "room": loc["room"],
                        "subnet": asset["subnet"]
                    },
                    "geometry": {
                        "type": "Point",
                        "coordinates": [loc["lon"], loc["lat"]]  # GeoJSON uses [longitude, latitude]
                    }
                }
                features.append(feature)

        geojson_map = {
            "type": "FeatureCollection",
            "features": features
        }
        return json.dumps(geojson_map, indent=2)

    def get_leaflet_offline_config(self) -> Dict:
        """
        Returns structural configuration for Leaflet.js to switch to local fallback directory tiles,
        allowing responders to navigate network topography maps without active external internet.
        """
        return {
            "tile_url_template": "assets/map_tiles/{z}/{x}/{y}.png",
            "fallback_tiles": "assets/map_tiles/fallback.png",
            "attribution": "Offline Enterprise Map - AegisFlow GIS Node",
            "options": {
                "maxZoom": 18,
                "minZoom": 12,
                "zoomControl": True,
                "offline_cache_enabled": True
            }
        }
