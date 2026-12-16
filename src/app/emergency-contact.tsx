import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FormField } from '@/components/FormField';
import { OutlineButton } from '@/components/OutlineButton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenHeader } from '@/components/ScreenHeader';
import { cleanUgandaNumber, toLocalNumber, useAccountStore } from '@/features/account/accountStore';
import { colors, spacing } from '@/theme';

export default function EmergencyContactScreen() {
  const saved = useAccountStore((state) => state.emergencyContact);
  const setEmergencyContact = useAccountStore((state) => state.setEmergencyContact);

  const [name, setName] = useState(saved?.name ?? '');
  const [phone, setPhone] = useState(toLocalNumber(saved?.phone ?? ''));
  const [error, setError] = useState('');

  function save() {
    if (name.trim().length < 2) {
      setError("Enter your contact's name.");
      return;
    }
    const digits = cleanUgandaNumber(phone);
    if (digits.length !== 9) {
      setError('Enter a valid Ugandan number, for example 0772 123 456.');
      return;
    }
    setEmergencyContact({ name: name.trim(), phone: `+256${digits}` });
    router.back();
  }

  function remove() {
    setEmergencyContact(null);
    router.back();
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <ScreenHeader title="Emergency contact" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.help}>
          This person can be texted your trip details. You can use this from the Emergency button on a trip.
        </Text>
        <FormField label="Name" value={name} onChangeText={setName} placeholder="e.g. Mum" autoCapitalize="words" />
        <FormField
          label="Phone number"
          value={phone}
          onChangeText={setPhone}
          placeholder="0772 123 456"
          keyboardType="phone-pad"
          prefix="+256"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton title="Save contact" onPress={save} />
        {saved ? (
          <View style={{ marginTop: spacing.md }}>
            <OutlineButton title="Remove contact" onPress={remove} />
          </View>
        ) : null}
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