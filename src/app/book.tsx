import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/BackButton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { RouteMap } from '@/components/RouteMap';
import type { Place } from '@/data/places';
import { PAYMENT_LABELS, type PaymentMethod, useBookingStore } from '@/features/booking/bookingStore';
import { useTripStore } from '@/features/trip/tripStore';
import { colors, fonts, radius, spacing, text } from '@/theme';
import { estimateFare, formatUgx } from '@/utils/fare';

const PAYMENT_HINTS: Record<PaymentMethod, string> = {
  mtn: 'Approve with your PIN after the trip',
  airtel: 'Approve with your PIN after the trip',
  cash: 'Pay the driver at the end of the trip',
};

export default function BookScreen() {
  const { type, pickup, destination, payment, setType, swap, setPayment } = useBookingStore();

  const sameplace = !!pickup && !!destination && pickup.id === destination.id;
  const fare = pickup && destination && !sameplace ? estimateFare(pickup, destination, type) : null;

  // Open the destination search straight away if none is chosen yet.
  useEffect(() => {
    if (!useBookingStore.getState().destination) {
      router.push({ pathname: '/search-place', params: { field: 'destination' } });
    }
  }, []);

  function pick(field: 'pickup' | 'destination') {
    router.push({ pathname: '/search-place', params: { field } });
  }

    function handleRequest() {
    if (!pickup) return pick('pickup');
    if (!destination) return pick('destination');
    if (!fare) return;
    useTripStore.getState().requestTrip({
      type,
      pickup,
      destination,
      payment,
      fare: fare.total,
      distanceKm: fare.distanceKm,
    });
    router.replace('/trip');
  }

  const buttonTitle = !pickup
    ? 'Choose pickup point'
    : !destination
      ? 'Choose destination'
      : fare
        ? `${type === 'ride' ? 'Request boda' : 'Request delivery'} · ${formatUgx(fare.total)}`
        : 'Choose a different destination';

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <BackButton />
        <Text style={[text.h2, styles.headerTitle]}>{type === 'ride' ? 'Book a boda' : 'Send a package'}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Ride or delivery */}
        <View style={styles.segment}>
          <Segment label="Ride" icon="bicycle" active={type === 'ride'} onPress={() => setType('ride')} />
          <Segment label="Delivery" icon="cube-outline" active={type === 'delivery'} onPress={() => setType('delivery')} />
        </View>

        {/* Pickup and destination */}
        <View style={styles.card}>
          <View style={styles.flex}>
            <LocationRow
              icon="radio-button-on"
              iconColor={colors.primary}
              hint={type === 'ride' ? 'Pickup point' : 'Collect from'}
              place={pickup}
              onPress={() => pick('pickup')}
            />
            <View style={styles.divider} />
            <LocationRow
              icon="location"
              iconColor={colors.error}
              hint={type === 'ride' ? 'Where to?' : 'Deliver to'}
              place={destination}
              onPress={() => pick('destination')}
            />
          </View>
          <Pressable onPress={swap} hitSlop={8} style={styles.swap} accessibilityLabel="Swap pickup and destination">
            <Ionicons name="swap-vertical" size={22} color={colors.primary} />
          </Pressable>
        </View>
        {sameplace ? <Text style={styles.error}>Pickup and destination must be different.</Text> : null}

        {/* Map and fare */}
        {pickup && destination && fare ? (
          <>
            <View style={styles.mapBox}>
              <RouteMap pickup={pickup} destination={destination} />
            </View>

            <View style={[styles.card, styles.fareCard]}>
              <Ionicons name="bicycle" size={30} color={colors.primary} />
              <View style={styles.flex}>
                <Text style={text.h2}>
                  {fare.distanceKm} km · about {fare.minutes} min
                </Text>
                <Text style={text.caption}>Fixed price. No haggling.</Text>
              </View>
              <Text style={styles.price}>{formatUgx(fare.total)}</Text>
            </View>
          </>
        ) : null}

        {type === 'delivery' ? (
          <View style={styles.note}>
            <Ionicons name="information-circle" size={20} color={colors.primary} />
            <Text style={[text.body, styles.flex]}>
              Package details (recipient, phone, what you are sending) are added in a later step.
            </Text>
          </View>
        ) : null}

        {/* Payment */}
        <Text style={[text.h2, styles.sectionTitle]}>Pay with</Text>
        {(Object.keys(PAYMENT_LABELS) as PaymentMethod[]).map((method) => (
          <PaymentOption
            key={method}
            method={method}
            selected={payment === method}
            onPress={() => setPayment(method)}
          />
        ))}
      </ScrollView>

      <View style={styles.bottomBar}>
        <PrimaryButton title={buttonTitle} onPress={handleRequest} disabled={sameplace} />
      </View>
    </SafeAreaView>
  );
}

