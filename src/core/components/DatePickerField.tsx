import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Platform,
  Pressable,
  ViewStyle,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerAndroid,
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { CalendarIcon, XMarkIcon } from 'react-native-heroicons/outline';
import { Colors, Typography, BorderRadius, Spacing, Shadow } from '@core/theme';

interface DatePickerFieldProps {
  readonly label?: string;
  readonly value: Date | null;
  readonly onChange: (value: Date | null) => void;
  readonly placeholder?: string;
  readonly error?: string;
  readonly disabled?: boolean;
  readonly clearable?: boolean;
  readonly minimumDate?: Date;
  readonly maximumDate?: Date;
  readonly containerStyle?: ViewStyle;
}

/* Format court en francais : "jeudi 19 avril 2026" */
function formatDateFr(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Champ de selection de date cross-platform.
 * Android : dialog natif via DateTimePickerAndroid.
 * iOS : picker inline dans un modal avec validation explicite.
 */
export function DatePickerField({
  label,
  value,
  onChange,
  placeholder = 'Selectionner une date',
  error,
  disabled = false,
  clearable = true,
  minimumDate,
  maximumDate,
  containerStyle,
}: DatePickerFieldProps): React.ReactElement {
  const [isIosModalVisible, setIsIosModalVisible] = useState(false);
  const [iosDraftDate, setIosDraftDate] = useState<Date>(value ?? new Date());

  /* Ouverture du picker Android (API imperative) */
  const openAndroidPicker = useCallback(() => {
    DateTimePickerAndroid.open({
      value: value ?? new Date(),
      mode: 'date',
      is24Hour: true,
      minimumDate,
      maximumDate,
      onChange: (event: DateTimePickerEvent, selected?: Date) => {
        if (event.type === 'set' && selected) {
          onChange(selected);
        }
      },
    });
  }, [value, onChange, minimumDate, maximumDate]);

  /* Ouverture du modal iOS */
  const openIosPicker = useCallback(() => {
    setIosDraftDate(value ?? new Date());
    setIsIosModalVisible(true);
  }, [value]);

  const openPicker = useCallback(() => {
    if (disabled) return;
    if (Platform.OS === 'android') {
      openAndroidPicker();
    } else {
      openIosPicker();
    }
  }, [disabled, openAndroidPicker, openIosPicker]);

  const closeIosModal = useCallback(() => setIsIosModalVisible(false), []);

  const confirmIosDate = useCallback(() => {
    onChange(iosDraftDate);
    setIsIosModalVisible(false);
  }, [iosDraftDate, onChange]);

  const clearDate = useCallback(() => onChange(null), [onChange]);

  const displayText = value ? formatDateFr(value) : placeholder;

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}

      <View style={styles.row}>
        <TouchableOpacity
          style={[
            styles.fieldWrapper,
            error ? styles.fieldWrapperError : undefined,
            disabled && styles.fieldWrapperDisabled,
          ]}
          onPress={openPicker}
          activeOpacity={0.7}
          disabled={disabled}
        >
          <Text
            style={[
              styles.fieldText,
              !value && styles.fieldPlaceholder,
              disabled && styles.fieldTextDisabled,
            ]}
            numberOfLines={1}
          >
            {displayText}
          </Text>
          <CalendarIcon
            size={20}
            color={disabled ? Colors.textTertiary : Colors.textSecondary}
          />
        </TouchableOpacity>

        {clearable && value && !disabled && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={clearDate}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <XMarkIcon size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}

      {Platform.OS === 'ios' && (
        <Modal
          visible={isIosModalVisible}
          transparent
          animationType="fade"
          onRequestClose={closeIosModal}
        >
          <Pressable style={styles.backdrop} onPress={closeIosModal}>
            <Pressable
              style={styles.modalCard}
              onPress={(event) => event.stopPropagation()}
            >
              <DateTimePicker
                value={iosDraftDate}
                mode="date"
                display="inline"
                locale="fr-FR"
                minimumDate={minimumDate}
                maximumDate={maximumDate}
                onChange={(_event, selected) => {
                  if (selected) setIosDraftDate(selected);
                }}
              />
              <View style={styles.modalActions}>
                <TouchableOpacity onPress={closeIosModal} style={styles.modalActionButton}>
                  <Text style={styles.modalActionSecondary}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={confirmIosDate} style={styles.modalActionButton}>
                  <Text style={styles.modalActionPrimary}>Valider</Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      )}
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  fieldWrapper: {
    flex: 1,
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
  clearButton: {
    padding: Spacing.xs,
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
    ...Shadow.card,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  modalActionButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  modalActionSecondary: {
    ...Typography.button,
    color: Colors.textSecondary,
  },
  modalActionPrimary: {
    ...Typography.button,
    color: Colors.primary,
  },
});
