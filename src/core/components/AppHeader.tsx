import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Colors, Typography, Spacing } from '@core/theme';
import { ChevronLeftIcon } from 'react-native-heroicons/outline';

interface AppHeaderProps {
  readonly title: string;
  readonly showBack?: boolean;
  readonly rightAction?: React.ReactNode;
  readonly variant?: 'light' | 'primary';
}

export function AppHeader({
  title,
  showBack = true,
  rightAction,
  variant = 'primary',
}: AppHeaderProps): React.ReactElement {
  const navigation = useNavigation();
  const isPrimary = variant === 'primary';

  return (
    <View style={[styles.container, isPrimary && styles.containerPrimary]}>
      <View style={styles.leftSection}>
        {showBack && (
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <ChevronLeftIcon
              size={24}
              color={isPrimary ? Colors.textOnPrimary : Colors.textPrimary}
            />
          </TouchableOpacity>
        )}
      </View>
      <Text
        style={[styles.title, isPrimary && styles.titlePrimary]}
        numberOfLines={1}
      >
        {title}
      </Text>
      <View style={styles.rightSection}>{rightAction}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 56,
    backgroundColor: Colors.surface,
  },
  containerPrimary: {
    backgroundColor: Colors.primary,
  },
  leftSection: {
    width: 40,
    alignItems: 'flex-start',
  },
  backButton: {
    padding: Spacing.xs,
  },
  title: {
    ...Typography.h3,
    color: Colors.textPrimary,
    flex: 1,
    textAlign: 'center',
  },
  titlePrimary: {
    color: Colors.textOnPrimary,
  },
  rightSection: {
    width: 40,
    alignItems: 'flex-end',
  },
});
