import React, { useRef } from "react";
import { StyleSheet, View } from "react-native";
import MapView, { Marker, Polygon, PROVIDER_DEFAULT } from "react-native-maps";
import type { Location, Zone } from "@emel/shared";

interface MapProps {
  location: Location | null;
  onPinDrop: (location: Location) => void;
  selectedZone: Zone | null;
  nearbyZones: Zone[];
}

export function Map({ location, onPinDrop, selectedZone, nearbyZones }: MapProps) {
  const mapRef = useRef<MapView>(null);

  // Default to Lisbon center
  const initialRegion = {
    latitude: 38.7223,
    longitude: -9.1393,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  // Handle map press (pin drop)
  const handleMapPress = (e: any) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    onPinDrop({ latitude, longitude });
  };

  // Get zone color
  const getZoneColor = (zoneType: string, isSelected: boolean) => {
    const colors: Record<string, string> = {
      green: isSelected ? "#10b981" : "#10b98155",
      yellow: isSelected ? "#fbbf24" : "#fbbf2455",
      red: isSelected ? "#ef4444" : "#ef444455",
      blue: isSelected ? "#3b82f6" : "#3b82f655",
      resident: isSelected ? "#8b5cf6" : "#8b5cf655",
    };
    return colors[zoneType] || "#6b728055";
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_DEFAULT}
        style={styles.map}
        initialRegion={initialRegion}
        onPress={handleMapPress}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {/* User's pin */}
        {location && (
          <Marker
            coordinate={location}
            title="Your Location"
            pinColor="red"
          />
        )}

        {/* Selected zone polygon */}
        {selectedZone && (
          <Polygon
            coordinates={selectedZone.geometry.coordinates[0].map(([lng, lat]) => ({
              latitude: lat,
              longitude: lng,
            }))}
            fillColor={getZoneColor(selectedZone.zoneType, true)}
            strokeColor={getZoneColor(selectedZone.zoneType, true).replace("55", "")}
            strokeWidth={2}
          />
        )}

        {/* Nearby zones */}
        {nearbyZones
          .filter((zone) => zone._id !== selectedZone?._id)
          .map((zone) => (
            <Polygon
              key={zone._id}
              coordinates={zone.geometry.coordinates[0].map(([lng, lat]) => ({
                latitude: lat,
                longitude: lng,
              }))}
              fillColor={getZoneColor(zone.zoneType, false)}
              strokeColor={getZoneColor(zone.zoneType, false).replace("55", "")}
              strokeWidth={1}
            />
          ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: "100%",
    height: "100%",
  },
});
