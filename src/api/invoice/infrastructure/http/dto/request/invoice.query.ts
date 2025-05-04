import { PageQuery } from '@libs/api-utils/pagination/page.query';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class InvoiceQuery extends PageQuery {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  @ApiProperty({
    description: 'External reference for the invoice',
    type: String,
  })
  @ApiPropertyOptional()
  externalRef?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  @ApiProperty({
    description: 'Order ID associated with the invoice',
    type: String,
  })
  @ApiPropertyOptional()
  orderId?: string;
}
