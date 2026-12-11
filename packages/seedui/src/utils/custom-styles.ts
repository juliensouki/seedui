import styled, { CSSObject, DefaultTheme, IStyledComponent, WebTarget } from 'styled-components';

import { InternalProps } from '../types/internal';
import { CustomComponentConfiguration } from '../types/theme-customization';

const remove$ = (property: string, value: unknown): { [key: string]: unknown } => {
  if (property[0] === '$') {
    return { [property.slice(1)]: value };
  }
  return { [property]: value };
};

// styled-components require to prefix props with $ for them not to be forwarded to the DOM.
// We need to get rid of these.
const cleanSCProps = (obj: { [key: string]: unknown }): { [key: string]: unknown } => {
  let result: { [key: string]: unknown } = {};

  for (const [key, value] of Object.entries(obj)) {
    result = { ...result, ...remove$(key, value) };
  }

  return result;
};

export const applyCustomStyles = <T extends object>(base: IStyledComponent<'web', T>) => {
  return styled(base)<InternalProps>((styledProps) => ({
    ...styledProps?.$customizations?.styles,
    ...styledProps?.$customizations?.conditionalStyles?.reduce((acc, entry) => {
      const { theme, ...prefixedProps } = styledProps;

      if (entry.condition(cleanSCProps(prefixedProps), theme) === true) {
        return { ...acc, ...entry.styles };
      }
      return acc;
    }, {}),
  }));
};

// Nested under '&' so customizations add a later rule instead of replacing base keys like '&:hover'.
export const getCustomStyles = <P>(
  config: CustomComponentConfiguration<P> | undefined,
  props: P,
  theme: DefaultTheme,
): CSSObject => ({
    '&': {
      ...config?.styles,
      ...config?.conditionalStyles?.reduce<CSSObject>(
        (acc, entry) => (entry.condition(props, theme) === true ? { ...acc, ...entry.styles } : acc),
        {},
      ),
    },
  });

// When `as` swaps the target for a DOM element, keep component-only props off the DOM.
export const shouldForwardProp =
  (keys: readonly string[]) =>
    (prop: string, target: WebTarget): boolean =>
      typeof target !== 'string' || !keys.includes(prop);
