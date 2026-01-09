import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Find zone containing a point
export const findZoneByPoint = query({
  args: {
    latitude: v.number(),
    longitude: v.number()
  },
  handler: async (ctx, { latitude, longitude }) => {
    // 1. Quick filter: find zones whose bounding box contains the point
    const candidateZones = await ctx.db
      .query("zones")
      .filter((q) =>
        q.and(
          q.lte(q.field("bounds.south"), latitude),
          q.gte(q.field("bounds.north"), latitude),
          q.lte(q.field("bounds.west"), longitude),
          q.gte(q.field("bounds.east"), longitude)
        )
      )
      .collect();

    // 2. Precise check: point-in-polygon algorithm
    for (const zone of candidateZones) {
      if (isPointInPolygon([longitude, latitude], zone.geometry.coordinates[0])) {
        return zone;
      }
    }

    return null;
  },
});

// Get nearby zones
export const getNearbyZones = query({
  args: {
    latitude: v.number(),
    longitude: v.number(),
    radiusKm: v.number(),
  },
  handler: async (ctx, { latitude, longitude, radiusKm }) => {
    // Simple approach: expand bounding box by radius
    const latDelta = radiusKm / 111; // ~111km per degree latitude
    const lonDelta = radiusKm / (111 * Math.cos((latitude * Math.PI) / 180));

    const zones = await ctx.db
      .query("zones")
      .filter((q) =>
        q.and(
          q.lte(q.field("bounds.south"), latitude + latDelta),
          q.gte(q.field("bounds.north"), latitude - latDelta),
          q.lte(q.field("bounds.west"), longitude + lonDelta),
          q.gte(q.field("bounds.east"), longitude - lonDelta)
        )
      )
      .collect();

    return zones;
  },
});

// Import zone data (for scraper)
export const importZone = mutation({
  args: {
    name: v.string(),
    zoneType: v.string(),
    geometry: v.object({
      type: v.literal("Polygon"),
      coordinates: v.array(v.array(v.array(v.number()))),
    }),
    bounds: v.object({
      north: v.number(),
      south: v.number(),
      east: v.number(),
      west: v.number(),
    }),
    rules: v.object({
      visitorRate: v.optional(v.string()),
      residentRate: v.optional(v.string()),
      timeLimit: v.optional(v.string()),
      schedule: v.optional(v.string()),
      description: v.optional(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("zones", args);
  },
});

// Helper: point-in-polygon check (simple ray casting)
function isPointInPolygon(point: [number, number], polygon: number[][]): boolean {
  const [x, y] = point;
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];

    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;

    if (intersect) inside = !inside;
  }

  return inside;
}
