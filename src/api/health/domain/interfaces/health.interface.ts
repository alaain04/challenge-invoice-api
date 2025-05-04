import { Health } from '../entities/health.entity';

export const HEALTH_SERVICE = Symbol('HEALTH_SERVICE');

export interface HealthService {
  get(): Health;
}
