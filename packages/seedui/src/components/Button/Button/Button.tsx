import {
  ForwardedRef,
  forwardRef,
  MouseEvent,
  ReactNode,
  useContext,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useLayoutEffect,
} from 'react';
import styled, { useTheme } from 'styled-components';

import { SeedContextType, Theme } from '../../../types';
import {
  ButtonBaseProps,
  ButtonCommon,
  ButtonSizes,
  defaultProps,
  stylesMapBuilder,
  customStylesBuilder,
  isPresetColor,
} from '../_common';
import { InternalProps, StyledProps } from '../../../types/internal';
import { getDefaultProps } from '../../../utils/props';
import { SeedContext } from '../../ThemeProvider/context';
import { Loader } from '../../_internal/Loader/Loader';

/** Props for the Button component — extends ButtonBaseProps with children content. */
export interface ButtonProps extends ButtonBaseProps {
  /** Button label or content. */
  children?: ReactNode;
  /** Spinner color while `isLoading`. Defaults to the button's text color. */
  loaderColor?: string;
}

const getButtonStyles = (
  theme: Theme,
): Record<
  ButtonSizes,
  { fontSize: string | number; lineHeight: string | number; borderRadius: number; padding: string }
> => ({
  sm: {
    fontSize: theme.typography.small.fontSize,
    lineHeight: theme.typography.small.lineHeight,
    borderRadius: theme.borderRadius(3),
    padding: `${theme.spacing(0.375)}px ${theme.spacing(0.875)}px`,
  },
  md: {
    fontSize: theme.typography.p.fontSize,
    lineHeight: theme.typography.p.lineHeight,
    borderRadius: theme.borderRadius(4),
    padding: `${theme.spacing(0.75)}px ${theme.spacing(1.25)}px`,
  },
  lg: {
    fontSize: theme.typography.p.fontSize,
    lineHeight: theme.typography.p.lineHeight,
    borderRadius: theme.borderRadius(5),
    padding: `${theme.spacing(1.25)}px ${theme.spacing(1.75)}px`,
  },
});

export const ButtonBase = styled(ButtonCommon)((props: StyledProps<Required<ButtonProps>>) => {
  const size = props.size;
  const { fontSize, lineHeight, borderRadius, padding } = getButtonStyles(props.theme)[size];

  return {
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: props.theme.typography.p.fontFamily,
    fontSize,
    borderRadius,
    padding,
    lineHeight,

    '&:hover': {
      cursor: 'pointer',
    },
  };
});

const componentsMap = stylesMapBuilder(ButtonBase);
const customComponents = customStylesBuilder(ButtonBase);

/** A clickable button for triggering actions. Available in filled and transparent variants across primary, neutral, and error colors, or any custom hex color. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (props: ButtonProps & InternalProps, forwardedRef: ForwardedRef<HTMLButtonElement>) => {
    const { customizations, colorService } = useContext<SeedContextType>(SeedContext);
    const { mode } = useTheme();
    const { onClick, variant, color, disabled, size, type, isLoading, loaderColor, className, children, ...restProps } =
      getDefaultProps<ButtonProps & InternalProps>({
        providedProps: props,
        globalDefaultProps: customizations?.components?.button?.defaultProps,
        defaultProps: defaultProps as ButtonProps,
      });

    const innerRef = useRef<HTMLButtonElement>(null);
    const [lockedSize, setLockedSize] = useState<{ width: number; height: number } | null>(null);
    const showLoader = isLoading && lockedSize !== null;

    useImperativeHandle(forwardedRef, () => innerRef.current as HTMLButtonElement);

    // Measure when loading starts, not on mount, so late font loads are taken into account.
    // offsetWidth/offsetHeight ignore the :active scale transform.
    useLayoutEffect(() => {
      if (!isLoading || !innerRef.current) {
        setLockedSize(null);
        return;
      }
      const { offsetWidth, offsetHeight } = innerRef.current;
      setLockedSize({ width: offsetWidth, height: offsetHeight });
    }, [isLoading]);

    const preventFocusOnClick = (event: MouseEvent<HTMLButtonElement>): void => {
      if (onClick && !isLoading) {
        onClick(event);
      }
      if (event.detail === 0) {
        // This means that the click was triggered by a keyboard event. We want to keep the focus in that case.
        return;
      }
      event.currentTarget.blur();
    };

    const isCustom = !isPresetColor(color);
    const colorScale = useMemo(
      () => (isCustom ? colorService.generateShades(color, mode === 'dark') : undefined),
      [isCustom, color, mode, colorService],
    );
    const ButtonComponent = isCustom ? customComponents[variant] : componentsMap[variant][color];

    return (
      <ButtonComponent
        {...restProps}
        onClick={preventFocusOnClick}
        color={color}
        disabled={disabled}
        size={size}
        type={type}
        className={className}
        $customizations={customizations.components?.button}
        {...(isCustom && { $colorScale: colorScale })}
        ref={innerRef}
        // lock dimensions when loading, merge with user-provided style
        style={{
          ...restProps?.style,
          ...(showLoader && lockedSize
            ? {
              width: `${lockedSize.width}px`,
              height: `${lockedSize.height}px`,
            }
            : undefined),
        }}
      >
        {showLoader ? (
          <Loader size={size} color={loaderColor} />
        ) : (
          children
        )}
      </ButtonComponent>
    );
  },
);

Button.displayName = 'Button';
