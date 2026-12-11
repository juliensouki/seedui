import { CSSObject } from 'styled-components';

import { SemanticColorShades, Theme } from '../../../../types';
import { colorServiceFactory } from '../../../../services/color-service/color-service';
import { isPresetColor } from '../buttonUtils';
import { ButtonColors, ButtonVariants } from '../types';
import { getNeutralFilledButtonStyles } from './get-neutral-filled-styles';
import { getNeutralTransparentButtonStyles } from './get-neutral-transparent-styles';
import { getFilledButtonStyles } from './get-filled-styles';
import { getTransparentButtonStyles } from './get-transparent-styles';

const colorService = colorServiceFactory();
const shadesCache = new Map<string, SemanticColorShades | null>();

const getShades = (color: string, isDark: boolean): SemanticColorShades | null => {
  const key = `${color}|${isDark}`;
  if (!shadesCache.has(key)) {
    shadesCache.set(key, colorService.generateShades(color, isDark));
  }
  return shadesCache.get(key) ?? null;
};

export const getButtonColorStyles = (theme: Theme, variant: ButtonVariants, color: ButtonColors): CSSObject => {
  if (!isPresetColor(color)) {
    const scale = getShades(color, theme.mode === 'dark');
    if (!scale) return {};
    return variant === 'filled' ? getFilledButtonStyles(theme, scale) : getTransparentButtonStyles(theme, scale);
  }

  if (color === 'neutral') {
    return variant === 'filled' ? getNeutralFilledButtonStyles(theme) : getNeutralTransparentButtonStyles(theme);
  }

  const scale = theme.colors[color];
  return variant === 'filled'
    ? getFilledButtonStyles(theme, scale, theme.colors.neutral.white)
    : getTransparentButtonStyles(theme, scale);
};
