import { cloneDeep } from 'lodash';
import { JustProps } from './base.value-object';

export interface IdentityData {
  id: string;
}

export abstract class BaseEntity<T> {
  constructor(
    public readonly id: string,
    protected data: JustProps<T>,
  ) { }

  getData(): JustProps<T> & IdentityData {
    const clone = cloneDeep(this.data);

    return {
      ...clone,
      id: this.id,
    };
  }
}
