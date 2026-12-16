import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DriverCard } from '@/components/DriverCard';
import { OutlineButton } from '@/components/OutlineButton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { TripMap } from '@/components/TripMap';
import { useAccountStore } from '@/features/account/accountStore';
import { PAYMENT_LABELS } from '@/features/booking/bookingStore';
import { type Trip, useTripStore } from '@/features/trip/tripStore';
import { colors, fonts, radius, spacing, text } from '@/theme';
import { formatUgx } from '@/utils/fare';

const PANEL_HEIGHT = 330;

export default function TripScreen() {
  const trip = useTripStore((state) => state.trip);
  const cancelTrip = useTripStore((state) => state.cancelTrip);
  const clearTrip = useTripStore((state) => state.clearTrip);
  const emergency = useAccountStore((state) => state.emergencyContact);

  useEffect(() => {
    if (trip?.status === 'completed') {
      router.replace('/trip-complete');
    } else if (trip?.status === 'cancelled') {
      clearTrip();
      router.replace('/home');
    }
  }, [trip?.status]);

  if (!trip) {
    return (
      <SafeAreaView style={styles.empty}>
        <Text style={text.h2}>No active trip</Text>
        <View style={styles.emptyButton}>
          <PrimaryButton title="Back to Home" onPress={() => router.replace('/home')} />
        </View>
      </SafeAreaView>
    );
  }

  function confirmCancel() {
    Alert.alert('Cancel this ride?', trip?.driver ? `${trip.driver.fullName} is already on the way.` : '', [
      { text: 'Keep ride', style: 'cancel' },
      { text: 'Cancel ride', style: 'destructive', onPress: cancelTrip },
    ]);
  }

   function sos() {
    const message = `I'm on a Kigezi Ride trip to ${trip?.destination.name}. Driver: ${
      trip?.driver?.fullName ?? 'not yet assigned'
    }, plate ${trip?.driver?.plate ?? 'not yet known'}.`;

    const options: { text: string; style?: 'cancel' | 'destructive'; onPress?: () => void }[] = [
      { text: 'Close', style: 'cancel' },
    ];

    if (emergency) {
      options.push({ text: `Call ${emergency.name}`, onPress: () => Linking.openURL(`tel:${emergency.phone}`) });
      options.push({
        text: `Text ${emergency.name} my trip`,
        onPress: () => Linking.openURL(`sms:${emergency.phone}?body=${encodeURIComponent(message)}`),
      });
    }

    options.push({ text: 'Call police (999)', style: 'destructive', onPress: () => Linking.openURL('tel:999') });

    Alert.alert('Emergency', 'If you are in danger, call the police now.', options);
  }

  return (
    <View style={styles.screen}>
      <TripMap trip={trip} bottomPadding={PANEL_HEIGHT} />

      {/* Top buttons */}
      <SafeAreaView style={styles.topBar} edges={['top']} pointerEvents="box-none">
        <RoundButton icon="arrow-back" label="Back to Home" onPress={() => router.replace('/home')} />
        {trip.status !== 'searching' ? (
          <RoundButton icon="warning" label="Emergency" color={colors.error} onPress={sos} />
        ) : null}
      </SafeAreaView>

      {/* Bottom panel */}
      <SafeAreaView style={styles.panel} edges={['bottom']}>
        <View style={styles.handle} />
        <Panel trip={trip} onCancel={confirmCancel} />
      </SafeAreaView>
    </View>
  );
}

function Panel({ trip, onCancel }: { trip: Trip; onCancel: () => void }) {
  const canCancel = trip.status === 'searching' || trip.status === 'accepted' || trip.status === 'arrived';

  const title = {
    searching: 'Finding you a boda…',
    accepted: `Driver arriving in ${trip.etaMinutes ?? 1} min`,
    arrived: 'Your boda has arrived',
    in_progress: `On the way · ${trip.etaMinutes ?? 1} min left`,
    completed: 'You have arrived',
    cancelled: 'Ride cancelled',
  }[trip.status];

  const subtitle = {
    searching: 'Matching you with the nearest verified driver',
    accepted: `Meet at ${trip.pickup.name}`,
    arrived: 'Check the plate number before you get on',
    in_progress: `Heading to ${trip.destination.name}`,
    completed: trip.destination.name,
    cancelled: '',
  }[trip.status];

  return (
    <View>
      <Text style={text.h1}>{title}</Text>
      <Text style={[text.body, styles.subtitle]}>{subtitle}</Text>

      {trip.status === 'searching' ? (
        <View style={styles.searching}>
          <ActivityIndicator size="large" color={colors.primary} />
          <View style={styles.route}>
            <RouteLine icon="radio-button-on" color={colors.primary} label={trip.pickup.name} />
            <RouteLine icon="location" color={colors.error} label={trip.destination.name} />
          </View>
        </View>
      ) : null}

      {trip.status === 'arrived' && trip.driver ? (
        <View style={styles.arrived}>
          <Ionicons name="checkmark-circle" size={22} color={colors.success} />
          <Text style={[text.body, styles.arrivedText]}>Look for plate {trip.driver.plate}</Text>
        </View>
      ) : null}

      {trip.driver ? (
        <View style={styles.driver}>
          <DriverCard driver={trip.driver} />
        </View>
      ) : null}

      <View style={styles.fareRow}>
        <Text style={styles.fare}>{formatUgx(trip.fare)}</Text>
        <Text style={text.caption}>
          {' · '}
          {PAYMENT_LABELS[trip.payment]}
          {trip.type === 'delivery' ? ' · Delivery' : ''}
        </Text>
      </View>

      {canCancel ? (
        <View style={styles.cancel}>
          <OutlineButton title="Cancel ride" onPress={onCancel} />
        </View>
      ) : null}
    </View>
  );
}

function RouteLine({ icon, color, label }: { icon: 'radio-button-on' | 'location'; color: string; label: string }) {
  return (
    <View style={styles.routeLine}>
      <Ionicons name={icon} size={16} color={color} />
      <Text style={styles.routeText} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function RoundButton({
  icon,
  label,
  color = colors.textPrimary,
  onPress,
}: {
  icon: 'arrow-back' | 'warning';
  label: string;
  color?: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.round} onPress={onPress} accessibilityLabel={label}>
      <Ionicons name={icon} size={22} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  emptyButton: { alignSelf: 'stretch', marginTop: spacing.lg },

  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  round: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },

  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: PANEL_HEIGHT,
    backgroundColor: colors.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    elevation: 12,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -2 },
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.md,
  },
  subtitle: { marginTop: 2 },

  searching: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.lg },
  route: { flex: 1, gap: spacing.sm },
  routeLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  routeText: { flex: 1, fontFamily: fonts.semibold, fontSize: 14, color: colors.textPrimary },

  arrived: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#E8F5E9',
    borderRadius: radius.button,
    padding: spacing.sm,
    marginTop: spacing.md,
  },
  arrivedText: { color: colors.textPrimary },

  driver: { marginTop: spacing.md },
  fareRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md },
  fare: { fontFamily: fonts.bold, fontSize: 16, color: colors.textPrimary },
  cancel: { marginTop: spacing.md },
});