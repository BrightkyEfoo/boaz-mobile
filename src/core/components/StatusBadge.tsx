import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, BorderRadius, Spacing } from '@core/theme';

type BadgeVariant = 'success' | 'error' | 'warning' | 'info' | 'neutral';

interface StatusBadgeProps {
  readonly label: string;
  readonly variant: BadgeVariant;
}

const VARIANT_COLORS: Record<BadgeVariant, { background: string; text: string }> = {
  success: { background: '#DCFCE7', text: Colors.success },
  error: { background: '#FEE2E2', text: Colors.error },
  warning: { background: '#FEF3C7', text: Colors.warning },
  info: { background: '#DBEAFE', text: Colors.info },
  neutral: { background: Colors.surfaceVariant, text: Colors.textSecondary },
};

export function StatusBadge({ label, variant }: StatusBadgeProps): React.ReactElement {
  const colors = VARIANT_COLORS[variant];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  label: {
    ...Typography.caption,
    fontFamily: 'Poppins_600SemiBold',
  },
});
