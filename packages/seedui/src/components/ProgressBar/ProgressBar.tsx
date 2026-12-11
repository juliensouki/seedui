import { ForwardedRef, forwardRef, HTMLAttributes, useContext } from 'react';
import styled from 'styled-components';

import { SeedContextType, SemanticColors } from '../../types';
import { InternalProps, StyledComponentsPrefix } from '../../types/internal';
import { joinClasses } from '../../utils/classes';
import { getCustomStyles, shouldForwardProp } from '../../utils/custom-styles';
import { getDefaultProps } from '../../utils/props';
import { SeedContext } from '../ThemeProvider/context';

export type ProgressBarColor = keyof Pick<
  SemanticColors,
  'primary' | 'neutral' | 'success' | 'info' | 'warning' | 'error'
>;

/** A horizontal bar that visualizes progress or completion percentage. */
export interface ProgressBarProps {
  /** Progress percentage from 0 to 100. */
  value?: number;
  /** Bar height — number (px) or string. Defaults to 8px. */
  height?: string | number;
  /** Fill color from the theme's semantic palette. */
  color?: ProgressBarColor;
  /** Disables the smooth fill transition. */
  disableAnimation?: boolean;
  /** Access underlying DOM elements (root track, fill bar). */
  elementProps?: {
    root?: HTMLAttributes<HTMLDivElement>;
    fill?: HTMLAttributes<HTMLDivElement>;
  };
}

const defaultProps: ProgressBarProps = {
  value: 0,
  height: 8,
  color: 'primary',
  disableAnimation: false,
  elementProps: {
    root: {},
    fill: {},
  },
};

const clampValue = (value: number): number => Math.min(100, Math.max(0, value));

const ProgressBarFill = styled.div<
  StyledComponentsPrefix<Required<Pick<ProgressBarProps, 'value' | 'color' | 'disableAnimation'>>>
>(({ theme, $value, $color, $disableAnimation }) => {
  const fillColor = theme.colors[$color].default;

  return {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    height: '100%',
    width: `${clampValue($value)}%`,
    borderRadius: 'inherit',
    backgroundColor: fillColor,
    transition: 'width 0.3s ease',
    ...(!$disableAnimation && {
      background: `linear-gradient(100deg, rgba(220,220,220,0) 40%, rgba(220,220,220,0.5) 50%, rgba(220,220,220,0) 60%) ${fillColor}`,
      backgroundSize: '200% 100%',
      backgroundPositionX: '180%',
      animation: '2s progressbar-shimmer ease-in-out infinite',
      '@keyframes progressbar-shimmer': {
        to: { backgroundPositionX: '-20%' },
      },
    }),
  };
});

type ProgressBarBaseProps = ProgressBarProps & InternalProps & Pick<HTMLAttributes<HTMLDivElement>, 'style'>;

const ProgressBarBase = forwardRef<HTMLDivElement, ProgressBarBaseProps>(
  (props, forwardedRef: ForwardedRef<HTMLDivElement>) => {
    const { customizations } = useContext<SeedContextType>(SeedContext);
    const {
      value,
      color,
      disableAnimation,
      className,
      style,
      elementProps: {
        root: rootHTMLAttributes,
        fill: fillHTMLAttributes,
      } = {},
    } = getDefaultProps<ProgressBarBaseProps>({
      providedProps: props,
      globalDefaultProps: customizations?.components?.progressBar?.defaultProps,
      defaultProps,
    });

    const clampedValue = clampValue(value);

    return (
      <div
        {...rootHTMLAttributes}
        className={joinClasses('progress-bar-track', className, rootHTMLAttributes?.className)}
        style={{ ...rootHTMLAttributes?.style, ...style }}
        ref={forwardedRef}
        role="progressbar"
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <ProgressBarFill
          $value={clampedValue}
          $color={color}
          $disableAnimation={disableAnimation}
          className={joinClasses('progress-bar-fill', fillHTMLAttributes?.className)}
          {...fillHTMLAttributes}
        />
      </div>
    );
  },
);

ProgressBarBase.displayName = 'ProgressBarBase';

/** A horizontal bar that visualizes progress or completion as a filled percentage. */
export const ProgressBar = styled(ProgressBarBase).withConfig({
  shouldForwardProp: shouldForwardProp(['value', 'height', 'color', 'disableAnimation', 'elementProps']),
})(({ theme, ...props }) => {
  const resolvedProps = getDefaultProps<ProgressBarProps>({
    providedProps: props,
    globalDefaultProps: theme.components?.progressBar?.defaultProps,
    defaultProps,
  });
  const { height } = resolvedProps;
  const isLight = theme.mode === 'light';
  const resolvedHeight = typeof height === 'number' ? `${height}px` : height;

  return {
    position: 'relative' as const,
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    height: resolvedHeight,
    borderRadius: theme.borderRadius('full'),
    backgroundColor: isLight ? theme.colors.neutral[200] : theme.colors.neutral[300],
    overflow: 'hidden',
    boxSizing: 'border-box',
    ...getCustomStyles(theme.components?.progressBar, resolvedProps, theme),
  };
});

ProgressBar.displayName = 'ProgressBar';
