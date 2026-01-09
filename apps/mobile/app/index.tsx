import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { useQuery } from "convex/react";
import * as Location from "expo-location";
import { api } from "@emel/convex";
import { Map } from "../components/Map";
import { ZoneInfo } from "../components/ZoneInfo";
import type { Location as LocationType, Zone } from "@emel/shared";

export default function HomeScreen() {
  const [location, setLocation] = useState<LocationType | null>(null);
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [isUsingCurrentLocation, setIsUsingCurrentLocation] = useState(false);

  // Query zone at current location
  const currentZone = useQuery(
    api.zones.findZoneByPoint,
    location ? { latitude: location.latitude, longitude: location.longitude } : "skip"
  );

  // Query nearby zones
  const nearbyZones = useQuery(
    api.zones.getNearbyZones,
    location
      ? { latitude: location.latitude, longitude: location.longitude, radiusKm: 2 }
      : "skip"
  );

  // Request location permission and get current location
  const requestLocationPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Denied",
        "Location permission is required to find your parking zone."
      );
      return;
    }

    setIsUsingCurrentLocation(true);
    const currentLocation = await Location.getCurrentPositionAsync({});
    setLocation({
      latitude: currentLocation.coords.latitude,
      longitude: currentLocation.coords.longitude,
    });
  };

  // Handle map pin drop
  const handlePinDrop = (newLocation: LocationType) => {
    setLocation(newLocation);
    setIsUsingCurrentLocation(false);
  };

  // Update selected zone when current zone changes
  useEffect(() => {
    if (currentZone) {
      setSelectedZone(currentZone);
    }
  }, [currentZone]);

  return (
    <View className="flex-1">
      <Map
        location={location}
        onPinDrop={handlePinDrop}
        selectedZone={selectedZone}
        nearbyZones={nearbyZones || []}
      />

      {/* Location Button */}
      <View className="absolute top-12 right-4">
        <TouchableOpacity
          onPress={requestLocationPermission}
          className="bg-white rounded-full p-4 shadow-lg"
        >
          <Text className="text-2xl">📍</Text>
        </TouchableOpacity>
      </View>

      {/* Zone Info Panel */}
      {selectedZone && (
        <View className="absolute bottom-0 left-0 right-0">
          <ZoneInfo zone={selectedZone} nearbyZones={nearbyZones || []} />
        </View>
      )}

      {/* No Zone Found Message */}
      {location && !currentZone && (
        <View className="absolute bottom-8 left-4 right-4 bg-gray-800 p-4 rounded-lg">
          <Text className="text-white text-center">
            No parking zone found at this location
          </Text>
        </View>
      )}
    </View>
  );
}
