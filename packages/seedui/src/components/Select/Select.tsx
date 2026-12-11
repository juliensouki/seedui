import {
  cloneElement,
  FocusEventHandler,
  ForwardedRef,
  forwardRef,
  HTMLAttributes,
  InputHTMLAttributes,
  KeyboardEventHandler,
  MouseEventHandler,
  RefObject,
  useId,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useContext,
  CSSProperties,
} from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';

import { MenuItem } from './MenuItem';
import { SelectActiveItemStyle, SelectOption, SelectOptionGroup, isOptionGroup, optionIconStyles } from './shared';
import { applyCustomStyles, getCustomStyles, shouldForwardProp } from '../../utils/custom-styles';
import { joinClasses } from '../../utils/classes';
import { getFocusRingBoxShadow } from '../../utils/focus-ring';
import { getDefaultProps } from '../../utils/props';
import { SeedContext } from '../ThemeProvider/context';
import { SeedContextType } from '../../types';
import { InternalProps } from '../../types/internal';
import { Text } from '../Text';
import { ExpandArrow } from '../_internal/ExpandArrow';

export type SelectStates = 'default' | 'disabled' | 'active';

/** A dropdown selector for choosing a single option from a list. */
export interface SelectProps {
  /** Options with value, label and optional icon, or groups of options rendered under a non-selectable header. */
  options: Array<SelectOption | SelectOptionGroup>;
  /** Called with the selected value (or null if cleared). */
  onChange: (value: string | null) => void;
  /** Currently selected value (controlled). */
  value?: string | null;
  /** Placeholder text when no option is selected. */
  placeholder?: string;
  /** Optional label displayed above the select. */
  label?: { text: string; className?: string; style?: CSSProperties };
  /** Component width — number (px) or string. */
  width?: string | number;
  /** Maximum dropdown menu height before scrolling. */
  menuHeight?: string | number;
  /** Text shown when the options list is empty. */
  noOptionMessage?: string;
  /** HTML attributes forwarded to the underlying hidden input. */
  inputProps?: InputHTMLAttributes<HTMLInputElement>;
  /** Custom styles for the currently selected menu item. */
  activeItemStyle?: SelectActiveItemStyle;
  /** Disables the select and applies a muted appearance. */
  disabled?: boolean;
  /** Access underlying DOM elements (root, container, arrow, menu, menuItem, menuItemIcon, menuGroupLabel). */
  elementProps?: {
    root?: HTMLAttributes<HTMLDivElement>;
    container?: HTMLAttributes<HTMLDivElement>;
    arrow?: HTMLAttributes<HTMLDivElement>;
    menu?: HTMLAttributes<HTMLDivElement>;
    menuItem?: HTMLAttributes<HTMLDivElement>;
    menuItemIcon?: HTMLAttributes<HTMLElement>;
    menuGroupLabel?: HTMLAttributes<HTMLDivElement>;
  };
}

const defaultProps: SelectProps = {
  width: 230,
  menuHeight: 250,
  noOptionMessage: 'No options available.',
  activeItemStyle: { fontWeight: 'bold' },
  options: [],
  onChange: () => {},
  elementProps: {
    root: {},
    container: {},
    arrow: {},
    menu: {},
    menuItem: {},
    menuItemIcon: {},
    menuGroupLabel: {},
  },
};

const SelectContainer = applyCustomStyles(
  styled.div<{ $isFocused: boolean; $disabled?: boolean }>(({ theme, $isFocused, $disabled }) => {
    const isLight = theme.mode === 'light';
    const baseColor = $disabled
      ? isLight ? theme.colors.neutral[200] : theme.colors.neutral[400]
      : isLight ? theme.colors.neutral[300] : theme.colors.neutral[600];
    const activeColor = theme.colors.primary.default;
    const textColor = isLight ? theme.colors.neutral[900] : theme.colors.neutral.white;

    return {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      borderRadius: theme.borderRadius(4),
      backgroundColor: $disabled
        ? isLight
          ? theme.colors.neutral[100]
          : theme.colors.neutral[300]
        : isLight
        ? theme.colors.neutral.white
        : theme.colors.neutral[300],
      color: $disabled
        ? isLight
          ? theme.colors.neutral[400]
          : theme.colors.neutral[500]
        : textColor,
      padding: `${theme.spacing(0.875)}px ${theme.spacing(1.5)}px`,
      paddingRight: 0,
      cursor: $disabled ? 'default' : 'pointer',

      boxShadow: $isFocused ? getFocusRingBoxShadow(theme) : undefined,
      borderColor: theme.colors.primary.default,
      border: `1px solid ${$isFocused ? activeColor : baseColor}`,

      ...(!$disabled && !$isFocused && {
        '&:hover': {
          borderColor: isLight ? theme.colors.neutral[500] : theme.colors.neutral[800],
        },
      }),

      ...($disabled && {
        '.select-arrow svg': {
          color: isLight ? theme.colors.neutral[400] : theme.colors.neutral[500],
        },
      }),

      '::selection': {
        background: 'transparent',
      },
      '::-moz-selection': {
        background: 'transparent',
      },
    };
  }),
);

