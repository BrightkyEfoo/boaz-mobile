import React from 'react';
import { ViewStyle } from 'react-native';
import { Controller, Control, FieldValues, Path, PathValue } from 'react-hook-form';
import { DatePickerField } from './DatePickerField';

interface ControlledDatePickerFieldProps<T extends FieldValues> {
  readonly name: Path<T>;
  readonly control: Control<T>;
  readonly label?: string;
  readonly placeholder?: string;
  readonly disabled?: boolean;
  readonly clearable?: boolean;
  readonly minimumDate?: Date;
  readonly maximumDate?: Date;
  readonly containerStyle?: ViewStyle;
}

/**
 * Wrapper de DatePickerField integre a React Hook Form.
 * La valeur dans le form doit etre de type Date | null.
 */
export function ControlledDatePickerField<T extends FieldValues>({
  name,
  control,
  label,
  placeholder,
  disabled,
  clearable,
  minimumDate,
  maximumDate,
  containerStyle,
}: ControlledDatePickerFieldProps<T>): React.ReactElement {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <DatePickerField
          label={label}
          value={(value ?? null) as Date | null}
          onChange={(next) => onChange(next as PathValue<T, Path<T>>)}
          placeholder={placeholder}
          error={error?.message}
          disabled={disabled}
          clearable={clearable}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          containerStyle={containerStyle}
        />
      )}
    />
  );
}
