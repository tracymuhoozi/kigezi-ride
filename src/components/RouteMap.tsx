import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

import type { Place } from '@/data/places';
import { colors } from '@/theme';

type Props = {
  pickup: Place;
  destination: Place;
};

// Map with the pickup (blue), destination (red) and a line between them.
// Real road routes come from the backend (Google Directions) later.
export function RouteMap({ pickup, destination }: Props) {
  const mapRef = useRef<MapView>(null);
  const points = [
    { latitude: pickup.latitude, longitude: pickup.longitude },
    { latitude: destination.latitude, longitude: destination.longitude },
  ];

  // Zoom the map so both points are visible whenever they change.
  useEffect(() => {
    const timer = setTimeout(() => {
      mapRef.current?.fitToCoordinates(points, {
        edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
        animated: true,
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [pickup.id, destination.id]);

  return (
    <MapView
      ref={mapRef}
      style={styles.map}
      initialRegion={{
        latitude: (pickup.latitude + destination.latitude) / 2,
        longitude: (pickup.longitude + destination.longitude) / 2,
        latitudeDelta: 0.03,
        longitudeDelta: 0.03,
      }}
      toolbarEnabled={false}
    >
      <Marker coordinate={points[0]} title="Pickup" description={pickup.name} pinColor={colors.primary} />
      <Marker coordinate={points[1]} title="Destination" description={destination.name} pinColor={colors.error} />
      <Polyline coordinates={points} strokeColor={colors.primary} strokeWidth={4} />
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
});