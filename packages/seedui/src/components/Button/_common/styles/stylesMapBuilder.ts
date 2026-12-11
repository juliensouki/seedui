import styled, { IStyledComponent } from 'styled-components';

import { SemanticColorShades } from '../../../../types';
import { applyCustomStyles } from '../../../../utils/custom-styles';
import { getNeutralFilledButtonStyles } from './get-neutral-filled-styles';
import { getNeutralTransparentButtonStyles } from './get-neutral-transparent-styles';
import { getFilledButtonStyles } from './get-filled-styles';
import { getTransparentButtonStyles } from './get-transparent-styles';

type CustomColorProps = { $colorScale?: SemanticColorShades | null };

export const stylesMapBuilder = <P extends object>(base: IStyledComponent<'web', P>) => ({
  filled: {
    primary: applyCustomStyles(
      styled(base)((props) => getFilledButtonStyles(props.theme, props.theme.colors.primary, props.theme.colors.neutral.white)),
    ),
    neutral: applyCustomStyles(
      styled(base)((props) => getNeutralFilledButtonStyles(props.theme)),
    ),
    error: applyCustomStyles(
      styled(base)((props) => getFilledButtonStyles(props.theme, props.theme.colors.error, props.theme.colors.neutral.white)),
    ),
  },
  transparent: {
    primary: applyCustomStyles(
      styled(base)((props) => getTransparentButtonStyles(props.theme, props.theme.colors.primary)),
    ),
    neutral: applyCustomStyles(
      styled(base)((props) => getNeutralTransparentButtonStyles(props.theme)),
    ),
    error: applyCustomStyles(
      styled(base)((props) => getTransparentButtonStyles(props.theme, props.theme.colors.error)),
    ),
  },
});

export const customStylesBuilder = <P extends object>(base: IStyledComponent<'web', P>) => ({
  filled: applyCustomStyles(
    styled(base)<CustomColorProps>((props) => {
      if (!props.$colorScale) return {};
      return getFilledButtonStyles(props.theme, props.$colorScale);
    }),
  ),
  transparent: applyCustomStyles(
    styled(base)<CustomColorProps>((props) => {
      if (!props.$colorScale) return {};
      return getTransparentButtonStyles(props.theme, props.$colorScale);
    }),
  ),
});
