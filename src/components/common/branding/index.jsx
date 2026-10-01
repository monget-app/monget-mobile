import React from 'react';
import { View } from 'react-native';
import { MonGetLogoIcon } from './MonGetLogoIcon';
import { MonGetLogoText } from './MonGetLogoText';
import { MonGetLogoFull } from './MonGetLogoFull';

export { MonGetLogoIcon, MonGetLogoText, MonGetLogoFull };

export const MonGetLogo = ({
  variant = 'full',
  size = 38,
  width,
  height,
  ...props
}) => {
  switch (variant) {
    case 'icon':
      return <MonGetLogoIcon size={size} width={width} height={height} {...props} />;
    case 'text':
      return <MonGetLogoText width={width ?? 100} height={height} {...props} />;
    case 'modular':
      return (
        <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: 8 }}>
          <MonGetLogoIcon size={size} />
          <MonGetLogoText width={width ?? 95} height={height} />
        </View>
      );
    case 'full':
    default:
      return <MonGetLogoFull width={width ?? 138} height={height} {...props} />;
  }
};

