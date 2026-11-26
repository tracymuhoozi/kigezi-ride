import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PLACES, type Place } from '@/data/places';
import { useBookingStore } from '@/features/booking/bookingStore';
import { colors, fonts, radius, spacing, text } from '@/theme';
import { distanceKm } from '@/utils/fare';

const KABALE_CENTRE = { latitude: -1.2486, longitude: 29.9894 };
const SERVICE_RADIUS_KM = 25;

// Search screen for the pickup or destination (section 14.5 "LocationInput").
export default function SearchPlaceScreen() {
  const { field } = useLocalSearchParams<{ field: 'pickup' | 'destination' }>();
  const setPickup = useBookingStore((state) => state.setPickup);
  const setDestination = useBookingStore((state) => state.setDestination);

  const [query, setQuery] = useState('');
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const isPickup = field === 'pickup';

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PLACES;
    return PLACES.filter((p) => p.name.toLowerCase().includes(q) || p.area.toLowerCase().includes(q));
  }, [query]);

  function choose(place: Place) {
    if (isPickup) setPickup(place);
    else setDestination(place);
    router.back();
  }

  async function useCurrentLocation() {
    setLocating(true);
    setLocationError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationError('Location permission was denied. Choose a place from the list instead.');
        return;
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      let point = { latitude: position.coords.latitude, longitude: position.coords.longitude };
      let area: string;

      if (distanceKm(point, KABALE_CENTRE) > SERVICE_RADIUS_KM) {
        // Outside Kabale: use the town centre so the demo still works.
        point = KABALE_CENTRE;
        area = 'You are outside Kabale, so we used the town centre';
      } else {
        const nearest = PLACES.reduce((a, b) => (distanceKm(a, point) <= distanceKm(b, point) ? a : b));
        area = `Near ${nearest.name}`;
      }
      choose({ id: 'current', name: 'Current location', area, ...point });
    } catch {
      setLocationError('Could not get your location. Choose a place from the list instead.');
    } finally {
      setLocating(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <Stack.Screen options={{ presentation: 'modal' }} />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="close" size={26} color={colors.textPrimary} />
        </Pressable>
        <Text style={[text.h2, styles.title]}>{isPickup ? 'Pickup point' : 'Where to?'}</Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Search places in Kabale"
          placeholderTextColor={colors.textSecondary}
          autoFocus
          returnKeyType="search"
        />
      </View>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          isPickup && !query ? (
            <>
              <Pressable style={styles.row} onPress={useCurrentLocation} disabled={locating}>
                <View style={[styles.rowIcon, styles.rowIconBlue]}>
                  {locating ? (
                    <ActivityIndicator color={colors.primary} />
                  ) : (
                    <Ionicons name="locate" size={20} color={colors.primary} />
                  )}
                </View>
                <Text style={[styles.rowTitle, styles.blueText]}>Use my current location</Text>
              </Pressable>
              {locationError ? <Text style={styles.error}>{locationError}</Text> : null}
            </>
          ) : undefined
        }
        ListEmptyComponent={<Text style={[text.body, styles.empty]}>No places found. Try another name.</Text>}
        renderItem={({ item }) => (
          <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={() => choose(item)}>
            <View style={styles.rowIcon}>
              <Ionicons name="location-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.rowTitle}>{item.name}</Text>
              <Text style={text.caption}>{item.area}</Text>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.md },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  title: { fontSize: 18 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    height: 50,
    marginVertical: spacing.sm,
  },
  searchInput: { flex: 1, fontFamily: fonts.regular, fontSize: 16, color: colors.textPrimary, height: '100%' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 12 },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconBlue: { backgroundColor: colors.primaryTint },
  rowTitle: { fontFamily: fonts.semibold, fontSize: 15, color: colors.textPrimary },
  blueText: { color: colors.primary },
  error: { ...text.caption, color: colors.error, marginBottom: spacing.sm },
  empty: { textAlign: 'center', marginTop: spacing.xl },
});