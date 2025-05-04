import { BaseError } from './error.abstract';

export class NotFoundError extends BaseError {
  constructor(message = 'Resource not found.') {
    super(message);
  }
}
