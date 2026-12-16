import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenHeader } from '@/components/ScreenHeader';
import { cleanUgandaNumber, toLocalNumber, useAccountStore } from '@/features/account/accountStore';
import { colors, spacing } from '@/theme';

export default function PaymentNumbersScreen() {
  const momo = useAccountStore((state) => state.momoNumber);
  const airtel = useAccountStore((state) => state.airtelNumber);
  const setMomoNumber = useAccountStore((state) => state.setMomoNumber);
  const setAirtelNumber = useAccountStore((state) => state.setAirtelNumber);

  const [momoInput, setMomoInput] = useState(toLocalNumber(momo));
  const [airtelInput, setAirtelInput] = useState(toLocalNumber(airtel));
  const [error, setError] = useState('');

  function save() {
    const momoDigits = cleanUgandaNumber(momoInput);
    const airtelDigits = cleanUgandaNumber(airtelInput);

    if (momoInput.trim() && momoDigits.length !== 9) {
      setError('The MTN MoMo number is not valid.');
      return;
    }
    if (airtelInput.trim() && airtelDigits.length !== 9) {
      setError('The Airtel Money number is not valid.');
      return;
    }

    setMomoNumber(momoDigits ? `+256${momoDigits}` : '');
    setAirtelNumber(airtelDigits ? `+256${airtelDigits}` : '');
    router.back();
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <ScreenHeader title="Payment numbers" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.help}>
          Save the numbers you pay with. Leave one empty if you don't use it. Payments themselves start working when
          MoMo and Airtel are connected.
        </Text>
        <FormField
          label="MTN MoMo number"
          value={momoInput}
          onChangeText={setMomoInput}
          placeholder="0772 123 456"
          keyboardType="phone-pad"
          prefix="+256"
        />
        <FormField
          label="Airtel Money number"
          value={airtelInput}
          onChangeText={setAirtelInput}
          placeholder="0752 123 456"
          keyboardType="phone-pad"
          prefix="+256"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton title="Save" onPress={save} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  help: { color: colors.textSecondary, marginBottom: spacing.lg, lineHeight: 20 },
  error: { color: colors.error, marginBottom: spacing.md },
});