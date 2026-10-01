import React from 'react';
import { View, Text } from 'react-native';

export const Badge = ({
  label,
  variant = 'active',
  size = 'md',
  className = '',
  style,
}) => {
  const variantStyles = {
    active: {
      container: 'bg-emerald-50',
      text: 'text-emerald-600',
    },
    brand: {
      container: 'bg-emerald-50',
      text: 'text-emerald-600',
    },
    danger: {
      container: 'bg-rose-50',
      text: 'text-rose-500',
    },
    muted: {
      container: 'bg-slate-100',
      text: 'text-slate-600',
    },
  }[variant] || {
    container: 'bg-emerald-50',
    text: 'text-emerald-600',
  };

  const sizeStyles = {
    sm: {
      container: 'py-0.5 px-2.5',
      text: 'text-[11px]',
    },
    md: {
      container: 'py-1 px-3',
      text: 'text-[12px]',
    },
  }[size] || {
    container: 'py-1 px-3',
    text: 'text-[12px]',
  };

  return (
    <View
      className={`rounded-full self-start items-center justify-center ${variantStyles.container} ${sizeStyles.container} ${className}`}
      style={style}
    >
      <Text
        className={`font-outfit-semibold font-semibold ${variantStyles.text} ${sizeStyles.text}`}
      >
        {label}
      </Text>
    </View>
  );
};
