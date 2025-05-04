import { Controller, Get } from '@nestjs/common';
import { GetHealthUseCase } from '../application/get-health.use-case';
import { HealthResponseDto } from './dto/health.response.dto';

@Controller('health')
export class HealthController {
  constructor(private readonly getHealthUseCase: GetHealthUseCase) {}

  @Get('/')
  async getHealth(): Promise<HealthResponseDto> {
    const entity = await this.getHealthUseCase.execute();

    return new HealthResponseDto(entity);
  }
}
