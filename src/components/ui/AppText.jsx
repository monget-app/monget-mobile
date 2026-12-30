import React from 'react';
import { Text as RNText } from 'react-native';

export const AppText = ({
  variant = 'bodyRegular',
  className = '',
  style,
  children,
  ...props
}) => {
  const variantClassMap = {
    // 1. Display Currency (IBM PLEX SANS • Bold • 36px)
    displayCurrency: 'font-numeric-bold text-4xl text-slate-900 tracking-tight font-bold tabular-nums',
    // 2. PIN Digits (IBM PLEX SANS • Semibold • 24px)
    pinDigits: 'font-numeric-semibold text-2xl text-slate-900 tracking-widest font-semibold tabular-nums',
    // 3. Section Title (OUTFIT • Bold • 18px)
    sectionTitle: 'font-outfit-bold text-lg text-slate-900 font-bold',
    // 4. Body Regular (OUTFIT • Medium • 16px)
    bodyRegular: 'font-outfit-medium text-base text-slate-900',
    // 5. Roasting Note (OUTFIT • Normal • 12px)
    roastingNote: 'font-outfit text-xs text-slate-500 leading-relaxed',
    // Additional Supporting Scales
    caption: 'font-outfit-medium text-xs text-slate-600',
    labelSmall: 'font-outfit-semibold text-[11px] text-slate-400 uppercase tracking-wider',
  };

  const selectedClass = variantClassMap[variant] || variantClassMap.bodyRegular;

  return (
    <RNText
      className={`${selectedClass} ${className}`}
      style={style}
      {...props}
    >
      {children}
    </RNText>
  );
};
