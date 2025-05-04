import { JustProps } from '@libs/entity';

export abstract class SingleResponse<T> {
  constructor(data: JustProps<T>) {
    Object.assign(this, data);
  }
}
