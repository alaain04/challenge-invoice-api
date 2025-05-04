import { SingleResponse } from '@libs/api-utils';
import { Health } from '../../domain/entities/health.entity';

export class HealthResponseDto extends SingleResponse<Health> { }
