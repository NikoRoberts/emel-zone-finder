# EMEL Zone Finder

A cross-platform mobile and web app for finding Lisbon parking zones. Built with Expo, React Native, TypeScript, and Convex.

## Features

- 📍 GPS location or manual pin drop
- 🗺️ Interactive map with zone boundaries (color-coded)
- ℹ️ Zone information: rates, rules, schedules
- 📱 iOS mobile app
- 🌐 Web app (React Native Web)
- ⚡ Real-time zone data from Convex

## Tech Stack

- **Monorepo**: Turborepo + Bun
- **Mobile/Web**: Expo + React Native + Expo Router
- **Backend**: Convex (serverless database)
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Maps**: react-native-maps + MapLibre
- **Language**: TypeScript

## Project Structure

```
emel-zone-finder/
├── apps/
│   └── mobile/              # Expo app (iOS + Web)
├── packages/
│   ├── convex/              # Convex backend (shared)
│   └── shared/              # Shared types & utilities
└── scripts/
    └── scrape-emel-zones.ts # Zone data importer
```

## Prerequisites

- [Bun](https://bun.sh/) (latest)
- [Convex account](https://convex.dev/)
- Xcode (for iOS development)
- Node.js 18+ (for Expo)

## Setup

### 1. Clone Repository

```bash
git clone https://github.com/NikoRoberts/emel-zone-finder.git
cd emel-zone-finder
```

### 2. Install Dependencies

```bash
bun install
```

### 3. Set Up Convex

```bash
cd packages/convex
bun install
bunx convex dev --once  # Initialize Convex project
```

Follow the prompts to create a Convex project. This will generate:
- `.env.local` with your Convex URL
- `convex.json` with project configuration

### 4. Configure Environment

Copy the Convex URL from `packages/convex/.env.local` and create a root `.env.local`:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your Convex URL:

```env
CONVEX_URL=https://your-project.convex.cloud
EXPO_PUBLIC_CONVEX_URL=https://your-project.convex.cloud
```

### 5. Start Convex Dev Server

In one terminal, keep Convex running:

```bash
cd packages/convex
bun run dev
```

This deploys your schema and keeps Convex synchronized.

### 6. Import Sample Zone Data

In another terminal:

```bash
cd scripts
CONVEX_URL=https://your-project.convex.cloud bun run scrape-emel-zones.ts
```

This imports sample zone data to your Convex database.

### 7. Start Mobile App

#### iOS Simulator

```bash
cd apps/mobile
bun run ios
```

#### Web Browser

```bash
cd apps/mobile
bun run web
```

## Development

### Run All Dev Servers

From root:

```bash
bun run dev
```

This starts Convex and the mobile app concurrently (via Turborepo).

### Type Check

```bash
bun run type-check
```

### Lint

```bash
bun run lint
```

## Usage

1. **Open the app** (iOS simulator or web browser)
2. **Tap the location button** 📍 to enable GPS (on simulator, use Debug > Location > Custom Location)
3. **Or tap the map** to drop a pin manually
4. **View zone info** in the bottom panel
5. **Explore nearby zones** shown on the map

## Data Collection

The sample data in `scripts/scrape-emel-zones.ts` uses placeholder zones. To get real EMEL data:

1. Inspect [EMEL's zone map](https://www.emel.pt/pt/disticos/estacionamento-na-via-publica/consulta-de-zonas/)
2. Identify their data source (API, GeoJSON, map tiles)
3. Update `scrapeEMELZones()` function to fetch real data
4. Re-run the import script

## Deployment

### Deploy Convex to Production

```bash
cd packages/convex
bunx convex deploy --prod
```

Update `.env.local` with production Convex URL.

### Build iOS App

```bash
cd apps/mobile
eas build --platform ios
```

Requires [EAS CLI](https://docs.expo.dev/build/setup/) and Expo account.

## Troubleshooting

### Convex Types Not Found

Ensure Convex dev server is running:

```bash
cd packages/convex
bun run dev
```

Restart your IDE's TypeScript server.

### NativeWind Not Working

Ensure `global.css` is imported in `app/_layout.tsx`:

```typescript
import "../global.css";
```

### Monorepo Dependencies Not Resolving

Run `bun install` from root, then restart Metro:

```bash
bun install
cd apps/mobile
bun run dev
```

### Map Not Showing

On iOS simulator:
1. Debug > Location > Custom Location
2. Enter Lisbon coordinates: 38.7223, -9.1393

On web:
1. Allow location permissions in browser
2. Or manually drop a pin on the map

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `bun run type-check` and `bun run lint`
5. Submit a pull request

## License

MIT

## Resources

- [Expo Documentation](https://docs.expo.dev/)
- [Convex Documentation](https://docs.convex.dev/)
- [Turborepo Documentation](https://turbo.build/repo/docs)
- [NativeWind Documentation](https://www.nativewind.dev/)
- [EMEL Parking Zones](https://www.emel.pt/pt/disticos/estacionamento-na-via-publica/consulta-de-zonas/)

---

## Real EMEL Zone Data

This app now includes **real EMEL parking zone data** from EMEL's ArcGIS FeatureServer!

### Data Source

- **ArcGIS Web Map**: https://emel.maps.arcgis.com/apps/webappviewer/index.html?id=edfac8cdde76455d9bf75755af99e387
- **FeatureServer URL**: https://services7.arcgis.com/VI34LdaZXM3uSRIn/arcgis/rest/services/Zonas/FeatureServer/0
- **Total Zones**: 190 parking zones across Lisbon
- **Data Format**: GeoJSON with polygon boundaries

### Zone Data Structure

Each zone includes:
- **NumZona**: Zone number (e.g., "001", "003")
- **Zona**: Zone name (e.g., "Berna /Valbom", "Parque")
- **Ativo**: Active status (1 = active, 2 = in implementation)
- **Geometry**: Polygon coordinates (latitude/longitude)

### Zone Types (Inferred)

Since EMEL uses neighborhood-based zones rather than color-coded zones, the app infers visual types:

- **Green** (Zones 1-20): Central Lisbon zones - €0.80/hour
- **Yellow** (Zones 21-50): Mid-range zones - €0.50/hour
- **Blue** (Zones 51-100): Outer zones - €0.30/hour
- **Resident** (Zones 101+): Residential zones

> **Note**: Zone pricing is generic. Update `scripts/scrape-emel-zones.ts` with actual EMEL pricing for accurate rates.

### Updating Zone Data

To refresh zone data from EMEL:

```bash
# 1. Download latest GeoJSON
curl 'https://services7.arcgis.com/VI34LdaZXM3uSRIn/arcgis/rest/services/Zonas/FeatureServer/0/query?where=1=1&outFields=*&returnGeometry=true&f=geojson' -o scripts/emel-zones.geojson

# 2. Re-import to Convex
cd scripts
CONVEX_URL=https://your-project.convex.cloud bun run scrape-emel-zones.ts
```

### Sample Zones

- **001**: Berna /Valbom
- **003**: Parque
- **005**: Avenida da Liberdade
- **006**: S. Mamede
- **007**: Santa Marta
- **008**: Alameda
- **009**: Chile
- **010**: Avenidas Novas
- **011**: Bairro Alto
- **012**: Chiado

...and 180 more zones covering all of Lisbon!

