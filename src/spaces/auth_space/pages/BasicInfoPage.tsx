import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors, Typography, Spacing } from '@core/theme';
import { ControlledAppInput } from '@core/components/ControlledAppInput';
import { ControlledDatePickerField } from '@core/components/ControlledDatePickerField';
import { PrimaryButton } from '@core/components/PrimaryButton';
import { AppHeader } from '@core/components/AppHeader';

/* Date maximale : aujourd'hui (on n'accepte pas les naissances futures) */
const MAX_BIRTH_DATE = new Date();

const basicInfoSchema = z.object({
  firstName: z.string().min(1, 'Champ obligatoire'),
  middleName: z.string().optional(),
  lastName: z.string().min(1, 'Champ obligatoire'),
  email: z.string().min(1, 'Champ obligatoire').email('Adresse email invalide'),
  birthDate: z
    .date()
    .max(MAX_BIRTH_DATE, 'Date invalide')
    .nullable()
    .refine((value) => value !== null, 'Champ obligatoire'),
});

/* Valeurs initiales du formulaire (avant validation zod) */
type BasicInfoFormInput = {
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  birthDate: Date | null;
};

/* Valeurs transformees apres validation : birthDate garantie non null */
type BasicInfoFormOutput = z.infer<typeof basicInfoSchema>;

interface BasicInfoPageProps {
  readonly navigation: NativeStackNavigationProp<Record<string, undefined>>;
}

export function BasicInfoPage({
  navigation,
}: BasicInfoPageProps): React.ReactElement {
  const { control, handleSubmit } = useForm<
    BasicInfoFormInput,
    unknown,
    BasicInfoFormOutput
  >({
    resolver: zodResolver(basicInfoSchema),
    defaultValues: {
      firstName: '',
      middleName: '',
      lastName: '',
      email: '',
      birthDate: null,
    },
  });

  const onSubmit = (_data: BasicInfoFormOutput) => {
    navigation.navigate('Login' as never);
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Informations de base" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.banner}>
            <Text style={styles.bannerText}>
              Saisissez votre nom legal complet tel qu'il apparait sur vos
              pieces d'identites
            </Text>
          </View>

          <View style={styles.form}>
            <View style={styles.row}>
              <ControlledAppInput<BasicInfoFormInput>
                name="firstName"
                control={control}
                label="Prenom"
                placeholder="John"
                containerStyle={styles.halfInput}
              />
              <ControlledAppInput<BasicInfoFormInput>
                name="middleName"
                control={control}
                label="Deuxieme Prenom"
                placeholder="Frederic"
                containerStyle={styles.halfInput}
              />
            </View>

            <ControlledAppInput<BasicInfoFormInput>
              name="lastName"
              control={control}
              label="Nom de famille"
              placeholder="Doe"
            />

            <ControlledAppInput<BasicInfoFormInput>
              name="email"
              control={control}
              label="Adresse e-mail"
              placeholder="johndoe@mymail.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <ControlledDatePickerField<BasicInfoFormInput>
              name="birthDate"
              control={control}
              label="Date de naissance"
              placeholder="Choisir une date"
              maximumDate={MAX_BIRTH_DATE}
            />

            <PrimaryButton
              title="Continuer"
              onPress={handleSubmit(onSubmit)}
              style={styles.submitButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  banner: {
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  bannerText: {
    ...Typography.caption,
    color: '#92400E',
  },
  form: {
    gap: Spacing.xs,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  halfInput: {
    flex: 1,
  },
  submitButton: {
    marginTop: Spacing.lg,
  },
});
