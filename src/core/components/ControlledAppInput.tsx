import React from 'react';
import { TextInputProps, ViewStyle } from 'react-native';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import { AppInput } from './AppInput';

interface ControlledAppInputProps<T extends FieldValues>
  extends Omit<TextInputProps, 'value' | 'onChangeText' | 'style'> {
  readonly name: Path<T>;
  readonly control: Control<T>;
  readonly label?: string;
  readonly containerStyle?: ViewStyle;
  readonly rightIcon?: React.ReactNode;
}

/**
 * Wrapper de AppInput integre avec React Hook Form.
 * Gere automatiquement la liaison valeur/erreur via Controller.
 */
export function ControlledAppInput<T extends FieldValues>({
  name,
  control,
  label,
  containerStyle,
  rightIcon,
  ...textInputProps
}: ControlledAppInputProps<T>): React.ReactElement {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
        <AppInput
          label={label}
          value={value}
          onChangeText={onChange}
          onBlur={onBlur}
          error={error?.message}
          containerStyle={containerStyle}
          rightIcon={rightIcon}
          {...textInputProps}
        />
      )}
    />
  );
}
