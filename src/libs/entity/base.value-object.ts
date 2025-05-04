/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-function-type */

import { ConditionalExcept } from 'type-fest';

export type JustProps<T> = ConditionalExcept<T, Function>;

export abstract class ValueObject {
  constructor(data: JustProps<ValueObject>) {
    Object.assign(this, data);
  }
}
