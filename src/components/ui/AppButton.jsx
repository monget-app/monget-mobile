import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';

export const AppButton = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  style,
  accessibilityLabel,
}) => {
  const variantStyles = {
    primary: {
      btn: 'bg-emerald-600 active:bg-emerald-700',
      text: 'text-white',
      spinner: '#FFFFFF',
    },
    danger: {
      btn: 'bg-rose-500 active:bg-rose-600',
      text: 'text-white',
      spinner: '#FFFFFF',
    },
    secondary: {
      btn: 'bg-slate-100 active:bg-slate-200',
      text: 'text-slate-900',
      spinner: '#0F172A',
    },
    outline: {
      btn: 'bg-transparent border border-slate-200 active:bg-slate-50',
      text: 'text-slate-900',
      spinner: '#0F172A',
    },
  }[variant] || {
    btn: 'bg-emerald-600 active:bg-emerald-700',
    text: 'text-white',
    spinner: '#FFFFFF',
  };

  const sizeStyles = {
    sm: {
      btn: 'py-1.5 px-3 rounded-lg',
      text: 'text-xs',
    },
    md: {
      btn: 'py-2.5 px-4 rounded-xl',
      text: 'text-sm',
    },
    lg: {
      btn: 'py-3.5 px-6 rounded-2xl',
      text: 'text-base',
    },
  }[size] || {
    btn: 'py-2.5 px-4 rounded-xl',
    text: 'text-sm',
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      className={`items-center justify-center flex-row ${variantStyles.btn} ${sizeStyles.btn} ${
        disabled ? 'opacity-50' : ''
      } ${className}`}
      style={style}
    >
      {loading ? (
        <ActivityIndicator color={variantStyles.spinner} size="small" />
      ) : (
        <Text
          className={`font-outfit-semibold font-semibold ${variantStyles.text} ${sizeStyles.text}`}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
};
