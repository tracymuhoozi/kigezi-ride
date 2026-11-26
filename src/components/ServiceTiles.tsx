import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius } from '@/theme';

type Props = {
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  onPress?: () => void;
  badge?: string;
};

export function ServiceTile({ icon, label, onPress, badge }: Props) {
  const enabled = !!onPress;
  return (
    <Pressable
      onPress={onPress}
      disabled={!enabled}
      style={({ pressed }) => [styles.tile, !enabled && styles.disabled, pressed && styles.pressed]}
    >
      <MaterialCommunityIcons name={icon} size={34} color={enabled ? colors.primary : colors.textSecondary} />
      <Text style={[styles.label, !enabled && styles.labelDisabled]}>{label}</Text>
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    height: 96,
    borderRadius: radius.card,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  disabled: { backgroundColor: colors.surface },
  pressed: { opacity: 0.8 },
  label: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textPrimary },
  labelDisabled: { color: colors.textSecondary },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: colors.warning,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: { fontFamily: fonts.bold, fontSize: 10, color: colors.white },
});