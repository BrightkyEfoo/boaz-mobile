import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { Colors, Typography, BorderRadius, Spacing } from '@core/theme';

interface AppInputProps extends Omit<TextInputProps, 'style'> {
  readonly label?: string;
  readonly error?: string;
  readonly containerStyle?: ViewStyle;
  readonly rightIcon?: React.ReactNode;
}

/* Hauteur d'une ligne de texte body, utilisee pour dimensionner les textarea */
const BODY_LINE_HEIGHT = Typography.body.lineHeight ?? 24;

export function AppInput({
  label,
  error,
  containerStyle,
  rightIcon,
  multiline,
  numberOfLines,
  textAlignVertical,
  ...textInputProps
}: AppInputProps): React.ReactElement {
  const [isFocused, setIsFocused] = useState(false);

  /* Hauteur minimale pour un textarea : lignes * hauteur + padding vertical */
  const multilineMinHeight = multiline
    ? (numberOfLines ?? 3) * BODY_LINE_HEIGHT + Spacing.sm * 2
    : undefined;

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputWrapper,
          multiline && styles.inputWrapperMultiline,
          multilineMinHeight ? { minHeight: multilineMinHeight } : undefined,
          isFocused && styles.inputWrapperFocused,
          error ? styles.inputWrapperError : undefined,
        ]}
      >
        <TextInput
          style={[styles.input, multiline && styles.inputMultiline]}
          placeholderTextColor={Colors.textTertiary}
          multiline={multiline}
          numberOfLines={numberOfLines}
          textAlignVertical={textAlignVertical ?? (multiline ? 'top' : 'center')}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...textInputProps}
        />
        {rightIcon && (
          <TouchableOpacity style={styles.iconContainer}>
            {rightIcon}
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  label: {
    ...Typography.label,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    minHeight: 48,
  },
  inputWrapperMultiline: {
    alignItems: 'flex-start',
  },
  inputWrapperFocused: {
    borderColor: Colors.primary,
    borderWidth: 1.5,
  },
  inputWrapperError: {
    borderColor: Colors.error,
  },
  input: {
    ...Typography.body,
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.textPrimary,
  },
  inputMultiline: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  iconContainer: {
    paddingRight: Spacing.md,
  },
  error: {
    ...Typography.caption,
    color: Colors.error,
    marginTop: Spacing.xs,
  },
});
