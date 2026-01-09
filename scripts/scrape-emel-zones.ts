#!/usr/bin/env bun
import { ConvexHttpClient } from "convex/browser";
import { api } from "../packages/convex";
import fs from "fs";
import path from "path";

const convex = new ConvexHttpClient(process.env.CONVEX_URL!);

/**
 * EMEL Zone Data Importer
 *
 * This script imports real EMEL parking zone data from the ArcGIS FeatureServer
 * GeoJSON export (emel-zones.geojson).
 *
 * Data source: https://services7.arcgis.com/VI34LdaZXM3uSRIn/arcgis/rest/services/Zonas/FeatureServer/0
 */

interface GeoJSONFeature {
  type: "Feature";
  geometry: {
    type: "Polygon";
    coordinates: number[][][];
  };
  properties: {
    NumZona: string;      // Zone number (e.g., "001", "003")
    Zona: string;         // Zone name (e.g., "Berna /Valbom")
    Ativo: number;        // Active status (1 = active, 2 = in implementation)
  };
}

interface GeoJSONFeatureCollection {
  type: "FeatureCollection";
  features: GeoJSONFeature[];
}

/**
 * Infer zone type based on zone number or name.
 * EMEL uses neighborhood-based zones rather than color-coded zones.
 * We'll map them to visual types for the app.
 */
function inferZoneType(numZona: string, zona: string, ativo: number): string {
  // If zone is not active, mark as "inactive"
  if (ativo !== 1) {
    return "inactive";
  }

  // Map based on zone number ranges (this is a simplified heuristic)
  // You can refine this based on actual EMEL zone classifications
  const zoneNum = parseInt(numZona);

  if (zoneNum <= 20) {
    return "green";  // Central Lisbon zones
  } else if (zoneNum <= 50) {
    return "yellow"; // Mid-range zones
  } else if (zoneNum <= 100) {
    return "blue";   // Outer zones
  } else {
    return "resident"; // Residential zones
  }
}

/**
 * Get zone description based on active status
 */
function getZoneDescription(ativo: number): string {
  switch (ativo) {
    case 1:
      return "Zona ativa de estacionamento";
    case 2:
      return "Zona em implementação";
    default:
      return "Zona de estacionamento";
  }
}

/**
 * Get zone rules based on zone type
 * These are generic - you can update with actual EMEL pricing
 */
function getZoneRules(zoneType: string) {
  switch (zoneType) {
    case "green":
      return {
        visitorRate: "€0.80/hora",
        residentRate: "€30/mês",
        schedule: "Seg-Sex 9:00-20:00, Sáb 9:00-14:00",
      };
    case "yellow":
      return {
        visitorRate: "€0.50/hora",
        residentRate: "€25/mês",
        schedule: "Seg-Sex 9:00-19:00",
      };
    case "blue":
      return {
        visitorRate: "€0.30/hora",
        residentRate: "€20/mês",
        schedule: "Seg-Sex 9:00-18:00",
      };
    case "resident":
      return {
        residentRate: "€15/mês",
        schedule: "Apenas residentes",
      };
    default:
      return {};
  }
}

async function loadGeoJSON(): Promise<GeoJSONFeatureCollection> {
  const filePath = path.join(__dirname, "emel-zones.geojson");
  const data = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(data);
}

async function importZones() {
  console.log("🔍 Loading EMEL zone data from GeoJSON...");

  const geoJSON = await loadGeoJSON();
  const features = geoJSON.features;

  console.log(`📦 Found ${features.length} zones to import`);

  let imported = 0;
  let skipped = 0;

  for (const feature of features) {
    const { NumZona, Zona, Ativo } = feature.properties;
    const coordinates = feature.geometry.coordinates;

    // Skip if no coordinates
    if (!coordinates || coordinates.length === 0) {
      console.log(`⚠️  Skipping ${NumZona}: ${Zona} (no coordinates)`);
      skipped++;
      continue;
    }

    // Calculate bounding box
    const polygonCoords = coordinates[0]; // Outer ring
    const lngs = polygonCoords.map(([lng]) => lng);
    const lats = polygonCoords.map(([_, lat]) => lat);

    const bounds = {
      north: Math.max(...lats),
      south: Math.min(...lats),
      east: Math.max(...lngs),
      west: Math.min(...lngs),
    };

    // Infer zone type and rules
    const zoneType = inferZoneType(NumZona, Zona, Ativo);
    const zoneRules = getZoneRules(zoneType);
    const description = getZoneDescription(Ativo);

    try {
      await convex.mutation(api.zones.importZone, {
        name: `Zona ${NumZona} - ${Zona}`,
        zoneType,
        geometry: {
          type: "Polygon",
          coordinates,
        },
        bounds,
        rules: {
          ...zoneRules,
          description,
        },
      });

      imported++;
      console.log(`✅ Imported: Zona ${NumZona} - ${Zona} (${zoneType})`);
    } catch (error) {
      console.error(`❌ Failed to import ${NumZona}: ${error}`);
      skipped++;
    }
  }

  console.log(`\n🎉 Import complete!`);
  console.log(`   ✅ Imported: ${imported} zones`);
  console.log(`   ⚠️  Skipped: ${skipped} zones`);
}

async function main() {
  if (!process.env.CONVEX_URL) {
    console.error("❌ Error: CONVEX_URL environment variable not set");
    console.error("   Set it with: export CONVEX_URL=https://your-project.convex.cloud");
    process.exit(1);
  }

  try {
    await importZones();
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

main();
