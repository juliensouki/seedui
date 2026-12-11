import { ForwardedRef, forwardRef, HTMLAttributes, ImgHTMLAttributes, useContext } from 'react';
import styled from 'styled-components';

import { SeedContextType, SemanticColors, Sizes } from '../../types';
import { InternalProps } from '../../types/internal';
import { joinClasses } from '../../utils/classes';
import { getCustomStyles, shouldForwardProp } from '../../utils/custom-styles';
import { getDefaultProps } from '../../utils/props';
import { SeedContext } from '../ThemeProvider/context';
import { Text } from '../Text';

export type AvatarSize = Extract<Sizes, 'sm' | 'md' | 'lg'> | number;
export type AvatarColor = keyof Pick<
  SemanticColors,
  'primary' | 'neutral' | 'success' | 'info' | 'warning' | 'error'
>;

/** Displays a user avatar as an image, initials, or fallback icon. */
export interface AvatarProps {
  /** Image URL to display inside the avatar. */
  src?: string;
  /** Alt text for the image; falls back to name or "avatar". */
  alt?: string;
  /** User's name — used to generate initials when no image is provided. */
  name?: string;
  /** Avatar diameter: 'sm' (32px), 'md' (40px), 'lg' (48px), or a custom number. */
  size?: AvatarSize;
  /** Background color from the theme's semantic palette. */
  color?: AvatarColor;
  /** Access the underlying DOM elements for custom attributes or event handlers. */
  elementProps?: {
    root?: HTMLAttributes<HTMLDivElement>;
    image?: ImgHTMLAttributes<HTMLImageElement>;
  };
}

const sizeMap: Record<string, number> = {
  sm: 32,
  md: 40,
  lg: 48,
};

const fontSizeMap: Record<string, number> = {
  sm: 12,
  md: 14,
  lg: 18,
};

const resolveSize = (size: AvatarSize): number =>
  typeof size === 'number' ? size : sizeMap[size];

const resolveFontSize = (size: AvatarSize): number =>
  typeof size === 'number' ? Math.round(size * 0.35) : fontSizeMap[size];

const defaultProps: AvatarProps = {
  size: 'md',
  color: 'neutral',
  elementProps: {
    root: {},
    image: {},
  },
};

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? '';
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const AvatarImage = styled.img({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
});

const AvatarInitials = styled(Text)({
  lineHeight: 1,
  margin: '0 !important',
  fontWeight: 600,

  '&&&': {
    color: 'inherit',
  },
});

type AvatarBaseProps = AvatarProps & InternalProps & Pick<HTMLAttributes<HTMLDivElement>, 'style'>;

const AvatarBase = forwardRef<HTMLDivElement, AvatarBaseProps>(
  (props, forwardedRef: ForwardedRef<HTMLDivElement>) => {
    const { customizations } = useContext<SeedContextType>(SeedContext);
    const {
      src,
      alt,
      name,
      size,
      elementProps: { root: rootHTMLAttributes, image: imageHTMLAttributes } = {},
      className,
      style,
    } = getDefaultProps<AvatarBaseProps>({
      providedProps: props,
      globalDefaultProps: customizations?.components?.avatar?.defaultProps,
      defaultProps,
    });

    return (
      <div
        {...rootHTMLAttributes}
        ref={forwardedRef}
        className={joinClasses('avatar-root', className, rootHTMLAttributes?.className)}
        style={{ ...rootHTMLAttributes?.style, ...style }}
      >
        {src ? (
          <AvatarImage src={src} alt={alt ?? name ?? 'avatar'} className={joinClasses('avatar-image', imageHTMLAttributes?.className)} {...imageHTMLAttributes} />
        ) : name ? (
          <AvatarInitials style={{ fontSize: resolveFontSize(size) }}>{getInitials(name)}</AvatarInitials>
        ) : (
          <svg
            width={resolveFontSize(size) + 4}
            height={resolveFontSize(size) + 4}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
          </svg>
        )}
      </div>
    );
  },
);

AvatarBase.displayName = 'AvatarBase';

/** Displays a user avatar as an image, initials derived from a name, or a generic person icon. */
export const Avatar = styled(AvatarBase).withConfig({
  shouldForwardProp: shouldForwardProp(['src', 'alt', 'name', 'size', 'color', 'elementProps']),
})(({ theme, ...props }) => {
  const resolvedProps = getDefaultProps<AvatarProps>({
    providedProps: props,
    globalDefaultProps: theme.components?.avatar?.defaultProps,
    defaultProps,
  });
  const { color } = resolvedProps;
  const size = resolveSize(resolvedProps.size);

  return {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: size,
    height: size,
    borderRadius: theme.borderRadius('full'),
    backgroundColor: theme.colors[color][300],
    color: theme.colors[color][800],
    overflow: 'hidden',
    flexShrink: 0,
    userSelect: 'none',
    boxSizing: 'border-box',
    ...getCustomStyles(theme.components?.avatar, resolvedProps, theme),
  };
});

Avatar.displayName = 'Avatar';
