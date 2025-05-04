import { BaseError } from './error.abstract';

export class UnauthorizedError extends BaseError {
  constructor(message = 'Unauthorized') {
    super(message);
  }
}
