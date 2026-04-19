import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors, Typography, Spacing, BorderRadius } from '@core/theme';
import { PrimaryButton } from '@core/components/PrimaryButton';
import { AppHeader } from '@core/components/AppHeader';

const OTP_LENGTH = 6;

interface OtpVerificationPageProps {
  readonly navigation: NativeStackNavigationProp<Record<string, undefined>>;
}

export function OtpVerificationPage({
  navigation,
}: OtpVerificationPageProps): React.ReactElement {
  const [otpValues, setOtpValues] = useState<string[]>(
    Array(OTP_LENGTH).fill(''),
  );
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const isComplete = otpValues.every((value) => value.length === 1);

  const handleChange = (text: string, index: number) => {
    const newValues = [...otpValues];
    newValues[index] = text;
    setOtpValues(newValues);

    if (text.length === 1 && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && otpValues[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleConfirm = () => {
    if (isComplete) {
      navigation.navigate('BasicInfo' as never);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader title="" variant="light" />
      <View style={styles.content}>
        <Text style={styles.title}>Confirmez votre numero de telephone</Text>
        <Text style={styles.subtitle}>
          Nous vous avons envoye un code a 6 chiffres
        </Text>

        <View style={styles.otpContainer}>
          {otpValues.map((value, index) => (
            <TextInput
              key={index}
              ref={(ref) => {
                inputRefs.current[index] = ref;
              }}
              style={[styles.otpInput, value && styles.otpInputFilled]}
              value={value}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={({ nativeEvent }) =>
                handleKeyPress(nativeEvent.key, index)
              }
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          ))}
        </View>

        <View style={styles.resendContainer}>
          <Text style={styles.resendText}>
            Vous n'avez pas recu de code ?{' '}
          </Text>
          <TouchableOpacity>
            <Text style={styles.resendLink}>Renvoyer</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <PrimaryButton
            title="Confirmer"
            onPress={handleConfirm}
            disabled={!isComplete}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  title: {
    ...Typography.h2,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  otpInput: {
    width: 48,
    height: 56,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    textAlign: 'center',
    fontSize: 22,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
  },
  otpInputFilled: {
    borderColor: Colors.primary,
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  resendText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  resendLink: {
    ...Typography.bodySmall,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.primary,
  },
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: Spacing.xxl,
  },
});
