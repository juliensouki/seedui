import { CSSObject } from 'styled-components';

import { Theme } from '../../../types';

export const getButtonCommonStyles = (theme: Theme): CSSObject => {
  return {
    position: 'relative',
    display: 'inline-flex',
    border: 'none',

    '&:hover': {
      cursor: 'pointer',
    },

    '&:focus': {
      outline: 'none',
    },

    '&:active': {
      transform: 'scale(0.95)',
    },

    '&:disabled': {
      backgroundColor: theme.mode === 'light' ? theme.colors.neutral[200] : theme.colors.neutral[400],
      color: theme.mode === 'light' ? theme.colors.neutral[300] : theme.colors.neutral[500],
      cursor: 'default',
      transform: 'none',

      '& svg': {
        color: theme.mode === 'light' ? theme.colors.neutral[300] : theme.colors.neutral[500],
      },

      '&:hover, &:active': {
        backgroundColor: theme.mode === 'light' ? theme.colors.neutral[200] : theme.colors.neutral[400],
        color: theme.mode === 'light' ? theme.colors.neutral[300] : theme.colors.neutral[500],
        transform: 'none',
        boxShadow: 'none',
      },
    },
  };
};
