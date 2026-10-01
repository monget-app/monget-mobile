import React from 'react';
import { View } from 'react-native';

export const Card = ({
  variant = 'default',
  className = '',
  style,
  children,
  ...props
}) => {
  const variantClasses = {
    default: 'bg-white rounded-2xl border border-slate-200 shadow-sm',
    alert: 'bg-white rounded-2xl border border-rose-200 shadow-sm',
    outlined: 'bg-white rounded-2xl border border-slate-200',
  }[variant];

  return (
    <View
      className={`${variantClasses} p-4 ${className}`}
      style={style}
      {...props}
    >
      {children}
    </View>
  );
};
