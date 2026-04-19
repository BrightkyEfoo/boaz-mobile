import React from 'react';
import { ViewStyle } from 'react-native';
import { Controller, Control, FieldValues, Path, PathValue } from 'react-hook-form';
import { SelectField, SelectOption } from './SelectField';

interface ControlledSelectFieldProps<T extends FieldValues, V extends string> {
  readonly name: Path<T>;
  readonly control: Control<T>;
  readonly options: ReadonlyArray<SelectOption<V>>;
  readonly label?: string;
  readonly placeholder?: string;
  readonly modalTitle?: string;
  readonly disabled?: boolean;
  readonly containerStyle?: ViewStyle;
}

/**
 * Wrapper de SelectField integre a React Hook Form.
 * Gere automatiquement la liaison valeur/erreur via Controller.
 */
export function ControlledSelectField<T extends FieldValues, V extends string>({
  name,
  control,
  options,
  label,
  placeholder,
  modalTitle,
  disabled,
  containerStyle,
}: ControlledSelectFieldProps<T, V>): React.ReactElement {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <SelectField<V>
          label={label}
          value={(value ?? null) as V | null}
          options={options}
          onChange={(next) => onChange(next as PathValue<T, Path<T>>)}
          placeholder={placeholder}
          modalTitle={modalTitle}
          error={error?.message}
          disabled={disabled}
          containerStyle={containerStyle}
        />
      )}
    />
  );
}
