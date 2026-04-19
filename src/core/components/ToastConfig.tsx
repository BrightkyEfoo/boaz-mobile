import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '@core/theme';
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  InformationCircleIcon,
} from 'react-native-heroicons/solid';

interface ToastContentProps {
  readonly text1?: string;
  readonly text2?: string;
}

/** Configuration personnalisee des toasts avec arrondis et design coherent */
export const toastConfig = {
  success: ({ text1, text2 }: ToastContentProps) => (
    <View style={[styles.container, styles.successContainer]}>
      <CheckCircleIcon size={22} color={Colors.success} />
      <View style={styles.textContainer}>
        {text1 && <Text style={styles.title}>{text1}</Text>}
        {text2 && <Text style={styles.message}>{text2}</Text>}
      </View>
    </View>
  ),
  error: ({ text1, text2 }: ToastContentProps) => (
    <View style={[styles.container, styles.errorContainer]}>
      <ExclamationCircleIcon size={22} color={Colors.error} />
      <View style={styles.textContainer}>
        {text1 && <Text style={styles.title}>{text1}</Text>}
        {text2 && <Text style={styles.message}>{text2}</Text>}
      </View>
    </View>
  ),
  info: ({ text1, text2 }: ToastContentProps) => (
    <View style={[styles.container, styles.infoContainer]}>
      <InformationCircleIcon size={22} color={Colors.primary} />
      <View style={styles.textContainer}>
        {text1 && <Text style={styles.title}>{text1}</Text>}
        {text2 && <Text style={styles.message}>{text2}</Text>}
      </View>
    </View>
  ),
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.pill,
    gap: Spacing.sm,
    minHeight: 48,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  successContainer: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  errorContainer: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  infoContainer: {
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  message: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
});
