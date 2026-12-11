import { ForwardedRef, forwardRef, HTMLAttributes, ReactNode, useContext } from 'react';
import styled from 'styled-components';

import { InternalProps } from '../../types/internal';
import { joinClasses } from '../../utils/classes';
import { getCustomStyles, shouldForwardProp } from '../../utils/custom-styles';
import { getDefaultProps } from '../../utils/props';
import { SeedContextType } from '../../types';
import { SeedContext } from '../ThemeProvider/context';

export type CardVariants = 'default' | 'outlined';

/** A container that visually separates content with an elevated or outlined appearance. */
export interface CardProps {
  /** Access the root DOM element for custom attributes or event handlers. */
  elementProps?: {
    rootDiv?: HTMLAttributes<HTMLDivElement>;
  };
  /** Content to render inside the card. */
  children?: ReactNode;
  /** Visual style: 'default' (elevated with shadow) or 'outlined' (bordered, flat). */
  variant?: CardVariants;
  /** Inner padding — a number (px) or any valid CSS padding string. Defaults to 16px. */
  padding?: number | string;
}

const defaultProps: CardProps = {
  variant: 'default',
  padding: 16,
  elementProps: {
    rootDiv: {},
  },
};

const resolvePadding = (padding: number | string): string =>
  typeof padding === 'number' ? `${padding}px` : padding;

type CardBaseProps = CardProps & InternalProps & Pick<HTMLAttributes<HTMLDivElement>, 'style'>;

const CardBase = forwardRef<HTMLDivElement, CardBaseProps>(
  (props, forwardedRef: ForwardedRef<HTMLDivElement>) => {
    const { customizations } = useContext<SeedContextType>(SeedContext);
    const {
      className,
      style,
      elementProps: { rootDiv: rootDivHTMLAttributes } = {},
      children,
    } = getDefaultProps<CardBaseProps>({
      providedProps: props,
      globalDefaultProps: customizations?.components?.card?.defaultProps,
      defaultProps,
    });

    return (
      <div
        {...rootDivHTMLAttributes}
        className={joinClasses(className, rootDivHTMLAttributes?.className)}
        style={{ ...rootDivHTMLAttributes?.style, ...style }}
        ref={forwardedRef}
      >
        {children}
      </div>
    );
  },
);

CardBase.displayName = 'CardBase';

/** A container that visually groups content with either a subtle elevation or a border. */
export const Card = styled(CardBase).withConfig({
  shouldForwardProp: shouldForwardProp(['variant', 'padding', 'elementProps']),
})(({ theme, ...props }) => {
  const resolvedProps = getDefaultProps<CardProps>({
    providedProps: props,
    globalDefaultProps: theme.components?.card?.defaultProps,
    defaultProps,
  });
  const { variant, padding } = resolvedProps;
  const isLight = theme.mode === 'light';
  const isOutlined = variant === 'outlined';
  const borderColor = isLight ? theme.colors.neutral[200] : theme.colors.neutral[400];

  return {
    display: 'block',
    width: 'fit-content',
    padding: resolvePadding(padding),
    backgroundColor: isLight ? theme.colors.neutral.white : theme.colors.neutral[200],
    borderRadius: theme.borderRadius(3),
    boxShadow: isOutlined ? 'none' : theme.boxShadow[1],
    border: isOutlined ? `1px solid ${borderColor}` : 'none',
    ...getCustomStyles(theme.components?.card, resolvedProps, theme),
  };
});

Card.displayName = 'Card';
