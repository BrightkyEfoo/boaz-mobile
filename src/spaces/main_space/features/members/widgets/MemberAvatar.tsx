import React, { useMemo } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Colors, Typography } from '@core/theme';

interface MemberAvatarProps {
  readonly name: string;
  readonly size?: number;
  readonly avatarUrl: string | null;
}

/** Taille par defaut de l'avatar en pixels */
const DEFAULT_AVATAR_SIZE = 48;

/**
 * Composant d'avatar d'un membre.
 * Affiche l'image de profil si disponible, sinon un cercle
 * avec les initiales (premiere lettre du prenom + premiere lettre du nom).
 */
export function MemberAvatar({
  name,
  size = DEFAULT_AVATAR_SIZE,
  avatarUrl,
}: MemberAvatarProps): React.ReactElement {
  /** Extrait les initiales a partir du nom complet */
  const initials = useMemo(() => {
    const nameParts = name.trim().split(/\s+/);
    const firstInitial = nameParts[0]?.[0] ?? '';
    const lastInitial = nameParts.length > 1 ? nameParts[nameParts.length - 1]![0] : '';
    return (firstInitial + lastInitial).toUpperCase();
  }, [name]);

  /** Taille de police proportionnelle a la dimension de l'avatar */
  const fontSize = Math.round(size * 0.38);

  /** Styles dynamiques bases sur la taille */
  const dynamicContainerStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  if (avatarUrl) {
    return (
      <Image
        source={{ uri: avatarUrl }}
        style={[styles.image, dynamicContainerStyle]}
      />
    );
  }

  return (
    <View style={[styles.fallbackContainer, dynamicContainerStyle]}>
      <Text style={[styles.initialsText, { fontSize }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    resizeMode: 'cover',
  },
  fallbackContainer: {
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialsText: {
    ...Typography.buttonSmall,
    color: Colors.textOnPrimary,
  },
});
