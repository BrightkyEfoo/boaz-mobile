import React from 'react';
import { ViewStyle } from 'react-native';
import { Controller, Control, FieldValues, Path, PathValue } from 'react-hook-form';
import { PhoneInputField } from './PhoneInputField';

interface ControlledPhoneInputFieldProps<T extends FieldValues> {
  readonly name: Path<T>;
  readonly control: Control<T>;
  readonly label?: string;
  readonly placeholder?: string;
  readonly defaultCountryIso?: string;
  readonly containerStyle?: ViewStyle;
}

/**
 * Wrapper React Hook Form de `PhoneInputField`.
 * La valeur stockee est au format E.164 (ex: +237612345678).
 */
export function ControlledPhoneInputField<T extends FieldValues>({
  name,
  control,
  label,
  placeholder,
  defaultCountryIso,
  containerStyle,
}: ControlledPhoneInputFieldProps<T>): React.ReactElement {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <PhoneInputField
          label={label}
          placeholder={placeholder}
          defaultCountryIso={defaultCountryIso}
          value={(value as string | undefined) ?? ''}
          onChange={(next) => onChange(next as PathValue<T, Path<T>>)}
          error={error?.message}
          containerStyle={containerStyle}
        />
      )}
    />
  );
}