const SelectInput = styled.input(({ theme }) => ({
  width: '100%',
  flex: 1,
  background: 'inherit',
  color: 'inherit',
  border: 'none',
  outline: 'none',
  font: 'inherit',
  cursor: 'inherit',
  userSelect: 'none',
  WebkitUserSelect: 'none',
  msUserSelect: 'none',
  caretColor: 'transparent',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
  overflow: 'hidden',
  padding: 0,
  fontFamily: theme.typography.p.fontFamily,
  fontSize: theme.typography.p.fontSize,

  '::selection': {
    background: 'transparent',
  },
  '::-moz-selection': {
    background: 'transparent',
  },
}));

const SelectDisplay = styled.div(({ theme }) => ({
  width: '100%',
  flex: 1,
  background: 'inherit',
  color: 'inherit',
  border: 'none',
  outline: 'none',
  font: 'inherit',
  userSelect: 'none',
  WebkitUserSelect: 'none',
  msUserSelect: 'none',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
  overflow: 'hidden',
  padding: 0,
  fontFamily: theme.typography.p.fontFamily,
  fontSize: theme.typography.p.fontSize,
  display: 'flex',
  alignItems: 'center',
}));

const SelectArrowContainer = styled.div({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '0 8px',
});

const SelectMenu = styled.div<{ $menuHeight: string | number }>(({ theme, $menuHeight }) => ({
  position: 'fixed',
  zIndex: 10001,
  maxHeight: typeof $menuHeight === 'number' ? `${$menuHeight}px` : $menuHeight,
  overflowY: 'auto',
  borderRadius: theme.borderRadius(2),
  backgroundColor: theme.mode === 'light' ? theme.colors.neutral.white : theme.colors.neutral[100],
  border: `1px solid ${theme.mode === 'light' ? theme.colors.neutral[200] : theme.colors.neutral[300]}`,
  boxShadow: theme.boxShadow[1],
  boxSizing: 'border-box',
  padding: 4,
  animation: 'fadeIn 0.1s ease-in-out',

  '@keyframes fadeIn': {
    from: {
      opacity: 0,
      transform: 'translateY(-4px)',
    },
    to: {
      opacity: 1,
      transform: 'translateY(0)',
    },
  },
}));

const SelectMenuGroup = styled.div(({ theme }) => ({
  '&:not(:first-child)': {
    margin: '4px -4px 0',
    padding: '4px 4px 0',
    borderTop: `1px solid ${theme.mode === 'light' ? theme.colors.neutral[200] : theme.colors.neutral[300]}`,
  },
  '& + .select-menu-item': {
    marginTop: 4,
  },
}));

const SelectMenuGroupLabel = styled.div(({ theme }) => ({
  padding: '6px 10px 2px',
  fontFamily: theme.typography.small.fontFamily,
  fontSize: theme.typography.small.fontSize,
  fontWeight: 400,
  color: theme.mode === 'light' ? theme.colors.neutral[400] : theme.colors.neutral[600],
  cursor: 'default',
  userSelect: 'none',
}));

type SelectBaseProps = SelectProps & InternalProps & { style?: CSSProperties };

