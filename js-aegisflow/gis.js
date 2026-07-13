class GISAssetMapper {
  constructor() {
    this.assetRegistry = {
      "HQ-SRV-01": {
        name: "Primary Database Cluster server-room",
        subnet: "10.15.1.10",
        location: { floor: 3, room: "301A", lat: 37.7749, lon: -122.4194 },
        criticality: "HIGH"
      },
      "HQ-DEV-44": {
        name: "Engineering Workstation 44",
        subnet: "10.15.2.44",
        location: { floor: 2, room: "205-B", lat: 37.7750, lon: -122.4192 },
        criticality: "MEDIUM"
      },
      "HQ-EXEC-01": {
        name: "C-Suite Executive Presentation Laptop",
        subnet: "10.15.3.100",
        location: { floor: 5, room: "512", lat: 37.7745, lon: -122.4198 },
        criticality: "HIGH"
      },
      "HQ-PRN-09": {
        name: "Reception Desk Printer",
        subnet: "10.15.4.12",
        location: { floor: 1, room: "Lobby", lat: 37.7752, lon: -122.4190 },
        criticality: "LOW"
      }
    };
  }

  resolveSubnetToPhysicalAsset(subnetIp) {
    for (const [assetId, info] of Object.entries(this.assetRegistry)) {
      if (info.subnet === subnetIp) {
        return { asset_id: assetId, ...info };
      }

      const ipOctets = subnetIp.split(".");
      const assetOctets = info.subnet.split(".");
      if (ipOctets.length === 4 && assetOctets.length === 4) {
        if (ipOctets.slice(0, 3).join(".") === assetOctets.slice(0, 3).join(".")) {
          return { asset_id: assetId, ...info };
        }
      }
    }
    return null;
  }

  exportLeafletGeoJSON(affectedIps) {
    const features = [];
    for (const ip of affectedIps) {
      const asset = this.resolveSubnetToPhysicalAsset(ip);
      if (asset) {
        const loc = asset.location;
        features.push({
          type: "Feature",
          properties: {
            asset_id: asset.asset_id,
            name: asset.name,
            criticality: asset.criticality,
            floor: loc.floor,
            room: loc.room,
            subnet: asset.subnet
          },
          geometry: {
            type: "Point",
            coordinates: [loc.lon, loc.lat] // GeoJSON: [longitude, latitude]
          }
        });
      }
    }

    return JSON.stringify({
      type: "FeatureCollection",
      features: features
    }, null, 2);
  }

  getLeafletOfflineConfig() {
    return {
      tile_url_template: "assets/map_tiles/{z}/{x}/{y}.png",
      fallback_tiles: "assets/map_tiles/fallback.png",
      attribution: "Offline Enterprise Map - AegisFlow GIS Node",
      options: {
        maxZoom: 18,
        minZoom: 12,
        zoomControl: true,
        offline_cache_enabled: true
      }
    };
  }
}

module.exports = { GISAssetMapper };
