import { Ionicons } from '@expo/vector-icons';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Driver } from '@/data/drivers';
import { colors, fonts, spacing, text } from '@/theme';

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

// Avatar, name, rating, plate number and vehicle (section 14.5 "DriverCard").
export function DriverCard({ driver }: { driver: Driver }) {
  return (
    <View style={styles.row}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials(driver.fullName)}</Text>
      </View>

      <View style={styles.info}>
        <Text style={text.h2}>{driver.fullName}</Text>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={14} color="#FFC107" />
          <Text style={styles.rating}>{driver.rating.toFixed(1)}</Text>
          <Text style={text.caption}> · {driver.trips.toLocaleString()} trips</Text>
        </View>
        <View style={styles.chips}>
          <Text style={[styles.chip, styles.plate]}>{driver.plate}</Text>
          <Text style={styles.chip}>
            {driver.colour} {driver.vehicle}
          </Text>
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [styles.call, pressed && styles.pressed]}
        onPress={() => Linking.openURL(`tel:${driver.phone}`)}
        accessibilityLabel="Call driver"
      >
        <Ionicons name="call" size={22} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: fonts.bold, fontSize: 18, color: colors.primary },
  info: { flex: 1 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  rating: { fontFamily: fonts.semibold, fontSize: 13, color: colors.textPrimary, marginLeft: 3 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  chip: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.textBody,
    backgroundColor: colors.surface,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    overflow: 'hidden',
  },
  plate: { backgroundColor: colors.textPrimary, color: colors.white, letterSpacing: 1 },
  call: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
});