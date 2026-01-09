#!/usr/bin/env bun
import { ConvexHttpClient } from "convex/browser";
import { api } from "../packages/convex";

const convex = new ConvexHttpClient(process.env.CONVEX_URL!);

/**
 * This script scrapes EMEL parking zone data and imports it to Convex.
 *
 * Steps:
 * 1. Fetch zone data from EMEL website (you'll need to inspect their site)
 * 2. Parse zone boundaries (likely GeoJSON or similar format)
 * 3. Extract zone rules (rates, schedules, etc.)
 * 4. Import to Convex database
 *
 * For now, this is a placeholder with sample data structure.
 */

interface EMELZoneData {
  name: string;
  zoneType: string;
  coordinates: number[][][]; // GeoJSON Polygon
  visitorRate?: string;
  residentRate?: string;
  timeLimit?: string;
  schedule?: string;
  description?: string;
}

async function scrapeEMELZones(): Promise<EMELZoneData[]> {
  // TODO: Implement actual scraping logic
  // You'll need to:
  // 1. Identify EMEL's zone data source (API, map tiles, embedded JSON)
  // 2. Use fetch/puppeteer to extract zone data
  // 3. Parse coordinates and metadata

  console.log("🔍 Scraping EMEL website for zone data...");

  // For now, return sample data for Lisbon's actual zones
  // Real implementation would scrape from EMEL
  return [
    {
      name: "Zona Verde 1",
      zoneType: "green",
      coordinates: [
        [
          [-9.145, 38.715],
          [-9.140, 38.715],
          [-9.140, 38.720],
          [-9.145, 38.720],
          [-9.145, 38.715],
        ],
      ],
      visitorRate: "€0.80/hour",
      residentRate: "€30/month",
      schedule: "Mon-Fri 9:00-20:00, Sat 9:00-14:00",
      description: "Green zone parking in central Lisbon",
    },
    // Add more zones...
  ];
}

async function importZones(zones: EMELZoneData[]) {
  console.log(`📦 Importing ${zones.length} zones to Convex...`);

  for (const zone of zones) {
    // Calculate bounding box
    const lats = zone.coordinates[0].map(([_, lat]) => lat);
    const lngs = zone.coordinates[0].map(([lng, _]) => lng);

    const bounds = {
      north: Math.max(...lats),
      south: Math.min(...lats),
      east: Math.max(...lngs),
      west: Math.min(...lngs),
    };

    await convex.mutation(api.zones.importZone, {
      name: zone.name,
      zoneType: zone.zoneType,
      geometry: {
        type: "Polygon",
        coordinates: zone.coordinates,
      },
      bounds,
      rules: {
        visitorRate: zone.visitorRate,
        residentRate: zone.residentRate,
        timeLimit: zone.timeLimit,
        schedule: zone.schedule,
        description: zone.description,
      },
    });

    console.log(`✅ Imported: ${zone.name}`);
  }

  console.log("🎉 Import complete!");
}

async function main() {
  try {
    const zones = await scrapeEMELZones();
    await importZones(zones);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

main();
