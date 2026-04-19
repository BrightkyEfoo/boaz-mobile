import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing } from '@core/theme';

interface StatCardProps {
  /** Libelle de la statistique */
  readonly title: string;
  /** Valeur numerique ou textuelle */
  readonly value: string | number;
  /** Icone affichee en haut a gauche */
  readonly icon: React.ReactNode;
}

/**
 * Carte de statistique : cadre blanc carre avec ombre douce,
 * icone en haut a gauche et texte aligne en bas.
 */
export function StatCard({
  title,
  value,
  icon,
}: StatCardProps): React.ReactElement {
  return (
    <View style={styles.card}>
      <View style={styles.iconRow}>{icon}</View>
      <View style={styles.textContainer}>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexBasis: '45%',
    aspectRatio: 1,
    backgroundColor: Colors.surface,
    borderRadius: 15,
    padding: Spacing.lg,
    justifyContent: 'space-between',
    /* Ombre douce et etendue (equivalente au feGaussianBlur 15 du design) */
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 4,
  },
  iconRow: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  textContainer: {
    gap: 2,
  },
  value: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  title: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
});
