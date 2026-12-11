import 'styled-components';

import { CustomComponents, Theme } from './types';

declare module 'styled-components' {
  export interface DefaultTheme extends Theme {
    components?: CustomComponents;
  }
}
