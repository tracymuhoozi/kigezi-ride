import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

import type { LatLng, Trip } from '@/features/trip/tripStore';
import { colors } from '@/theme';

type Props = {
  trip: Trip;
  bottomPadding: number; // height covered by the panel at the bottom
};

// Full-screen map for an active trip: pickup, destination and the driver.
export function TripMap({ trip, bottomPadding }: Props) {
  const mapRef = useRef<MapView>(null);
  const pickup = { latitude: trip.pickup.latitude, longitude: trip.pickup.longitude };
  const destination = { latitude: trip.destination.latitude, longitude: trip.destination.longitude };

  // Re-centre the map when the trip moves to a new stage.
  useEffect(() => {
    const focus: LatLng[] =
      trip.status === 'accepted' && trip.driverLocation ? [trip.driverLocation, pickup] : [pickup, destination];
    const timeout = setTimeout(() => {
      mapRef.current?.fitToCoordinates(focus, {
        edgePadding: { top: 120, right: 60, bottom: bottomPadding + 40, left: 60 },
        animated: true,
      });
    }, 300);
    return () => clearTimeout(timeout);
  }, [trip.status]);

  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFill}
      initialRegion={{ ...pickup, latitudeDelta: 0.03, longitudeDelta: 0.03 }}
      toolbarEnabled={false}
    >
      <Marker coordinate={pickup} title="Pickup" description={trip.pickup.name} pinColor={colors.primary} />
      <Marker
        coordinate={destination}
        title="Destination"
        description={trip.destination.name}
        pinColor={colors.error}
      />
      <Polyline coordinates={[pickup, destination]} strokeColor={colors.primary} strokeWidth={4} />

      {trip.driver && trip.driverLocation ? (
        <Marker coordinate={trip.driverLocation} title={trip.driver.plate} anchor={{ x: 0.5, y: 0.5 }}>
          <View style={styles.driver}>
            <MaterialCommunityIcons name="motorbike" size={20} color={colors.success} />
          </View>
        </Marker>
      ) : null}
    </MapView>
  );
}

const styles = StyleSheet.create({
  driver: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
});