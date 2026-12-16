import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/PrimaryButton';
import { PAYMENT_LABELS, type PaymentMethod } from '@/features/booking/bookingStore';
import { useHistoryStore } from '@/features/trip/historyStore';
import { useTripStore } from '@/features/trip/tripStore';
import { colors, fonts, radius, spacing, text } from '@/theme';
import { formatUgx } from '@/utils/fare';

const TIPS = [500, 1000, 2000];
const MOBILE_MONEY: PaymentMethod[] = ['mtn', 'airtel'];

export default function TripCompleteScreen() {
  const [trip] = useState(() => useTripStore.getState().trip);
  const clearTrip = useTripStore((state) => state.clearTrip);
  const addTrip = useHistoryStore((state) => state.addTrip);

  const [rating, setRating] = useState(0);
  const [tip, setTip] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => {
      setWaiting(false);
      setPaid(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, [waiting]);

  if (!trip) {
    return (
      <SafeAreaView style={styles.empty}>
        <Text style={text.h2}>No trip to show</Text>
        <View style={styles.emptyButton}>
          <PrimaryButton title="Back to Home" onPress={() => router.replace('/home')} />
        </View>
      </SafeAreaView>
    );
  }

  const payment = trip.payment;
  const total = trip.fare + tip;
  const payLabel =
    payment === 'cash' ? `Confirm cash paid · ${formatUgx(total)}` : `Pay ${formatUgx(total)}`;

  const pay = () => {
    if (!MOBILE_MONEY.includes(payment)) {
      setPaid(true); 
      return;
    }
    setWaiting(true);
  };

  const finish = () => {
    addTrip({
      id: trip.id,
      type: trip.type,
      pickupName: trip.pickup.name,
      destinationName: trip.destination.name,
      payment,
      fare: trip.fare,
      tip,
      distanceKm: trip.distanceKm,
      rating,
      driverName: trip.driver?.fullName ?? null,
      completedAt: new Date().toISOString(),
    });
    clearTrip();
    router.replace('/home');
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Ionicons name="checkmark-circle" size={56} color={colors.success} />
          <Text style={text.h1}>You have arrived</Text>
          <Text style={[text.body, styles.muted]}>{trip.destination.name}</Text>
        </View>

        <View style={styles.card}>
          <SummaryRow label="Distance" value={`${trip.distanceKm.toFixed(1)} km`} />
          <SummaryRow label="Driver" value={trip.driver?.fullName ?? '—'} />
          <SummaryRow label="Fare" value={formatUgx(trip.fare)} />
          {tip > 0 ? <SummaryRow label="Tip" value={formatUgx(tip)} /> : null}
          <View style={styles.divider} />
          <SummaryRow label="Total" value={formatUgx(total)} strong />
        </View>

        <Text style={styles.section}>How was your ride?</Text>
        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable key={n} onPress={() => setRating(n)} hitSlop={6} accessibilityLabel={`${n} stars`}>
              <Ionicons name={n <= rating ? 'star' : 'star-outline'} size={36} color={colors.warning} />
            </Pressable>
          ))}
        </View>

        <Text style={styles.section}>Tip your driver</Text>
        <View style={styles.chips}>
          {TIPS.map((amount) => {
            const selected = tip === amount;
            return (
              <Pressable
                key={amount}
                disabled={paid || waiting}
                onPress={() => setTip(selected ? 0 : amount)}
                style={[styles.chip, selected && styles.chipSelected, (paid || waiting) && styles.disabled]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{formatUgx(amount)}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.section}>Payment</Text>
        <View style={styles.card}>
          <View style={styles.payRow}>
            <Ionicons
              name={payment === 'cash' ? 'cash-outline' : 'phone-portrait-outline'}
              size={22}
              color={colors.primary}
            />
            <Text style={styles.payText}>{PAYMENT_LABELS[payment]}</Text>
            {paid ? <Ionicons name="checkmark-circle" size={22} color={colors.success} /> : null}
          </View>
          {waiting ? <Text style={[text.caption, styles.muted]}>Approve the payment on your phone…</Text> : null}
          {paid ? <Text style={[text.caption, styles.paidText]}>Payment received</Text> : null}
          <Text style={[text.caption, styles.muted, styles.demoNote]}>
            Demo mode: payments are simulated until MoMo and Airtel are connected.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {paid ? (
          <PrimaryButton title="Done" onPress={finish} />
        ) : (
          <PrimaryButton title={payLabel} onPress={pay} loading={waiting} disabled={waiting} />
        )}
      </View>
    </SafeAreaView>
  );
}

function SummaryRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={[text.body, styles.muted]}>{label}</Text>
      <Text style={strong ? styles.totalValue : styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, backgroundColor: colors.surface },
  emptyButton: { alignSelf: 'stretch', marginTop: spacing.lg },
  muted: { color: '#5F6B7A' },

  header: { alignItems: 'center', gap: spacing.xs, marginBottom: spacing.lg },

  card: {
    backgroundColor: colors.white,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowValue: { fontFamily: fonts.semibold, fontSize: 15, color: colors.textPrimary },
  totalValue: { fontFamily: fonts.bold, fontSize: 17, color: colors.primary },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.xs },

  section: { fontFamily: fonts.semibold, fontSize: 16, color: colors.textPrimary, marginTop: spacing.lg },
  stars: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm, marginTop: spacing.sm },

  chips: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  chip: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  chipSelected: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  chipText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textPrimary },
  chipTextSelected: { color: colors.primary },
  disabled: { opacity: 0.5 },

  payRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  payText: { flex: 1, fontFamily: fonts.semibold, fontSize: 15, color: colors.textPrimary },
  paidText: { color: colors.success, fontFamily: fonts.semibold },
  demoNote: { marginTop: spacing.xs },

  footer: {
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});