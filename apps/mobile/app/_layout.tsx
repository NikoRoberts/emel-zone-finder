import { Stack } from "expo-router";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { StatusBar } from "expo-status-bar";
import "../global.css"; // NativeWind styles

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!, {
  unsavedChangesWarning: false,
});

export default function RootLayout() {
  return (
    <ConvexProvider client={convex}>
      <StatusBar style="auto" />
      <Stack>
        <Stack.Screen
          name="index"
          options={{
            title: "EMEL Zone Finder",
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="zone/[id]"
          options={{
            title: "Zone Details",
            presentation: "modal",
          }}
        />
      </Stack>
    </ConvexProvider>
  );
}
