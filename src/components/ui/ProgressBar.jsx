import React from 'react';
import { View } from 'react-native';

export const ProgressBar = ({
  progress = 0,
  colorClass = 'bg-emerald-600',
  bgClass = 'bg-slate-100',
  className = '',
  style,
}) => {
  const normalizedProgress = Math.min(
    100,
    Math.max(0, progress <= 1 ? progress * 100 : progress)
  );

  return (
    <View
      className={`w-full h-2 rounded-full overflow-hidden ${bgClass} ${className}`}
      style={style}
    >
      <View
        className={`h-full rounded-full ${colorClass}`}
        style={{ width: `${normalizedProgress}%` }}
      />
    </View>
  );
};
