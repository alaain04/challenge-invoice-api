import { Inject } from '@nestjs/common';
import { Health } from '../domain/entities/health.entity';
import {
  HEALTH_SERVICE,
  HealthService,
} from '../domain/interfaces/health.interface';

export class GetHealthUseCase {
  constructor(
    @Inject(HEALTH_SERVICE) private readonly healthService: HealthService,
  ) {}

  async execute(): Promise<Health> {
    return this.healthService.get();
  }
}
