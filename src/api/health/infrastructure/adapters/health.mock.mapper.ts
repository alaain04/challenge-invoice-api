import { Health } from '../../domain/entities/health.entity';
import { HealthMock } from './health.mock.types';

export class HealthMockMapper {
  static toDomain(statusMock: HealthMock): Health {
    return {
      status: statusMock.status_code,
    };
  }
}
