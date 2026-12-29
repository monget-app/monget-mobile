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
    default: 'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm',
    alert: 'bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-800 shadow-sm',
    outlined: 'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800',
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
