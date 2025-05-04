import { Injectable } from '@nestjs/common';
import { HealthService } from '../../domain/interfaces/health.interface';
import { Health } from '../../domain/entities/health.entity';
import { HealthMock } from './health.mock.types';
import { HealthMockMapper } from './health.mock.mapper';

@Injectable()
export class HealthMockService implements HealthService {
  get(): Health {
    const status: HealthMock = { status_code: '200' };

    return HealthMockMapper.toDomain(status);
  }
}
