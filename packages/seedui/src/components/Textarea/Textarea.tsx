import { ChangeEventHandler, ForwardedRef, forwardRef, HTMLAttributes, useContext } from 'react';
import styled from 'styled-components';

import { TextPropsAndAttributes } from '../Text';
import { ContainerWithLabel } from '../_internal/ContainerWithLabel';
import { InternalProps } from '../../types/internal';
import { joinClasses } from '../../utils/classes';
import { getCustomStyles, shouldForwardProp } from '../../utils/custom-styles';
import { getFocusRingBoxShadow } from '../../utils/focus-ring';
import { getDefaultProps } from '../../utils/props';
import { SeedContextType } from '../../types';
import { SeedContext } from '../ThemeProvider/context';

/** A multi-line text input with optional label. */
export interface TextareaProps {
  /** Current textarea value (controlled). */
  value: string;
  /** Label text displayed above the textarea. */
  label?: string;
  /** Placeholder text shown when empty. */
  placeholder?: string;
  /** Disables the textarea. */
  disabled?: boolean;
  /** Component width — number (px) or string. */
  width?: string | number;
  /** Change handler called when the user types. */
  onChange?: ChangeEventHandler<HTMLTextAreaElement>;
  /** Pass props to internal sub-components like the label text. */
  forwardProps?: {
    labelTextProps?: TextPropsAndAttributes;
  };
  /** Access underlying DOM elements (root, input textarea). */
  elementProps?: {
    root?: HTMLAttributes<HTMLDivElement>;
    input?: HTMLAttributes<HTMLTextAreaElement>;
  };
  /** Whether the user can resize the textarea. Defaults to true. */
  isResizable?: boolean;
}

const defaultProps: TextareaProps = {
  value: '',
  width: 200,
  disabled: false,
  isResizable: true,
  forwardProps: {
    labelTextProps: {},
  },
  elementProps: {
    root: {},
    input: {},
  },
};

type TextareaBaseProps = TextareaProps & InternalProps & Pick<HTMLAttributes<HTMLTextAreaElement>, 'style'>;

const TextareaBase = forwardRef<HTMLTextAreaElement, TextareaBaseProps>(
  (props, forwardedRef: ForwardedRef<HTMLTextAreaElement>) => {
    const { customizations } = useContext<SeedContextType>(SeedContext);
    const {
      value,
      onChange,
      placeholder,
      width = 200,
      label,
      disabled,
      forwardProps,
      className,
      style,
      elementProps,
    } = getDefaultProps<TextareaBaseProps>({
      providedProps: props,
      globalDefaultProps: customizations?.components?.textarea?.defaultProps,
      defaultProps,
    });

    return (
      <ContainerWithLabel label={label} forwardProps={forwardProps} elementProps={elementProps} width={width} className="textarea-root">
        <textarea
          {...elementProps.input}
          ref={forwardedRef}
          disabled={disabled}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={joinClasses('textarea-input', className, elementProps?.input?.className)}
          style={style ? { ...elementProps.input?.style, ...style } : elementProps.input?.style}
        />
      </ContainerWithLabel>
    );
  },
);

TextareaBase.displayName = 'TextareaBase';

/** A multi-line text input with optional label and configurable resize behavior. */
export const Textarea = styled(TextareaBase).withConfig({
  shouldForwardProp: shouldForwardProp(['label', 'width', 'forwardProps', 'elementProps', 'isResizable']),
})(({ theme, ...props }) => {
  const resolvedProps = getDefaultProps<TextareaProps>({
    providedProps: props,
    globalDefaultProps: theme.components?.textarea?.defaultProps,
    defaultProps,
  });
  const { isResizable = true } = resolvedProps;
  const isLight = theme.mode === 'light';

  return {
    width: '100%',
    borderRadius: theme.borderRadius(4),
    border: `1px solid ${isLight ? theme.colors.neutral[300] : theme.colors.neutral[600]}`,
    boxSizing: 'border-box',

    backgroundColor: isLight ? theme.colors.neutral.white : theme.colors.neutral[300],
    color: isLight ? theme.colors.neutral.black : theme.colors.neutral.white,

    padding: `${theme.spacing(1.5)}px ${theme.spacing(1.5)}px`,

    fontFamily: theme.typography.p.fontFamily,
    fontSize: theme.typography.p.fontSize,

    resize: !isResizable ? 'none' : undefined,

    '&::placeholder': {
      color: isLight ? theme.colors.neutral[400] : theme.colors.neutral[600],
    },

    '&:hover': {
      borderColor: isLight ? theme.colors.neutral[500] : theme.colors.neutral[800],
    },

    '&:focus': {
      outline: 'none',
      boxShadow: getFocusRingBoxShadow(theme),
      borderColor: theme.colors.primary.default,
    },

    '&:disabled': {
      backgroundColor: isLight ? theme.colors.neutral[100] : theme.colors.neutral[300],
      borderColor: isLight ? theme.colors.neutral[200] : theme.colors.neutral[400],
      color: isLight ? theme.colors.neutral[400] : theme.colors.neutral[500],

      '&::placeholder': {
        color: isLight ? theme.colors.neutral[300] : theme.colors.neutral[400],
      },
    },
    ...getCustomStyles(theme.components?.textarea, resolvedProps, theme),
  };
});

Textarea.displayName = 'Textarea';
