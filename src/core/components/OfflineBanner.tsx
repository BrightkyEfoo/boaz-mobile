import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing } from '@core/theme';
import { WifiIcon } from 'react-native-heroicons/outline';
import { useNetworkStatus } from '@core/hooks/useNetworkStatus';

export function OfflineBanner(): React.ReactElement | null {
  const isConnected = useNetworkStatus();

  if (isConnected) {
    return null;
  }

  return (
    <View style={styles.container}>
      <WifiIcon size={18} color={Colors.offlineBannerText} />
      <Text style={styles.text}>Mode hors-ligne</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.offlineBanner,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  text: {
    ...Typography.caption,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.offlineBannerText,
  },
});
