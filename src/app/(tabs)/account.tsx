import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OutlineButton } from '@/components/OutlineButton';
import { useAccountStore } from '@/features/account/accountStore';
import { useAuthStore } from '@/features/auth/authStore';
import { colors, fonts, radius, spacing, text } from '@/theme';
import { formatUgandaPhone } from '@/utils/phone';

export default function AccountScreen() {
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const home = useAccountStore((state) => state.home);
  const work = useAccountStore((state) => state.work);
  const emergency = useAccountStore((state) => state.emergencyContact);
  const momo = useAccountStore((state) => state.momoNumber);
  const airtel = useAccountStore((state) => state.airtelNumber);

  function handleSignOut() {
    signOut();
    router.replace('/');
  }

  const savedSubtitle =
    [home ? `Home: ${home.name}` : null, work ? `Work: ${work.name}` : null].filter(Boolean).join(' · ') ||
    'Set your Home and Work';

  const paymentSubtitle = momo || airtel ? 'MoMo and Airtel numbers saved' : 'MTN MoMo, Airtel Money or cash';

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={text.h1}>Account</Text>

        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={28} color={colors.primary} />
          </View>
          <View style={styles.flex}>
            <Text style={text.h2}>{user?.fullName || 'Your name'}</Text>
            <Text style={text.body}>{user ? formatUgandaPhone(user.phone) : ''}</Text>
            {user?.email ? <Text style={text.caption}>{user.email}</Text> : null}
          </View>
          <Pressable onPress={() => router.push('/edit-profile')} hitSlop={8}>
            <Text style={styles.edit}>Edit</Text>
          </Pressable>
        </View>

        <Row
          icon="home-outline"
          title="Saved places"
          subtitle={savedSubtitle}
          onPress={() => router.push('/saved-places')}
        />
        <Row
          icon="alert-circle-outline"
          title="Emergency contact"
          subtitle={emergency ? `${emergency.name} · ${emergency.phone}` : 'Someone we can text your trip to'}
          onPress={() => router.push('/emergency-contact')}
        />
        <Row
          icon="wallet-outline"
          title="Payment numbers"
          subtitle={paymentSubtitle}
          onPress={() => router.push('/payment-numbers')}
        />
        <Row icon="help-circle-outline" title="Help & support" subtitle="support@kigeziride.ug" />

        <View style={styles.signOut}>
          <OutlineButton title="Sign out" onPress={handleSignOut} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  subtitle: string;
  onPress?: () => void;
}) {
  return (
    <Pressable style={styles.row} onPress={onPress} disabled={!onPress}>
      <Ionicons name={icon} size={22} color={colors.primary} />
      <View style={styles.flex}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={text.caption}>{subtitle}</Text>
      </View>
      {onPress ? <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md },
  flex: { flex: 1 },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  edit: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowTitle: { fontFamily: fonts.semibold, fontSize: 15, color: colors.textPrimary },
  signOut: { marginTop: spacing.xl },
});