const SelectBase = forwardRef<HTMLDivElement, SelectBaseProps>(
  (props, forwardedRef: ForwardedRef<HTMLDivElement>) => {
    const { customizations } = useContext<SeedContextType>(SeedContext);
    const {
      options,
      value,
      label: { text: label, className: labelClassName, style: labelStyle } = {},
      onChange,
      placeholder,
      menuHeight,
      noOptionMessage,
      inputProps,
      activeItemStyle,
      disabled,
      elementProps: {
        root: rootHTMLAttributes,
        container: containerHTMLAttributes,
        arrow: arrowHTMLAttributes,
        menu: menuHTMLAttributes,
        menuItem: menuItemHTMLAttributes,
        menuItemIcon: menuItemIconHTMLAttributes,
        menuGroupLabel: menuGroupLabelHTMLAttributes,
      },
      className,
      style,
    } = getDefaultProps<SelectBaseProps>({
      providedProps: props,
      defaultProps,
      globalDefaultProps: customizations?.components?.select?.defaultProps,
    });

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [activeItemInMenu, setActiveItemInMenu] = useState<number>(0);
    const menuItemsRefs = useRef<Map<number, HTMLDivElement>>();
    const inputRef = useRef<HTMLInputElement | HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLDivElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const skipOpenOnceRef = useRef<boolean>(false);

    useImperativeHandle(forwardedRef, () => containerRef.current as HTMLDivElement);

    const uniqueId = useId();

    const flatOptions = useMemo<SelectOption[]>(
      () => options.flatMap((item) => (isOptionGroup(item) ? item.options : [item])),
      [options],
    );

    const activeItem = useMemo<SelectOption | undefined>(
      () => flatOptions.find((i) => i.value === value) || undefined,
      [flatOptions, value],
    );

    const positionMenu = useCallback(() => {
      const trigger = triggerRef.current;
      const menu = menuRef.current;
      if (!trigger || !menu) return;

      const gap = 8;
      const rect = trigger.getBoundingClientRect();
      const menuHeight = menu.offsetHeight;
      const spaceBelow = window.innerHeight - rect.bottom - gap;
      const spaceAbove = rect.top - gap;
      const openAbove = menuHeight > spaceBelow && spaceAbove > spaceBelow;

      menu.style.left = `${rect.left}px`;
      menu.style.width = `${rect.width}px`;
      menu.style.top = `${openAbove ? rect.top - gap - menuHeight : rect.bottom + gap}px`;
      menu.style.visibility = 'visible';
    }, []);

    useLayoutEffect(() => {
      if (isMenuOpen) positionMenu();
    }, [isMenuOpen, options, positionMenu]);

    useEffect(() => {
      if (!isMenuOpen) return;

      window.addEventListener('scroll', positionMenu, true);
      window.addEventListener('resize', positionMenu);
      return () => {
        window.removeEventListener('scroll', positionMenu, true);
        window.removeEventListener('resize', positionMenu);
      };
    }, [isMenuOpen, positionMenu]);

    const buildRefMap = () => {
      if (!menuItemsRefs.current) menuItemsRefs.current = new Map();
      return menuItemsRefs.current;
    };

    const handleItemClick = (value: string | null) => {
      onChange(value);
      setIsMenuOpen(false);
    };

    const handleContainerFocus: FocusEventHandler<HTMLDivElement> = (e) => {
      if (disabled) return;
      if (skipOpenOnceRef.current) {
        skipOpenOnceRef.current = false;
        return;
      }
      const targetId = (e.target as HTMLElement)?.id;
      if (targetId === `${uniqueId}-select-input`) {
        setActiveItemInMenu(0);
        setIsMenuOpen(true);
      }
    };

    const handleContainerBlur: FocusEventHandler<HTMLDivElement> = (e) => {
      const next = e.relatedTarget as Node | null;
      if (next && (e.currentTarget.contains(next) || menuRef.current?.contains(next))) return;
      setIsMenuOpen(false);
    };

    const handleArrowClick: MouseEventHandler = (e) => {
      if (disabled) {
        e.stopPropagation();
        return;
      }
      setIsMenuOpen((prev) => {
        if (prev) {
          skipOpenOnceRef.current = true;
          inputRef.current?.blur();
          return false;
        } else {
          inputRef.current?.focus();
          return true;
        }
      });
      e.stopPropagation();
    };

    const handleContainerMouseDown: MouseEventHandler<HTMLDivElement> = (e) => {
      if (disabled) return;
      const target = e.target as HTMLElement;
      if (target.closest('.select-arrow')) return;
      if (target.closest('.select-menu')) return;
      e.preventDefault();
      inputRef.current?.focus();
      setActiveItemInMenu(0);
      setIsMenuOpen(true);
    };

    const handleKeyboard: KeyboardEventHandler = (e) => {
      if (disabled) return;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!isMenuOpen) setIsMenuOpen(true);
        setActiveItemInMenu((i) => (i === 0 ? flatOptions.length - 1 : i - 1));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!isMenuOpen) setIsMenuOpen(true);
        setActiveItemInMenu((i) => (i === flatOptions.length - 1 ? 0 : i + 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const newValue = flatOptions[activeItemInMenu]?.value;
        handleItemClick(newValue);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setIsMenuOpen(false);
      }
    };

    const renderMenuItem = (option: SelectOption, index: number) => (
      <MenuItem
        key={index}
        option={option}
        index={index}
        buildRefMap={buildRefMap}
        isHighlighted={index === activeItemInMenu}
        isActive={value === option.value && option.value !== null}
        handleItemClick={handleItemClick}
        selectUniqueId={uniqueId}
        onHover={setActiveItemInMenu}
        activeItemStyle={activeItemStyle}
        htmlAttributes={menuItemHTMLAttributes}
        iconHtmlAttributes={menuItemIconHTMLAttributes}
      />
    );

    const renderMenuItems = () => {
      let index = 0;
      return options.map((item, itemIndex) => {
        if (!isOptionGroup(item)) return renderMenuItem(item, index++);

        const groupLabelId = `${uniqueId}-group-${itemIndex}`;
        return (
          <SelectMenuGroup key={groupLabelId} role="group" aria-labelledby={groupLabelId} className="select-menu-group">
            <SelectMenuGroupLabel
              {...menuGroupLabelHTMLAttributes}
              id={groupLabelId}
              className={joinClasses('select-menu-group-label', menuGroupLabelHTMLAttributes?.className)}
            >
              {item.label}
            </SelectMenuGroupLabel>
            {item.options.map((option) => renderMenuItem(option, index++))}
          </SelectMenuGroup>
        );
      });
    };

    return (
      <div
        {...rootHTMLAttributes}
        ref={containerRef}
        onMouseDown={handleContainerMouseDown}
        className={joinClasses('select-root', rootHTMLAttributes?.className, className)}
        style={{ ...rootHTMLAttributes?.style, ...style }}
      >
        {label && (
          <Text variant="caption" className={labelClassName} style={{ marginBottom: 4, ...labelStyle }}>
            {label}
          </Text>
        )}

        <SelectContainer
          {...containerHTMLAttributes}
          ref={triggerRef}
          onFocus={handleContainerFocus}
          onBlur={handleContainerBlur}
          onKeyDown={handleKeyboard}
          $isFocused={isMenuOpen}
          $disabled={disabled}
          $customizations={customizations.components?.select}
          className={joinClasses('select-container', containerHTMLAttributes?.className)}
        >
          {activeItem?.icon && (
            <div style={{ display: 'flex', alignItems: 'center', paddingRight: 6 }}>
              {cloneElement(activeItem.icon, { style: { ...optionIconStyles } })}
            </div>
          )}

          {typeof activeItem?.label === 'string' ? (
            <SelectInput
              {...inputProps}
              placeholder={placeholder}
              value={activeItem?.value === null ? '' : activeItem?.label || ''}
              readOnly
              disabled={disabled}
              ref={inputRef as RefObject<HTMLInputElement>}
              id={`${uniqueId}-select-input`}
            />
          ) : (
            <SelectDisplay
              id={`${uniqueId}-select-input`}
              ref={inputRef as RefObject<HTMLDivElement>}
              tabIndex={disabled ? -1 : 0}
              role="combobox"
              aria-expanded={isMenuOpen}
              aria-haspopup="listbox"
            >
              {!activeItem || activeItem.value === null ? (
                <span style={{ color: 'inherit', opacity: 0.5 }}>{placeholder}</span>
              ) : (
                activeItem.label
              )}
            </SelectDisplay>
          )}

          <SelectArrowContainer {...arrowHTMLAttributes} className={joinClasses('select-arrow', arrowHTMLAttributes?.className)}>
            <ExpandArrow
              isExpanded={isMenuOpen}
              id={`${uniqueId}-select-arrow`}
              tabIndex={-1}
              onClick={handleArrowClick}
            />
          </SelectArrowContainer>

          {isMenuOpen && createPortal(
            <SelectMenu
              {...menuHTMLAttributes}
              ref={menuRef}
              style={{ visibility: 'hidden', ...menuHTMLAttributes?.style }}
              $menuHeight={menuHeight}
              className={joinClasses('select-menu', menuHTMLAttributes?.className)}
            >
              {flatOptions.length === 0 ? (
                <MenuItem option={{ label: noOptionMessage, value: null }} index={0} />
              ) : (
                renderMenuItems()
              )}
            </SelectMenu>,
            document.body,
          )}
        </SelectContainer>
      </div>
    );
  });

SelectBase.displayName = 'SelectBase';

/** A dropdown selector for picking a single option from a list, with keyboard navigation and search. */
export const Select = styled(SelectBase).withConfig({
  shouldForwardProp: shouldForwardProp([
    'options',
    'onChange',
    'value',
    'placeholder',
    'label',
    'width',
    'menuHeight',
    'noOptionMessage',
    'inputProps',
    'activeItemStyle',
    'disabled',
    'elementProps',
  ]),
})(({ theme, ...props }) => {
  const resolvedProps = getDefaultProps<SelectProps>({
    providedProps: props,
    globalDefaultProps: theme.components?.select?.defaultProps,
    defaultProps,
  });
  const { width } = resolvedProps;

  return {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    width: typeof width === 'number' ? `${width}px` : width,
    ...getCustomStyles(theme.components?.select, resolvedProps, theme),
  };
});

Select.displayName = 'Select';
