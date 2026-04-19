import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Colors, Typography, Spacing, BorderRadius } from "@core/theme";
import { ControlledAppInput } from "@core/components/ControlledAppInput";
import { PrimaryButton } from "@core/components/PrimaryButton";
import { FingerprintIcon } from "@core/components/FingerprintIcon";
import { useAuthStore } from "@spaces/auth_space/store/auth.store";
import {
  ChevronLeftIcon,
  EyeIcon,
  EyeSlashIcon,
} from "react-native-heroicons/outline";
import { LoginHeroIllustration } from "@spaces/auth_space/widgets/LoginHeroIllustration";

const loginSchema = z.object({
  email: z.string().min(1, "Champ obligatoire"),
  password: z.string().min(1, "Champ obligatoire"),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginPageProps {
  readonly navigation: NativeStackNavigationProp<Record<string, undefined>>;
}

export function LoginPage({ navigation }: LoginPageProps): React.ReactElement {
  const [showPassword, setShowPassword] = useState(false);
  const { login, status, error } = useAuthStore();

  const { control, handleSubmit } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const isLoading = status === "loading";

  const onSubmit = async (data: LoginFormData) => {
    await login(data.email, data.password);
  };

  const quickLogin = async (email: string, password: string) => {
    await login(email, password);
  };

  return (
    <View style={styles.root}>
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
        <Text style={styles.headerTitle}>Se connecter</Text>
        <View style={styles.backButton} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Section Bon retour avec icone cadenas et points decoratifs */}
          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeTitle}>Bon retour</Text>
            <Text style={styles.welcomeSubtitle}>
              Hello, connectez-vous pour continuer
            </Text>

            <View style={styles.lockContainer}>
              {/* Points decoratifs */}
              <View style={[styles.decorDot, styles.dotGreen]} />
              <View style={[styles.decorDot, styles.dotBlue]} />
              <View style={[styles.decorDot, styles.dotRed]} />
              <View style={[styles.decorDot, styles.dotOrange]} />
              <View style={[styles.decorDot, styles.dotSmallBlue]} />

              <View style={styles.lockCircle}>
                <LoginHeroIllustration />
              </View>
            </View>
          </View>

          {/* Formulaire */}
          <View style={styles.formSection}>
            <ControlledAppInput<LoginFormData>
              name="email"
              control={control}
              placeholder="Nom d'utilisateur"
              autoCapitalize="none"
              autoComplete="email"
            />

            <ControlledAppInput<LoginFormData>
              name="password"
              control={control}
              placeholder="Mot de passe"
              secureTextEntry={!showPassword}
              rightIcon={
                showPassword ? (
                  <EyeSlashIcon
                    size={20}
                    color={Colors.textSecondary}
                    onPress={() => setShowPassword(false)}
                  />
                ) : (
                  <EyeIcon
                    size={20}
                    color={Colors.textSecondary}
                    onPress={() => setShowPassword(true)}
                  />
                )
              }
            />

            <TouchableOpacity style={styles.forgotPassword}>
              <Text style={styles.forgotPasswordText}>
                Mot de passe oublie ?
              </Text>
            </TouchableOpacity>

            {error && <Text style={styles.errorText}>{error}</Text>}

            <PrimaryButton
              title="Se connecter"
              onPress={handleSubmit(onSubmit)}
              loading={isLoading}
              disabled={isLoading}
              style={styles.loginButton}
            />
          </View>

          {/* Icone empreinte digitale */}
          <TouchableOpacity style={styles.fingerprintSection}>
            <FingerprintIcon size={56} color={Colors.primary} />
          </TouchableOpacity>

          {/* Connexion rapide (test) */}
          <View style={styles.quickLoginSection}>
            <Text style={styles.quickLoginLabel}>Connexion rapide (test)</Text>
            <View style={styles.quickLoginButtons}>
              <TouchableOpacity
                style={styles.quickButton}
                onPress={() => quickLogin("admin@test.com", "admin123")}
                disabled={isLoading}
              >
                <Text style={styles.quickButtonText}>Admin</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickButton}
                onPress={() => quickLogin("user@test.com", "user123")}
                disabled={isLoading}
              >
                <Text style={styles.quickButtonText}>Utilisateur</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Lien inscription */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Pas de compte ? </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate("SignUp" as never)}
            >
              <Text style={styles.footerLink}>S'inscrire</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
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
  },
  welcomeSection: {
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  welcomeTitle: {
    ...Typography.h1,
    color: Colors.primary,
  },
  welcomeSubtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  lockContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.lg,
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
  formSection: {
    marginTop: Spacing.md,
  },
  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: Spacing.md,
  },
  forgotPasswordText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  errorText: {
    ...Typography.bodySmall,
    color: Colors.error,
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  loginButton: {
    marginTop: Spacing.xs,
  },
  fingerprintSection: {
    alignItems: "center",
    marginTop: Spacing.xl,
  },
  quickLoginSection: {
    marginTop: Spacing.lg,
    alignItems: "center",
  },
  quickLoginLabel: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginBottom: Spacing.sm,
  },
  quickLoginButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  quickButton: {
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: BorderRadius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  quickButtonText: {
    ...Typography.buttonSmall,
    color: Colors.primary,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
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
