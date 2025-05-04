import { InvoiceData } from '@api/invoice/domain/entities/invoice.entity';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  MaxLength
} from 'class-validator';

export class CreateInvoiceRequest {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  @ApiProperty({
    description: 'The external reference for the invoice',
  })
  externalRef: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description: 'The order ID associated with the invoice',
  })
  orderId: string;

  toDomain(): InvoiceData {
    return InvoiceData.build({
      externalRef: this.externalRef,
      orderId: this.orderId,
    });
  }
}
