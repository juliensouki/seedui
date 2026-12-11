import { ForwardedRef, forwardRef, HTMLAttributes } from 'react';
import styled from 'styled-components';

import { getCustomStyles, shouldForwardProp } from '../../utils/custom-styles';

export interface DividerProps {
  /** Displays a vertical separator */
  vertical?: boolean;
  /** Choose the width of the separator. Can only be used if the separator is horizontal. */
  width?: number | string;
  /** Choose the height of the separator. Can only be used if the separator is vertical. */
  height?: number | string;
  /** If vertical is true, it will set a margin left and right with this value. Otherwise it will set a margin top and bottom. Defaults to 15px. */
  spacing?: number;
  /** Spacing between the text and the separators. Defaults to 12px. */
  childrenSpacing?: number;
}

const Line = styled.div<{ $vertical: boolean }>(({ theme, $vertical }) => ({
  backgroundColor: theme.mode === 'light' ? theme.colors.neutral[300] : theme.colors.neutral[400],
  ...($vertical
    ? {
      width: 1,
      height: '100%',
    }
    : {
      width: '100%',
      height: 1,
    }),
}));

const ChildrenContainer = styled.div<{
  $vertical: boolean;
  $childrenSpacing: number;
}>(({ $vertical, $childrenSpacing }) => ({
  margin: $vertical ? `${$childrenSpacing}px 0` : `0 ${$childrenSpacing}px`,
  '& > p': {
    whiteSpace: 'nowrap',
  },
}));

const DividerBase = forwardRef<HTMLDivElement, DividerProps & HTMLAttributes<HTMLDivElement>>(
  (
    { vertical = false, children, width: _width, height: _height, spacing: _spacing, childrenSpacing = 12, ...divProps },
    forwardedRef: ForwardedRef<HTMLDivElement>,
  ) => {
    if (!children) {
      return <div ref={forwardedRef} data-testid="divider-no-children" {...divProps} />;
    }

    return (
      <div ref={forwardedRef} data-testid="divider-with-children-main-container" {...divProps}>
        <Line $vertical={vertical} data-testid="left-divider" />
        <ChildrenContainer $vertical={vertical} $childrenSpacing={childrenSpacing}>
          {children}
        </ChildrenContainer>
        <Line $vertical={vertical} data-testid="right-divider" />
      </div>
    );
  },
);

DividerBase.displayName = 'DividerBase';

/** Displays a separator. Can be either horizontal (default) or vertical. Can also have text in the middle. */
export const Divider = styled(DividerBase).withConfig({
  shouldForwardProp: shouldForwardProp(['vertical', 'width', 'height', 'spacing', 'childrenSpacing']),
})(({ theme, ...props }) => {
  const { vertical = false, width, height, spacing = 15, children } = props;
  const resolvedProps = { ...props, vertical, spacing };
  const margin = vertical ? `0 ${spacing}px` : `${spacing}px 0`;

  if (!children) {
    return {
      backgroundColor: theme.mode === 'light' ? theme.colors.neutral[300] : theme.colors.neutral[400],
      width: vertical ? 1 : width || '100%',
      height: vertical ? height || '100%' : 1,
      margin,
      ...getCustomStyles(theme.components?.divider, resolvedProps, theme),
    };
  }

  return {
    display: 'flex',
    flexDirection: vertical ? 'column' : 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: vertical ? 'fit-content' : width || '100%',
    height: vertical ? height || '100%' : 'auto',
    margin,
    ...getCustomStyles(theme.components?.divider, resolvedProps, theme),
  };
});

Divider.displayName = 'Divider';
