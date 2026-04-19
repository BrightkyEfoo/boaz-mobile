import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Colors, Typography, Spacing } from '@core/theme';
import { useSyncStatus } from '@core/hooks/useSyncStatus';

export function SyncIndicator(): React.ReactElement | null {
  const isSyncing = useSyncStatus();

  if (!isSyncing) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="small" color={Colors.syncIndicator} />
      <Text style={styles.text}>Synchronisation en cours...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  text: {
    ...Typography.caption,
    fontFamily: 'Poppins_500Medium',
    color: Colors.syncIndicator,
  },
});
