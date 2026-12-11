import { CustomComponentConfiguration } from './theme-customization';

// Props that we don't expose but are useful internally.
export interface InternalProps {
  className?: string;
  $customizations?: CustomComponentConfiguration<unknown>;
}

export type StyledComponentsPrefix<T> = {
  [K in keyof T as `$${string & K}`]: T[K];
};

export type MultiMode<T> = { light: T; dark: T };
