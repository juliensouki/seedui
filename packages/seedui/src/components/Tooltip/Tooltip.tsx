import {
  CSSProperties,
  FocusEventHandler,
  ForwardedRef,
  forwardRef,
  HTMLAttributes,
  MouseEventHandler,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import styled, { useTheme } from 'styled-components';

import { Text, TextPropsAndAttributes } from '../Text';
import { SeedContextType, Theme } from '../../types';
import { InternalProps, StyledComponentsPrefix } from '../../types/internal';
import { joinClasses } from '../../utils/classes';
import { applyCustomStyles, shouldForwardProp } from '../../utils/custom-styles';
import { getDefaultProps } from '../../utils/props';
import { SeedContext } from '../ThemeProvider/context';

export type TooltipDirection = 'top' | 'right' | 'bottom' | 'left';

/** A small text popup that appears on hover to provide additional context. */
export interface TooltipProps {
  /** Tooltip message text. */
  text: string;
  /** Position relative to the trigger: 'top', 'right', 'bottom', or 'left'. */
  direction?: TooltipDirection;
  /** Inner padding — a number (px) or any valid CSS padding string. Defaults to '8px 12px'. */
  padding?: number | string;
  /** Access underlying DOM elements (root, trigger, tooltip). */
  elementProps?: {
    root?: HTMLAttributes<HTMLDivElement>;
    trigger?: HTMLAttributes<HTMLDivElement>;
    tooltip?: HTMLAttributes<HTMLSpanElement>;
  };
  /** Pass props to the internal Text component. */
  forwardProps?: {
    text?: TextPropsAndAttributes;
  };
  /** The element that triggers the tooltip on hover. */
  children: ReactNode;
}

type TooltipSpanProps = StyledComponentsPrefix<{ padding: number | string; visible: boolean }>;

const resolvePadding = (padding: number | string): string =>
  typeof padding === 'number' ? `${padding}px` : padding;

const defaultProps: TooltipProps = {
  text: '',
  direction: 'top',
  padding: '8px 12px',
  elementProps: {
    root: {},
    trigger: {},
    tooltip: {},
  },
  forwardProps: {
    text: {},
  },
  children: <></>,
};

const computeTooltipMarginX = (theme: Theme): number => theme.spacing(2);
const computeTooltipMarginY = (theme: Theme): number => theme.spacing(1);

const TooltipSpan = applyCustomStyles(
  styled.span<TooltipSpanProps>((props) => {
    const theme = props.theme;
    const isLight = theme.mode === 'light';

    return {
      backgroundColor: isLight ? theme.colors.neutral[900] : theme.colors.neutral[600],
      color: theme.colors.neutral.white,
      position: 'fixed',
      top: 0,
      left: 0,
      visibility: props.$visible ? 'visible' : 'hidden',
      opacity: props.$visible ? 1 : 0,
      transform: props.$visible ? 'scale(1.05)' : undefined,
      pointerEvents: 'none',
      width: 'max-content',
      maxWidth: 200,
      textAlign: 'center',
      borderRadius: theme.borderRadius(4),
      padding: resolvePadding(props.$padding),
      zIndex: 10001,
      transition: 'opacity 0.2s, transform 0.2s, visibility 0.2s',
    };
  }),
);

const ChildrenWrapper = styled.div({});

const TooltipText = styled(Text)(() => ({
  wordBreak: 'break-word',

  '&&&': {
    color: 'inherit ',
    lineHeight: 1.5,
  },
}));

type TooltipBaseProps = TooltipProps & InternalProps & { style?: CSSProperties };

const TooltipBase = forwardRef<HTMLDivElement, TooltipBaseProps>(
  (props, forwardedRef: ForwardedRef<HTMLDivElement>) => {
    const { customizations } = useContext<SeedContextType>(SeedContext);
    const {
      text,
      direction,
      padding,
      elementProps: {
        root: rootHTMLAttributes,
        trigger: triggerHTMLAttributes,
        tooltip: tooltipHTMLAttributes,
      },
      className,
      style,
      forwardProps: { text: textProps },
      children,
    } = getDefaultProps<TooltipBaseProps>({
      providedProps: props,
      globalDefaultProps: customizations?.components?.tooltip?.defaultProps,
      defaultProps,
    });

    const theme = useTheme() as Theme;
    const [isVisible, setIsVisible] = useState(false);
    const childrenContainerRef = useRef<HTMLDivElement>(null);
    const tooltipRef = useRef<HTMLSpanElement>(null);

    useImperativeHandle(forwardedRef, () => tooltipRef.current as unknown as HTMLDivElement);

    const positionTooltip = useCallback(() => {
      const trigger = childrenContainerRef.current;
      const tooltip = tooltipRef.current;
      if (!trigger || !tooltip) return;

      const rect = trigger.getBoundingClientRect();
      const width = tooltip.offsetWidth;
      const height = tooltip.offsetHeight;
      const marginX = computeTooltipMarginX(theme);
      const marginY = computeTooltipMarginY(theme);
      const centerX = rect.left + rect.width / 2 - width / 2;
      const centerY = rect.top + rect.height / 2 - height / 2;

      const positions: Record<TooltipDirection, { top: number; left: number }> = {
        top: { top: rect.top - marginY - height, left: centerX },
        bottom: { top: rect.bottom + marginY, left: centerX },
        left: { top: centerY, left: rect.left - marginX - width },
        right: { top: centerY, left: rect.right + marginX },
      };
      const { top, left } = positions[direction];

      tooltip.style.top = `${top}px`;
      tooltip.style.left = `${left}px`;
    }, [direction, theme]);

    useLayoutEffect(() => {
      if (isVisible) positionTooltip();
    }, [isVisible, text, positionTooltip]);

    useEffect(() => {
      if (!isVisible) return;

      window.addEventListener('scroll', positionTooltip, true);
      window.addEventListener('resize', positionTooltip);
      return () => {
        window.removeEventListener('scroll', positionTooltip, true);
        window.removeEventListener('resize', positionTooltip);
      };
    }, [isVisible, positionTooltip]);

    const handleMouseEnter: MouseEventHandler<HTMLDivElement> = (e) => {
      setIsVisible(true);
      triggerHTMLAttributes?.onMouseEnter?.(e);
    };

    const handleMouseLeave: MouseEventHandler<HTMLDivElement> = (e) => {
      setIsVisible(false);
      triggerHTMLAttributes?.onMouseLeave?.(e);
    };

    const handleFocus: FocusEventHandler<HTMLDivElement> = (e) => {
      setIsVisible(true);
      triggerHTMLAttributes?.onFocus?.(e);
    };

    const handleBlur: FocusEventHandler<HTMLDivElement> = (e) => {
      setIsVisible(false);
      triggerHTMLAttributes?.onBlur?.(e);
    };

    const tooltip = (
      <TooltipSpan
        {...tooltipHTMLAttributes}
        ref={tooltipRef}
        role="tooltip"
        $visible={isVisible}
        $padding={padding}
        $customizations={customizations.components?.tooltip}
        className={joinClasses('tooltip-content', `tooltip-${direction}`, tooltipHTMLAttributes?.className)}
      >
        <TooltipText variant="caption" {...textProps}>
          {text}
        </TooltipText>
      </TooltipSpan>
    );

    return (
      <div
        {...rootHTMLAttributes}
        ref={forwardedRef}
        className={joinClasses('tooltip-root', rootHTMLAttributes?.className, className)}
        style={{ ...rootHTMLAttributes?.style, ...style }}
      >
        <ChildrenWrapper
          {...triggerHTMLAttributes}
          ref={childrenContainerRef}
          className={joinClasses('tooltip-trigger', triggerHTMLAttributes?.className)}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
        >
          {children}
        </ChildrenWrapper>
        {typeof document !== 'undefined' && createPortal(tooltip, document.body)}
      </div>
    );
  },
);

TooltipBase.displayName = 'TooltipBase';

/** A small text popup that appears on hover, positioned relative to its trigger element. */
export const Tooltip = styled(TooltipBase).withConfig({
  shouldForwardProp: shouldForwardProp(['text', 'direction', 'padding', 'elementProps', 'forwardProps']),
})({
  position: 'relative',
  display: 'inline-block',
});

Tooltip.displayName = 'Tooltip';
