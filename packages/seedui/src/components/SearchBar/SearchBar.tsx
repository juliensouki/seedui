import { ChangeEventHandler, ForwardedRef, forwardRef, HTMLAttributes, useContext, useState } from 'react';
import styled from 'styled-components';

import { getDefaultProps } from '../../utils/props';
import { getFocusRingBoxShadow } from '../../utils/focus-ring';
import { joinClasses } from '../../utils/classes';
import { getCustomStyles, shouldForwardProp } from '../../utils/custom-styles';
import { SeedContext } from '../ThemeProvider/context';
import { SeedContextType } from '../../types';
import { Input } from '../Input';
import { StyledComponentsPrefix, InternalProps } from '../../types/internal';
import { Button } from '../Button';

/** A search input with a built-in icon and optional submit button. */
export interface SearchBarProps {
  /** Current search value (controlled). */
  value: string;
  /** Placeholder text. Defaults to "Search...". */
  placeholder?: string;
  /** Disables the input and button. */
  disabled?: boolean;
  /** Validation function — returns true if the input is valid. */
  inputValidation?: (value: string) => boolean;
  /** Component width — number (px) or string. */
  width?: string | number;
  /** Called when the user types in the search field. */
  onChange?: ChangeEventHandler<HTMLInputElement>;
  /** Called when the user clicks the search button or presses Enter. */
  onSearch?: () => void;
  /** Label for the submit button. Defaults to "Search". */
  buttonLabel?: string;
  /** Hides the submit button, showing only the input with icon. */
  hideButton?: boolean;
  /** Additional CSS class for the root element. */
  className?: string;
  /** Access underlying DOM elements (root, icon, input, button). */
  elementProps?: {
    root?: HTMLAttributes<HTMLDivElement>;
    icon?: HTMLAttributes<HTMLDivElement>;
    input?: HTMLAttributes<HTMLInputElement>;
    button?: HTMLAttributes<HTMLButtonElement>;
  };
}

const defaultProps: SearchBarProps = {
  value: '',
  placeholder: 'Search...',
  disabled: false,
  inputValidation: undefined,
  width: 300,
  onChange: undefined,
  onSearch: undefined,
  buttonLabel: 'Search',
  hideButton: false,
};

const SearchInput = Input;

const SearchButton = styled(Button)(({ theme }) => {
  const isLight = theme.mode === 'light';
  return {
    '&:focus': {
      boxShadow: getFocusRingBoxShadow(theme, {
        ringColor: theme.colors.primary[600],
        ringWidth: 1,
        gapColor: isLight ? theme.colors.neutral.white : theme.colors.neutral[300],
      }),
    },
  };
});

const IconWrapper = styled.div<StyledComponentsPrefix<{ disabled?: boolean }>>(({ theme, $disabled }) => {
  const isLight = theme.mode === 'light';
  return {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    pointerEvents: 'none',
    paddingLeft: theme.spacing(1),
    paddingRight: theme.spacing(1),
    '& svg': {
      width: 18,
      height: 18,
      color: isLight
        ? $disabled ? theme.colors.neutral[300] : theme.colors.neutral[400]
        : $disabled ? theme.colors.neutral[500] : theme.colors.neutral[700],
    },
  };
});

type SearchBarBaseProps = SearchBarProps & InternalProps & Pick<HTMLAttributes<HTMLDivElement>, 'style'>;

const SearchBarBase = forwardRef<HTMLInputElement, SearchBarBaseProps>(
  (props, forwardedRef: ForwardedRef<HTMLInputElement>) => {
    const { customizations } = useContext<SeedContextType>(SeedContext);
    const [isFocused, setIsFocused] = useState<boolean>(false);

    const {
      value,
      placeholder,
      disabled,
      inputValidation,
      onChange,
      onSearch,
      buttonLabel,
      hideButton,
      className,
      style,
      elementProps = {},
    } = getDefaultProps<SearchBarBaseProps>({
      providedProps: props,
      globalDefaultProps: customizations?.components?.searchBar?.defaultProps,
      defaultProps,
    });

    const handleInputFocus = () => setIsFocused(true);
    const handleInputBlur = () => setIsFocused(false);

    return (
      <div
        {...elementProps.root}
        className={joinClasses('search-bar-root', className, elementProps.root?.className)}
        style={style ? { ...elementProps.root?.style, ...style } : elementProps.root?.style}
        data-focused={isFocused ? '' : undefined}
      >
        <IconWrapper
          {...elementProps.icon}
          $disabled={disabled}
          className={joinClasses('search-bar-icon', elementProps.icon?.className)}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="15.95" y1="15.95" x2="20.5" y2="20.5" />
          </svg>
        </IconWrapper>
        <SearchInput
          ref={forwardedRef}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          inputValidation={inputValidation}
          width="100%"
          className="search-bar-input"
          elementProps={{
            container: {
              style: {
                outline: 'none',
                boxShadow: 'none',
              },
            },
            input: {
              style: {
                padding: 0,
                borderRadius: 0,
                border: 'none',
                outline: 'none',
                background: 'transparent',
              },
              onFocus: handleInputFocus,
              onBlur: handleInputBlur,
            },
          }}
        />

        {!hideButton && (
          <SearchButton onClick={onSearch} disabled={disabled} className="search-bar-button">
            {buttonLabel}
          </SearchButton>
        )}
      </div>
    );
  },
);

SearchBarBase.displayName = 'SearchBarBase';

/** A search input with an integrated icon and optional submit button. */
export const SearchBar = styled(SearchBarBase).withConfig({
  shouldForwardProp: shouldForwardProp(['inputValidation', 'width', 'onSearch', 'buttonLabel', 'hideButton', 'elementProps']),
})(({ theme, ...props }) => {
  const resolvedProps = getDefaultProps<SearchBarProps>({
    providedProps: props,
    globalDefaultProps: theme.components?.searchBar?.defaultProps,
    defaultProps,
  });
  const { disabled, width, hideButton } = resolvedProps;
  const isLight = theme.mode === 'light';

  return {
    display: 'flex',
    alignItems: 'center',
    width,
    backgroundColor: disabled
      ? isLight
        ? theme.colors.neutral[100]
        : theme.colors.neutral[300]
      : isLight
      ? theme.colors.neutral.white
      : theme.colors.neutral[300],
    padding: hideButton
      ? `${theme.spacing(1.5)}px ${theme.spacing(1.5)}px ${theme.spacing(1.5)}px ${theme.spacing(0.5)}px`
      : `${theme.spacing(0.625)}px`,
    borderRadius: theme.borderRadius(4),
    border: `1px solid ${
      disabled
        ? isLight
          ? theme.colors.neutral[200]
          : theme.colors.neutral[400]
        : isLight
        ? theme.colors.neutral[300]
        : theme.colors.neutral[600]
    }`,

    ...(!disabled && {
      '&:not([data-focused]):hover': {
        borderColor: isLight ? theme.colors.neutral[500] : theme.colors.neutral[800],
      },
      '&[data-focused]': {
        boxShadow: getFocusRingBoxShadow(theme),
        borderColor: theme.colors.primary.default,
      },
    }),
    ...getCustomStyles(theme.components?.searchBar, resolvedProps, theme),
  };
});

SearchBar.displayName = 'SearchBar';
