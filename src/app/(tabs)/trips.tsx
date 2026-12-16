import { Ionicons } from '@expo/vector-icons';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PAYMENT_LABELS } from '@/features/booking/bookingStore';
import { type CompletedTrip, useHistoryStore } from '@/features/trip/historyStore';
import { colors, fonts, radius, spacing, text } from '@/theme';
import { formatUgx } from '@/utils/fare';

export default function TripsScreen() {
  const trips = useHistoryStore((state) => state.trips);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Text style={[text.h1, styles.title]}>My trips</Text>

      {trips.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="time-outline" size={48} color={colors.primary} />
          <Text style={text.h2}>No trips yet</Text>
          <Text style={[text.body, styles.muted, styles.centre]}>
            Your completed rides and deliveries will appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={trips}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <TripRow trip={item} />}
        />
      )}
    </SafeAreaView>
  );
}

function TripRow({ trip }: { trip: CompletedTrip }) {
  const date = new Date(trip.completedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Text style={styles.type}>{trip.type === 'delivery' ? 'Delivery' : 'Boda ride'}</Text>
        <Text style={styles.muted}>{date}</Text>
      </View>
      <Text style={styles.route} numberOfLines={1}>
        {trip.pickupName} → {trip.destinationName}
      </Text>
      <View style={styles.cardTop}>
        <Text style={styles.muted}>
          {PAYMENT_LABELS[trip.payment]} · ★ {trip.rating || '—'}
        </Text>
        <Text style={styles.total}>{formatUgx(trip.fare + trip.tip)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  title: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  muted: { color: '#5F6B7A', fontSize: 13 },
  centre: { textAlign: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.lg },
  list: { padding: spacing.lg, gap: spacing.md },
  card: { backgroundColor: colors.white, borderRadius: radius.card, padding: spacing.lg, gap: spacing.xs },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  type: { fontFamily: fonts.bold, fontSize: 15, color: colors.textPrimary },
  route: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textPrimary },
  total: { fontFamily: fonts.bold, fontSize: 15, color: colors.primary },
});