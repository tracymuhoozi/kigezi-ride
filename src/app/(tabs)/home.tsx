import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ServiceTile } from '@/components/ServiceTiles';
import { PLACES, type Place } from '@/data/places';
import { useAccountStore } from '@/features/account/accountStore';
import { useAuthStore } from '@/features/auth/authStore';
import { useBookingStore } from '@/features/booking/bookingStore';
import { useTripStore } from '@/features/trip/tripStore';
import { colors, fonts, radius, spacing, text } from '@/theme';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export default function HomeScreen() {
  const user = useAuthStore((state) => state.user);
  const firstName = user?.fullName.trim().split(/\s+/)[0] || 'there';
  const trip = useTripStore((state) => state.trip);
  const home = useAccountStore((state) => state.home);
  const work = useAccountStore((state) => state.work);

  function startBooking(type: 'ride' | 'delivery', destination?: Place) {
    useBookingStore.getState().start(type, destination);
    router.push('/book');
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Greeting */}
        <View style={styles.header}>
          <View style={styles.flex}>
            <Text style={text.body}>{greeting()},</Text>
            <Text style={text.h1}>{firstName}</Text>
          </View>
          <Pressable style={styles.avatar} onPress={() => router.push('/account')}>
            <Text style={styles.avatarText}>{initials(user?.fullName ?? '') || '?'}</Text>
          </Pressable>
        </View>

        {/* Active trip */}
        {trip ? (
          <Pressable style={styles.tripBanner} onPress={() => router.push('/trip')}>
            <Ionicons name="bicycle" size={24} color={colors.white} />
            <View style={styles.flex}>
              <Text style={styles.tripBannerTitle}>Trip in progress</Text>
              <Text style={styles.tripBannerText} numberOfLines={1}>
                To {trip.destination.name}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.white} />
          </Pressable>
        ) : null}

        {/* Where to? */}
        <Pressable
          style={({ pressed }) => [styles.whereTo, pressed && styles.pressed]}
          onPress={() => startBooking('ride')}
        >
          <Ionicons name="search" size={22} color={colors.primary} />
          <Text style={styles.whereToText}>Where to?</Text>
          <View style={styles.nowChip}>
            <Ionicons name="time-outline" size={14} color={colors.textBody} />
            <Text style={styles.nowText}>Now</Text>
          </View>
        </Pressable>

        {/* Services */}
        <View style={styles.services}>
          <ServiceTile icon="motorbike" label="Boda Ride" onPress={() => startBooking('ride')} />
          <ServiceTile icon="package-variant-closed" label="Delivery" onPress={() => startBooking('delivery')} />
          <ServiceTile icon="car" label="Car" badge="Soon" />
        </View>

        {/* Saved places */}
        <Text style={[text.h2, styles.sectionTitle]}>Saved places</Text>
        <View style={styles.savedRow}>
          <SavedPlace
            icon="home"
            label="Home"
            place={home}
            onPress={() => (home ? startBooking('ride', home) : router.push('/saved-places'))}
          />
          <SavedPlace
            icon="briefcase"
            label="Work"
            place={work}
            onPress={() => (work ? startBooking('ride', work) : router.push('/saved-places'))}
          />
        </View>

        {/* Popular places */}
        <Text style={[text.h2, styles.sectionTitle]}>Popular in Kabale</Text>
        {PLACES.slice(0, 5).map((place) => (
          <Pressable
            key={place.id}
            style={({ pressed }) => [styles.placeRow, pressed && styles.pressed]}
            onPress={() => startBooking('ride', place)}
          >
            <View style={styles.placeIcon}>
              <Ionicons name="location-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.placeName}>{place.name}</Text>
              <Text style={text.caption}>{place.area}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </Pressable>
        ))}

        {/* Safety banner */}
        <View style={styles.banner}>
          <View style={styles.flex}>
            <Text style={styles.bannerTitle}>Ride safe at night</Text>
            <Text style={styles.bannerText}>
              Share your trip with someone you trust. Add an emergency contact in Account.
            </Text>
          </View>
          <MaterialCommunityIcons name="shield-check" size={44} color={colors.white} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SavedPlace({
  icon,
  label,
  place,
  onPress,
}: {
  icon: 'home' | 'briefcase';
  label: string;
  place: Place | null;
  onPress: () => void;
}) {
  return (
    <Pressable style={({ pressed }) => [styles.saved, pressed && styles.pressed]} onPress={onPress}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <View style={styles.flex}>
        <Text style={styles.savedLabel}>{label}</Text>
        <Text style={text.caption} numberOfLines={1}>
          {place ? place.name : `Add ${label.toLowerCase()}`}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xl },
  flex: { flex: 1 },
  pressed: { opacity: 0.75 },

  header: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: fonts.bold, fontSize: 16, color: colors.primary },

  tripBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.card,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  tripBannerTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.white },
  tripBannerText: { fontFamily: fonts.regular, fontSize: 13, color: colors.white },

  whereTo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    paddingHorizontal: spacing.md,
    height: 60,
  },
  whereToText: { flex: 1, fontFamily: fonts.semibold, fontSize: 17, color: colors.textPrimary },
  nowChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  nowText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.textBody },

  services: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },

  sectionTitle: { marginTop: spacing.lg, marginBottom: spacing.sm },
  savedRow: { flexDirection: 'row', gap: spacing.md },
  saved: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    padding: spacing.md,
  },
  savedLabel: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textPrimary },

  placeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 10 },
  placeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeName: { fontFamily: fonts.semibold, fontSize: 15, color: colors.textPrimary },

  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.card,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  bannerTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.white, marginBottom: 4 },
  bannerText: { fontFamily: fonts.regular, fontSize: 13, color: colors.white },
});