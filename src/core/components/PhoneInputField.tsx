import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  Pressable,
  ViewStyle,
} from 'react-native';
import { ChevronDownIcon, XMarkIcon } from 'react-native-heroicons/outline';
import { Colors, Typography, BorderRadius, Spacing, Shadow } from '@core/theme';
import { CountryFlag } from './CountryFlag';
import { AppInput } from './AppInput';
import { EmptyState } from './EmptyState';
import {
  COUNTRIES,
  Country,
  DEFAULT_COUNTRY_ISO,
  findCountryByIso,
} from '@core/data/countries';

interface PhoneInputFieldProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly label?: string;
  readonly placeholder?: string;
  readonly error?: string;
  readonly defaultCountryIso?: string;
  readonly containerStyle?: ViewStyle;
}

/* Conserve uniquement les chiffres : utilise pour la saisie du numero local */
function stripDigits(input: string): string {
  return input.replace(/\D/g, '');
}

/**
 * Decoupe une valeur complete (E.164 ou partielle) en pays + numero local
 * en cherchant le dialCode le plus long qui corresponde au prefixe.
 */
function splitPhoneValue(
  fullValue: string,
  fallbackIso: string,
): { country: Country; local: string } {
  if (fullValue.startsWith('+')) {
    const sorted = [...COUNTRIES].sort(
      (a, b) => b.dialCode.length - a.dialCode.length,
    );
    const match = sorted.find((country) => fullValue.startsWith(country.dialCode));
    if (match) {
      return { country: match, local: fullValue.slice(match.dialCode.length) };
    }
  }
  const fallback =
    findCountryByIso(fallbackIso) ?? findCountryByIso(DEFAULT_COUNTRY_ISO)!;
  return { country: fallback, local: stripDigits(fullValue) };
}

/**
 * Champ de saisie d'un numero de telephone international avec selecteur
 * de pays (drapeaux SVG + indicatifs). La valeur emise est au format E.164.
 */
export function PhoneInputField({
  value,
  onChange,
  label,
  placeholder,
  error,
  defaultCountryIso = DEFAULT_COUNTRY_ISO,
  containerStyle,
}: PhoneInputFieldProps): React.ReactElement {
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const { country, local } = useMemo(
    () => splitPhoneValue(value, defaultCountryIso),
    [value, defaultCountryIso],
  );

  const openPicker = useCallback(() => setIsPickerVisible(true), []);
  const closePicker = useCallback(() => {
    setSearchQuery('');
    setIsPickerVisible(false);
  }, []);

  const handleCountrySelect = useCallback(
    (selected: Country) => {
      onChange(`${selected.dialCode}${local}`);
      setSearchQuery('');
      setIsPickerVisible(false);
    },
    [local, onChange],
  );

  const handleLocalChange = useCallback(
    (next: string) => {
      onChange(`${country.dialCode}${stripDigits(next)}`);
    },
    [country, onChange],
  );

  const filteredCountries = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(trimmed) ||
        c.dialCode.includes(trimmed) ||
        c.iso.toLowerCase().includes(trimmed),
    );
  }, [searchQuery]);

  const keyExtractor = useCallback((item: Country) => item.iso, []);

  const renderCountry = useCallback(
    ({ item }: { item: Country }) => {
      const isSelected = item.iso === country.iso;
      return (
        <TouchableOpacity
          style={[styles.countryRow, isSelected && styles.countryRowSelected]}
          onPress={() => handleCountrySelect(item)}
          activeOpacity={0.7}
        >
          <CountryFlag iso={item.iso} />
          <Text style={styles.countryName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.countryDialCode}>{item.dialCode}</Text>
        </TouchableOpacity>
      );
    },
    [country.iso, handleCountrySelect],
  );

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}

      <View
        style={[
          styles.fieldWrapper,
          isFocused && styles.fieldWrapperFocused,
          error ? styles.fieldWrapperError : undefined,
        ]}
      >
        <TouchableOpacity
          style={styles.countryButton}
          onPress={openPicker}
          activeOpacity={0.7}
        >
          <CountryFlag iso={country.iso} />
          <Text style={styles.dialCodeText}>{country.dialCode}</Text>
          <ChevronDownIcon size={14} color={Colors.textSecondary} />
        </TouchableOpacity>

        <View style={styles.divider} />

        <TextInput
          style={styles.input}
          placeholder={placeholder ?? 'Numero de telephone'}
          placeholderTextColor={Colors.textTertiary}
          value={local}
          onChangeText={handleLocalChange}
          keyboardType="phone-pad"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <Modal
        visible={isPickerVisible}
        transparent
        animationType="fade"
        onRequestClose={closePicker}
      >
        <Pressable style={styles.backdrop} onPress={closePicker}>
          <Pressable
            style={styles.modalCard}
            onPress={(event) => event.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choisir un pays</Text>
              <TouchableOpacity
                onPress={closePicker}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <XMarkIcon size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <AppInput
              placeholder="Rechercher un pays..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
              containerStyle={styles.searchInput}
            />

            <FlatList
              data={filteredCountries}
              keyExtractor={keyExtractor}
              renderItem={renderCountry}
              showsVerticalScrollIndicator={false}
              style={styles.countryList}
              ListEmptyComponent={
                <EmptyState
                  title="Aucun pays"
                  message="Aucun pays ne correspond a la recherche."
                />
              }
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  label: {
    ...Typography.label,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  fieldWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    minHeight: 48,
  },
  fieldWrapperFocused: {
    borderColor: Colors.primary,
    borderWidth: 1.5,
  },
  fieldWrapperError: {
    borderColor: Colors.error,
  },
  countryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  dialCodeText: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.border,
  },
  input: {
    ...Typography.body,
    flex: 1,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    color: Colors.textPrimary,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.error,
    marginTop: Spacing.xs,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  modalCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    maxHeight: '80%',
    ...Shadow.card,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  searchInput: {
    marginBottom: Spacing.sm,
  },
  countryList: {
    flexGrow: 0,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  countryRowSelected: {
    backgroundColor: Colors.background,
  },
  countryName: {
    ...Typography.body,
    color: Colors.textPrimary,
    flex: 1,
  },
  countryDialCode: {
    ...Typography.bodyMedium,
    color: Colors.textSecondary,
  },
});
