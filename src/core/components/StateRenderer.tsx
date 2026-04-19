import React, { ReactNode } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { DataStatus } from '@core/contracts/common.contract';
import { Colors, Typography, Spacing, BorderRadius } from '@core/theme';

interface StateRendererProps {
  readonly status: DataStatus;
  readonly error?: string | null;
  readonly onRetry?: () => void;
  readonly lastSyncedAt?: string | null;
  readonly children: ReactNode;
}

export function StateRenderer({
  status,
  error,
  onRetry,
  lastSyncedAt,
  children,
}: StateRendererProps): React.ReactElement {
  if (status === 'loading') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  if (status === 'error') {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>Une erreur est survenue</Text>
        {error && <Text style={styles.errorMessage}>{error}</Text>}
        {onRetry && (
          <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
            <Text style={styles.retryText}>Reessayer</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  if (status === 'offline') {
    return (
      <View style={styles.wrapper}>
        {lastSyncedAt && (
          <View style={styles.offlineInfo}>
            <Text style={styles.offlineText}>
              Donnees hors-ligne (derniere mise a jour : {lastSyncedAt})
            </Text>
          </View>
        )}
        {children}
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  wrapper: {
    flex: 1,
  },
  loadingText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
  },
  errorTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  errorMessage: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  retryButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  retryText: {
    ...Typography.buttonSmall,
    color: Colors.textOnPrimary,
  },
  offlineInfo: {
    backgroundColor: Colors.offlineBanner,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
  },
  offlineText: {
    ...Typography.caption,
    color: Colors.offlineBannerText,
    textAlign: 'center',
  },
});
