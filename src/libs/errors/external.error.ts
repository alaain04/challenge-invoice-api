import { BaseError } from './error.abstract';

export class ExternalError extends BaseError {
  constructor(message = 'External error.') {
    super(message);
  }
}
