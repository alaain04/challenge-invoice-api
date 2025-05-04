import { RuntimeError } from '@libs/errors';

export class MissingAwsRegionConfigurationError extends RuntimeError {
  constructor() {
    super('AWS_REGION not set');
  }
}
