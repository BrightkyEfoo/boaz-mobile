import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';
/* eslint-disable @typescript-eslint/no-require-imports */
import AD from 'country-flag-icons/string/3x2/AD';
import BE from 'country-flag-icons/string/3x2/BE';
import BF from 'country-flag-icons/string/3x2/BF';
import BJ from 'country-flag-icons/string/3x2/BJ';
import CA from 'country-flag-icons/string/3x2/CA';
import CD from 'country-flag-icons/string/3x2/CD';
import CF from 'country-flag-icons/string/3x2/CF';
import CG from 'country-flag-icons/string/3x2/CG';
import CH from 'country-flag-icons/string/3x2/CH';
import CI from 'country-flag-icons/string/3x2/CI';
import CM from 'country-flag-icons/string/3x2/CM';
import DE from 'country-flag-icons/string/3x2/DE';
import DZ from 'country-flag-icons/string/3x2/DZ';
import ES from 'country-flag-icons/string/3x2/ES';
import FR from 'country-flag-icons/string/3x2/FR';
import GA from 'country-flag-icons/string/3x2/GA';
import GB from 'country-flag-icons/string/3x2/GB';
import IT from 'country-flag-icons/string/3x2/IT';
import LU from 'country-flag-icons/string/3x2/LU';
import MA from 'country-flag-icons/string/3x2/MA';
import MG from 'country-flag-icons/string/3x2/MG';
import ML from 'country-flag-icons/string/3x2/ML';
import NE from 'country-flag-icons/string/3x2/NE';
import NL from 'country-flag-icons/string/3x2/NL';
import PT from 'country-flag-icons/string/3x2/PT';
import SN from 'country-flag-icons/string/3x2/SN';
import TD from 'country-flag-icons/string/3x2/TD';
import TG from 'country-flag-icons/string/3x2/TG';
import TN from 'country-flag-icons/string/3x2/TN';
import US from 'country-flag-icons/string/3x2/US';
/* eslint-enable @typescript-eslint/no-require-imports */
import { Colors, BorderRadius } from '@core/theme';

/* Table d'acces rapide ISO -> SVG string. Les pays absents tomberont
   sur le rendu neutre (cadre vide) pour ne pas casser l'interface. */
const FLAG_XML: Record<string, string> = {
  AD, BE, BF, BJ, CA, CD, CF, CG, CH, CI, CM, DE, DZ, ES, FR,
  GA, GB, IT, LU, MA, MG, ML, NE, NL, PT, SN, TD, TG, TN, US,
};

interface CountryFlagProps {
  readonly iso: string;
  readonly width?: number;
  readonly height?: number;
  readonly containerStyle?: ViewStyle;
}

/* Dimensions par defaut : ratio 3x2 */
const DEFAULT_WIDTH = 24;
const DEFAULT_HEIGHT = 16;

/**
 * Affiche le drapeau d'un pays a partir de son code ISO 3166-1 alpha-2.
 * Rendu a base de SVG (pas d'emoji) via react-native-svg.
 */
export function CountryFlag({
  iso,
  width = DEFAULT_WIDTH,
  height = DEFAULT_HEIGHT,
  containerStyle,
}: CountryFlagProps): React.ReactElement {
  const xml = FLAG_XML[iso.toUpperCase()];
  return (
    <View style={[styles.container, { width, height }, containerStyle]}>
      {xml ? (
        <SvgXml xml={xml} width={width} height={height} />
      ) : (
        <View style={[styles.placeholder, { width, height }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.sm / 2,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceVariant,
  },
  placeholder: {
    backgroundColor: Colors.border,
  },
});
