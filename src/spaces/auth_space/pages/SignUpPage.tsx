import { ControlledAppInput } from "@core/components/ControlledAppInput";
import { ControlledPhoneInputField } from "@core/components/ControlledPhoneInputField";
import { PrimaryButton } from "@core/components/PrimaryButton";
import { BorderRadius, Colors, Spacing, Typography } from "@core/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { CheckIcon, ChevronLeftIcon } from "react-native-heroicons/outline";
import { z } from "zod";
import { SignupHeroIllustration } from "../widgets/SignupHeroIllustration";

const signUpSchema = z.object({
  username: z
    .string()
    .min(1, "Champ obligatoire")
    .min(3, "Minimum 3 caracteres"),
  phone: z
    .string()
    .min(1, "Champ obligatoire")
    .regex(/^\+\d{6,15}$/, "Numero invalide"),
  password: z
    .string()
    .min(1, "Champ obligatoire")
    .min(6, "Minimum 6 caracteres"),
});

type SignUpFormData = z.infer<typeof signUpSchema>;

interface SignUpPageProps {
  readonly navigation: NativeStackNavigationProp<Record<string, undefined>>;
}

export function SignUpPage({
  navigation,
}: SignUpPageProps): React.ReactElement {
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const { control, handleSubmit } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { username: "", phone: "", password: "" },
  });

  const onSubmit = (_data: SignUpFormData) => {
    if (!acceptedTerms) return;
    navigation.navigate("OtpVerification" as never);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* Header bleu couvrant la status bar avec arrondi en bas */}
      <View style={styles.blueHeader}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ChevronLeftIcon size={24} color={Colors.textOnPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>S'inscrire</Text>
        <View style={styles.backButton} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Allons-y !</Text>
          <Text style={styles.subtitle}>
            Entrez vos informations pour configurer votre compte
          </Text>

          <View style={styles.lockContainer}>
            {/* Points decoratifs */}
            <View style={[styles.decorDot, styles.dotGreen]} />
            <View style={[styles.decorDot, styles.dotBlue]} />
            <View style={[styles.decorDot, styles.dotRed]} />
            <View style={[styles.decorDot, styles.dotOrange]} />
            <View style={[styles.decorDot, styles.dotSmallBlue]} />

            <View style={styles.lockCircle}>
              <SignupHeroIllustration />
            </View>
          </View>

          <View style={styles.form}>
            <ControlledAppInput<SignUpFormData>
              name="username"
              control={control}
              label="Nom d'utilisateur"
              placeholder="utilisateur"
              autoCapitalize="none"
            />

            <ControlledPhoneInputField<SignUpFormData>
              name="phone"
              control={control}
              label="Numero de telephone"
              placeholder="6 12 34 56 78"
            />

            <ControlledAppInput<SignUpFormData>
              name="password"
              control={control}
              label="Mot de passe"
              placeholder="Mot de passe"
              secureTextEntry
            />

            <TouchableOpacity
              style={styles.termsRow}
              onPress={() => setAcceptedTerms(!acceptedTerms)}
            >
              <View
                style={[
                  styles.checkbox,
                  acceptedTerms && styles.checkboxChecked,
                ]}
              >
                {acceptedTerms && (
                  <CheckIcon size={14} color={Colors.textOnPrimary} />
                )}
              </View>
              <Text style={styles.termsText}>
                En creant un compte, vous acceptez nos{" "}
                <Text style={styles.termsLink}>Conditions generales</Text>
              </Text>
            </TouchableOpacity>

            <PrimaryButton
              title="S'inscrire"
              onPress={handleSubmit(onSubmit)}
              disabled={!acceptedTerms}
              style={styles.submitButton}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Deja un compte ? </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate("Login" as never)}
            >
              <Text style={styles.footerLink}>Se connecter</Text>
            </TouchableOpacity>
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
    zIndex: 10,
    marginTop: -32,
    borderTopRightRadius: 36,
    borderTopLeftRadius: 36,
    backgroundColor: Colors.surface,
  },
  blueHeader: {
    backgroundColor: Colors.primary,
    paddingTop:
      Platform.OS === "ios"
        ? 74
        : StatusBar.currentHeight
          ? StatusBar.currentHeight + 20
          : 44,
    paddingBottom: Spacing.xxl,
    paddingHorizontal: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    ...Typography.h3,
    color: Colors.textOnPrimary,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  title: {
    ...Typography.h1,
    color: Colors.textPrimary,
  },
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  lockContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.lg,
    marginBottom: Spacing.lg,
    height: 160,
    position: "relative",
  },
  lockCircle: {
    width: 150,
    height: 150,
    borderRadius: BorderRadius.full,
    backgroundColor: "#F2F1F9",
    justifyContent: "center",
    alignItems: "center",
  },
  decorDot: {
    position: "absolute",
    borderRadius: BorderRadius.full,
  },
  dotGreen: {
    width: 14,
    height: 14,
    backgroundColor: "#22C55E",
    top: 30,
    left: 40,
  },
  dotBlue: {
    width: 10,
    height: 10,
    backgroundColor: Colors.primary,
    top: 20,
    left: 100,
  },
  dotRed: {
    width: 16,
    height: 16,
    backgroundColor: "#EF4444",
    top: 15,
    right: 40,
  },
  dotOrange: {
    width: 12,
    height: 12,
    backgroundColor: Colors.secondary,
    bottom: 20,
    left: 50,
  },
  dotSmallBlue: {
    width: 8,
    height: 8,
    backgroundColor: "#3B82F6",
    bottom: 30,
    right: 55,
  },
  form: {
    gap: Spacing.xs,
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: Colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  termsText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    flex: 1,
  },
  termsLink: {
    color: Colors.primary,
    fontFamily: "Poppins_600SemiBold",
  },
  submitButton: {
    marginTop: Spacing.md,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: Spacing.xl,
    paddingBottom: Spacing.xl,
  },
  footerText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  footerLink: {
    ...Typography.bodySmall,
    fontFamily: "Poppins_600SemiBold",
    color: Colors.primary,
  },
});