function Segment({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon: 'bicycle' | 'cube-outline';
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.segmentItem, active && styles.segmentActive]} onPress={onPress}>
      <Ionicons name={icon} size={18} color={active ? colors.white : colors.textBody} />
      <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{label}</Text>
    </Pressable>
  );
}

function LocationRow({
  icon,
  iconColor,
  hint,
  place,
  onPress,
}: {
  icon: 'radio-button-on' | 'location';
  iconColor: string;
  hint: string;
  place: Place | null;
  onPress: () => void;
}) {
  return (
    <Pressable style={({ pressed }) => [styles.locationRow, pressed && styles.pressed]} onPress={onPress}>
      <Ionicons name={icon} size={20} color={iconColor} />
      <View style={styles.flex}>
        <Text style={[styles.locationName, !place && styles.placeholder]} numberOfLines={1}>
          {place ? place.name : hint}
        </Text>
        {place ? (
          <Text style={text.caption} numberOfLines={1}>
            {place.area}
          </Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
    </Pressable>
  );
}

function PaymentOption({
  method,
  selected,
  onPress,
}: {
  method: PaymentMethod;
  selected: boolean;
  onPress: () => void;
}) {
  const badge = {
    mtn: { bg: '#FFC107', fg: '#212121', icon: 'phone-portrait' as const },
    airtel: { bg: '#E40000', fg: colors.white, icon: 'phone-portrait' as const },
    cash: { bg: colors.success, fg: colors.white, icon: 'cash' as const },
  }[method];

  return (
    <Pressable style={[styles.payment, selected && styles.paymentSelected]} onPress={onPress}>
      <View style={[styles.paymentIcon, { backgroundColor: badge.bg }]}>
        <Ionicons name={badge.icon} size={18} color={badge.fg} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.paymentLabel}>{PAYMENT_LABELS[method]}</Text>
        <Text style={text.caption}>{PAYMENT_HINTS[method]}</Text>
      </View>
      <Ionicons
        name={selected ? 'checkmark-circle' : 'ellipse-outline'}
        size={24}
        color={selected ? colors.primary : colors.textSecondary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md },
  headerTitle: { fontSize: 18 },
  content: { padding: spacing.md, paddingBottom: spacing.xl },

  segment: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.button,
    padding: 4,
    marginBottom: spacing.md,
  },
  segmentItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    borderRadius: 6,
  },
  segmentActive: { backgroundColor: colors.primary },
  segmentText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textBody },
  segmentTextActive: { color: colors.white },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    paddingHorizontal: spacing.md,
  },
  divider: { height: 1, backgroundColor: colors.border, marginLeft: 32 },
  swap: { paddingLeft: spacing.sm, paddingVertical: spacing.sm },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 14 },
  locationName: { fontFamily: fonts.semibold, fontSize: 15, color: colors.textPrimary },
  placeholder: { color: colors.textSecondary },
  error: { ...text.caption, color: colors.error, marginTop: spacing.sm },

  mapBox: {
    height: 190,
    borderRadius: radius.card,
    overflow: 'hidden',
    marginTop: spacing.md,
    backgroundColor: colors.surface,
  },
  fareCard: { gap: spacing.md, paddingVertical: spacing.md, marginTop: spacing.md },
  price: { fontFamily: fonts.bold, fontSize: 20, color: colors.primary },

  note: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.primaryTint,
    borderRadius: radius.button,
    padding: spacing.md,
    marginTop: spacing.md,
  },

  sectionTitle: { marginTop: spacing.lg, marginBottom: spacing.sm },
  payment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: 12,
    borderRadius: radius.button,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  paymentSelected: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  paymentIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  paymentLabel: { fontFamily: fonts.semibold, fontSize: 15, color: colors.textPrimary },

  bottomBar: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});