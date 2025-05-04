import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, Max, Min } from 'class-validator';

export class PageQuery {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @ApiProperty({
    description: 'The page number to retrieve',
    type: Number,
    default: 1,
  })
  @ApiPropertyOptional()
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Max(50)
  @Min(1)
  @ApiProperty({
    description: 'The number of items per page',
    default: 20,
    maximum: 50,
  })
  @ApiPropertyOptional()
  pageSize: number = 20;
}
