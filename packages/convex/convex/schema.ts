import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  zones: defineTable({
    name: v.string(),           // "Zona 1", "Zona Verde", etc.
    zoneType: v.string(),       // "green", "yellow", "red", "blue", "resident"
    geometry: v.object({
      type: v.literal("Polygon"),
      coordinates: v.array(v.array(v.array(v.number()))), // GeoJSON polygon
    }),
    bounds: v.object({          // Bounding box for quick filtering
      north: v.number(),
      south: v.number(),
      east: v.number(),
      west: v.number(),
    }),
    rules: v.object({
      visitorRate: v.optional(v.string()),  // "€1.60/hour"
      residentRate: v.optional(v.string()),
      timeLimit: v.optional(v.string()),    // "2 hours max"
      schedule: v.optional(v.string()),     // "Mon-Fri 9am-7pm"
      description: v.optional(v.string()),
    }),
  }).index("by_bounds", ["bounds.north", "bounds.south"]),
});
