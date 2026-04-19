import { Colors, Spacing } from '@core/theme';
import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function SplashPage(): React.ReactElement {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.logoContainer}>
        <Image source={require('assets/logo.png')} />
      </View>
      <ActivityIndicator
        size="large"
        color={Colors.primary}
        style={styles.loader}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoBoaz: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 42,
    color: Colors.primary,
  },
  logoSub: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 18,
    color: Colors.secondary,
    marginTop: -8,
  },
  loader: {
    marginTop: Spacing.xxl,
  },
});
