import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/ScreenHeader';
import { PLACES, type Place } from '@/data/places';
import { useAccountStore } from '@/features/account/accountStore';
import { colors, fonts, radius, spacing, text } from '@/theme';

type Slot = 'home' | 'work';

export default function SavedPlacesScreen() {
  const home = useAccountStore((state) => state.home);
  const work = useAccountStore((state) => state.work);
  const setHome = useAccountStore((state) => state.setHome);
  const setWork = useAccountStore((state) => state.setWork);

  const [choosing, setChoosing] = useState<Slot | null>(null);

  function pick(place: Place) {
    if (choosing === 'home') setHome(place);
    if (choosing === 'work') setWork(place);
    setChoosing(null);
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <ScreenHeader title="Saved places" />
      <ScrollView contentContainerStyle={styles.content}>
        <SlotRow
          icon="home-outline"
          label="Home"
          place={home}
          active={choosing === 'home'}
          onPress={() => setChoosing(choosing === 'home' ? null : 'home')}
          onClear={() => setHome(null)}
        />
        <SlotRow
          icon="briefcase-outline"
          label="Work"
          place={work}
          active={choosing === 'work'}
          onPress={() => setChoosing(choosing === 'work' ? null : 'work')}
          onClear={() => setWork(null)}
        />

        {choosing ? (
          <>
            <Text style={styles.section}>Choose a place for {choosing === 'home' ? 'Home' : 'Work'}</Text>
            {PLACES.map((place) => (
              <Pressable key={place.id} style={styles.option} onPress={() => pick(place)}>
                <Text style={styles.optionName}>{place.name}</Text>
                <Text style={text.caption}>{place.area}</Text>
              </Pressable>
            ))}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function SlotRow({
  icon,
  label,
  place,
  active,
  onPress,
  onClear,
}: {
  icon: 'home-outline' | 'briefcase-outline';
  label: string;
  place: Place | null;
  active: boolean;
  onPress: () => void;
  onClear: () => void;
}) {
  return (
    <Pressable style={[styles.slot, active && styles.slotActive]} onPress={onPress}>
      <Ionicons name={icon} size={22} color={colors.primary} />
      <View style={styles.flex}>
        <Text style={styles.slotTitle}>{label}</Text>
        <Text style={text.caption}>{place ? `${place.name}, ${place.area}` : 'Not set. Tap to choose.'}</Text>
      </View>
      {place ? (
        <Pressable onPress={onClear} hitSlop={8} accessibilityLabel={`Clear ${label}`}>
          <Ionicons name="close-circle" size={22} color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.sm },
  flex: { flex: 1 },
  slot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.white,
  },
  slotActive: { borderColor: colors.primary },
  slotTitle: { fontFamily: fonts.semibold, fontSize: 15, color: colors.textPrimary },
  section: { fontFamily: fonts.semibold, fontSize: 15, color: colors.textPrimary, marginTop: spacing.md },
  option: {
    padding: spacing.md,
    borderRadius: radius.button,
    backgroundColor: colors.white,
    gap: 2,
  },
  optionName: { fontFamily: fonts.semibold, fontSize: 15, color: colors.textPrimary },
});