import { forwardRef, MouseEvent, ReactNode, useContext, useImperativeHandle, useRef } from 'react';
import styled from 'styled-components';

import { ButtonBaseProps, ButtonSizes, defaultProps, getButtonColorStyles, getButtonCommonStyles } from '../_common';
import { getCustomStyles, shouldForwardProp } from '../../../utils/custom-styles';
import { getDefaultProps } from '../../../utils/props';
import { SeedContextType } from '../../../types';

import { SeedContext } from '../../ThemeProvider/context';

/** Props for the IconButton component — a circular button designed to hold a single icon. */
export interface IconButtonProps extends ButtonBaseProps {
  /** Icon size in pixels. Overrides the default icon size for the button's `size`. */
  iconSize?: number;
  /** Icon element to display inside the button. */
  children?: ReactNode;
}

const mapSizeToAttributes: Record<ButtonSizes, { iconSize: number }> = {
  sm: { iconSize: 16 },
  md: { iconSize: 18 },
  lg: { iconSize: 24 },
};

const IconButtonBase = forwardRef<HTMLButtonElement, IconButtonProps>((props, forwardedRef) => {
  const { customizations } = useContext<SeedContextType>(SeedContext);
  const {
    onClick,
    variant: _variant,
    color,
    disabled,
    size: _size,
    iconSize: _iconSize,
    children,
    ...htmlAttributes
  } = getDefaultProps<IconButtonProps>({
    providedProps: props,
    globalDefaultProps: customizations?.components?.iconButton?.defaultProps,
    defaultProps: defaultProps as IconButtonProps,
  });

  const buttonRef = useRef<HTMLButtonElement>(null);

  useImperativeHandle(forwardedRef, () => buttonRef.current as HTMLButtonElement);

  const preventFocusOnClick = (event: MouseEvent<HTMLButtonElement>): void => {
    if (onClick) {
      onClick(event);
    }

    if (event.detail === 0) {
      // This means that the click was triggered by a keyboard event. We want to keep the focus in that case.
      return;
    }
    event.currentTarget.blur();
  };

  return (
    <button {...htmlAttributes} onClick={preventFocusOnClick} color={color} disabled={disabled} ref={buttonRef}>
      {children}
    </button>
  );
});

IconButtonBase.displayName = 'IconButtonBase';

/** A circular button designed for icon-only actions like edit, delete, or settings. */
export const IconButton = styled(IconButtonBase).withConfig({
  shouldForwardProp: shouldForwardProp(['variant', 'color', 'size', 'iconSize', 'isLoading']),
})(({ theme, ...props }) => {
  const resolvedProps = getDefaultProps<IconButtonProps>({
    providedProps: props,
    globalDefaultProps: theme.components?.iconButton?.defaultProps,
    defaultProps: defaultProps as IconButtonProps,
  });
  const { variant, color, size } = resolvedProps;
  const iconSize = resolvedProps.iconSize ?? mapSizeToAttributes[size].iconSize;
  const isLight = theme.mode === 'light';

  return [
    getButtonCommonStyles(theme),
    {
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      borderRadius: '100%',
      padding: size === 'sm' ? theme.spacing(0.75) : size === 'md' ? theme.spacing(1) : theme.spacing(1.25),

      '& svg': {
        color: isLight ? theme.colors.neutral.white : theme.colors.neutral[100],
        width: iconSize,
        height: iconSize,
      },
    },
    getButtonColorStyles(theme, variant, color),
    getCustomStyles(theme.components?.iconButton, resolvedProps, theme),
  ];
});

IconButton.displayName = 'IconButton';
