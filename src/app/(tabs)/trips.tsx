import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing, text } from '@/theme';

// Trip history is built in a later step.
export default function TripsScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Text style={[text.h1, styles.title]}>Your trips</Text>
      <View style={styles.empty}>
        <Ionicons name="receipt-outline" size={56} color={colors.accent} />
        <Text style={[text.h2, styles.emptyTitle]}>No trips yet</Text>
        <Text style={[text.body, styles.center]}>Your rides and deliveries will show here.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  title: { marginTop: spacing.sm },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  emptyTitle: { marginTop: spacing.sm },
  center: { textAlign: 'center' },
});