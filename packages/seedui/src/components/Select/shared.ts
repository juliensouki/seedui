import type { ReactElement, ReactNode } from 'react';

export interface SelectOption {
  value: string | null;
  label: string | ReactNode;
  icon?: ReactElement;
}

export interface SelectOptionGroup {
  label: string | ReactNode;
  options: SelectOption[];
}

export type SelectActiveItemStyle = Partial<{
  color: string;
  backgroundColor: string;
  fontWeight: string;
}>;

export const optionIconStyles = {
  borderRadius: 100,
  width: 21,
  height: 21,
  marginRight: 8,
  objectFit: 'cover' as const,
};

export const isOptionGroup = (item: SelectOption | SelectOptionGroup): item is SelectOptionGroup => 'options' in item;
