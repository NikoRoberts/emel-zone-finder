import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import type { Zone } from "@emel/shared";

interface ZoneInfoProps {
  zone: Zone;
  nearbyZones: Zone[];
}

export function ZoneInfo({ zone, nearbyZones }: ZoneInfoProps) {
  const getZoneColorClass = (zoneType: string) => {
    const colors: Record<string, string> = {
      green: "bg-zone-green",
      yellow: "bg-zone-yellow",
      red: "bg-zone-red",
      blue: "bg-zone-blue",
      resident: "bg-zone-resident",
    };
    return colors[zoneType] || "bg-gray-500";
  };

  return (
    <View className="bg-white rounded-t-3xl shadow-2xl p-6 max-h-96">
      <ScrollView>
        {/* Zone Header */}
        <View className="flex-row items-center mb-4">
          <View className={`w-4 h-4 rounded-full ${getZoneColorClass(zone.zoneType)} mr-3`} />
          <Text className="text-2xl font-bold">{zone.name}</Text>
        </View>

        {/* Parking Rules */}
        {zone.rules.visitorRate && (
          <View className="mb-3">
            <Text className="text-sm text-gray-600 font-semibold">Visitor Rate</Text>
            <Text className="text-lg">{zone.rules.visitorRate}</Text>
          </View>
        )}

        {zone.rules.residentRate && (
          <View className="mb-3">
            <Text className="text-sm text-gray-600 font-semibold">Resident Rate</Text>
            <Text className="text-lg">{zone.rules.residentRate}</Text>
          </View>
        )}

        {zone.rules.timeLimit && (
          <View className="mb-3">
            <Text className="text-sm text-gray-600 font-semibold">Time Limit</Text>
            <Text className="text-lg">{zone.rules.timeLimit}</Text>
          </View>
        )}

        {zone.rules.schedule && (
          <View className="mb-3">
            <Text className="text-sm text-gray-600 font-semibold">Schedule</Text>
            <Text className="text-lg">{zone.rules.schedule}</Text>
          </View>
        )}

        {zone.rules.description && (
          <View className="mb-3">
            <Text className="text-sm text-gray-600 font-semibold">Description</Text>
            <Text className="text-base">{zone.rules.description}</Text>
          </View>
        )}

        {/* Nearby Zones */}
        {nearbyZones.length > 0 && (
          <View className="mt-4 pt-4 border-t border-gray-200">
            <Text className="text-lg font-semibold mb-2">Nearby Zones</Text>
            {nearbyZones.slice(0, 3).map((nearbyZone) => (
              <TouchableOpacity
                key={nearbyZone._id}
                onPress={() => router.push(`/zone/${nearbyZone._id}`)}
                className="flex-row items-center py-2"
              >
                <View
                  className={`w-3 h-3 rounded-full ${getZoneColorClass(
                    nearbyZone.zoneType
                  )} mr-2`}
                />
                <Text className="text-base">{nearbyZone.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
