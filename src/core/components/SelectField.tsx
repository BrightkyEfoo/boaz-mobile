import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  ViewStyle,
  Pressable,
} from 'react-native';
import { ChevronDownIcon, CheckIcon } from 'react-native-heroicons/outline';
import { Colors, Typography, BorderRadius, Spacing, Shadow } from '@core/theme';

export interface SelectOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

interface SelectFieldProps<T extends string> {
  readonly label?: string;
  readonly value: T | null;
  readonly options: ReadonlyArray<SelectOption<T>>;
  readonly onChange: (value: T) => void;
  readonly placeholder?: string;
  readonly error?: string;
  readonly disabled?: boolean;
  readonly modalTitle?: string;
  readonly containerStyle?: ViewStyle;
}

/**
 * Champ de selection generique avec modal.
 * Affiche un bouton stylise comme un input, ouvre une liste scrollable au tap.
 */
export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  placeholder = 'Selectionner...',
  error,
  disabled = false,
  modalTitle,
  containerStyle,
}: SelectFieldProps<T>): React.ReactElement {
  const [isModalVisible, setIsModalVisible] = useState(false);

  const selectedLabel = useMemo(
    () => options.find((option) => option.value === value)?.label ?? null,
    [options, value],
  );

  const openModal = useCallback(() => {
    if (!disabled) setIsModalVisible(true);
  }, [disabled]);

  const closeModal = useCallback(() => setIsModalVisible(false), []);

  const handleSelect = useCallback(
    (nextValue: T) => {
      onChange(nextValue);
      setIsModalVisible(false);
    },
    [onChange],
  );

  const keyExtractor = useCallback(
    (item: SelectOption<T>) => item.value,
    [],
  );

  const renderOption = useCallback(
    ({ item }: { item: SelectOption<T> }) => {
      const isSelected = item.value === value;
      return (
        <TouchableOpacity
          style={[styles.option, isSelected && styles.optionSelected]}
          onPress={() => handleSelect(item.value)}
          activeOpacity={0.7}
        >
          <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
            {item.label}
          </Text>
          {isSelected && <CheckIcon size={20} color={Colors.primary} />}
        </TouchableOpacity>
      );
    },
    [handleSelect, value],
  );

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TouchableOpacity
        style={[
          styles.fieldWrapper,
          error ? styles.fieldWrapperError : undefined,
          disabled && styles.fieldWrapperDisabled,
        ]}
        onPress={openModal}
        activeOpacity={0.7}
        disabled={disabled}
      >
        <Text
          style={[
            styles.fieldText,
            !selectedLabel && styles.fieldPlaceholder,
            disabled && styles.fieldTextDisabled,
          ]}
          numberOfLines={1}
        >
          {selectedLabel ?? placeholder}
        </Text>
        <ChevronDownIcon
          size={18}
          color={disabled ? Colors.textTertiary : Colors.textSecondary}
        />
      </TouchableOpacity>
      {error && <Text style={styles.errorText}>{error}</Text>}

      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <Pressable style={styles.backdrop} onPress={closeModal}>
          <Pressable style={styles.modalCard} onPress={(event) => event.stopPropagation()}>
            {modalTitle && <Text style={styles.modalTitle}>{modalTitle}</Text>}
            <FlatList
              data={options}
              keyExtractor={keyExtractor}
              renderItem={renderOption}
              showsVerticalScrollIndicator={false}
              style={styles.optionList}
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
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    minHeight: 48,
  },
  fieldWrapperError: {
    borderColor: Colors.error,
  },
  fieldWrapperDisabled: {
    backgroundColor: Colors.disabled,
  },
  fieldText: {
    ...Typography.body,
    color: Colors.textPrimary,
    flex: 1,
    paddingRight: Spacing.sm,
  },
  fieldPlaceholder: {
    color: Colors.textTertiary,
  },
  fieldTextDisabled: {
    color: Colors.disabledText,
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
    paddingVertical: Spacing.sm,
    maxHeight: '70%',
    ...Shadow.card,
  },
  modalTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  optionList: {
    flexGrow: 0,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  optionSelected: {
    backgroundColor: Colors.background,
  },
  optionLabel: {
    ...Typography.body,
    color: Colors.textPrimary,
    flex: 1,
  },
  optionLabelSelected: {
    color: Colors.primary,
  },
});
