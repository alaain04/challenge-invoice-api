import { CreateInvoiceUseCase } from '@api/invoice/application/create-invoice.use-case';
import { GetInvoicesUseCase } from '@api/invoice/application/get-invoices.use-case';
import { CreateInvoiceRequest } from '@api/invoice/infrastructure/http/dto/request/create-invoice.request.dto';
import { InvoiceQuery } from '@api/invoice/infrastructure/http/dto/request/invoice.query';
import { InvoiceResponse } from '@api/invoice/infrastructure/http/dto/response/invoice.response.dto';
import { InvoicesResponse } from '@api/invoice/infrastructure/http/dto/response/invoices.response.dto';
import { Body, Controller, FileTypeValidator, Get, MaxFileSizeValidator, ParseFilePipe, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';

@Controller('invoices')
export class InvoiceController {
  constructor(
    private readonly getInvoicesUseCase: GetInvoicesUseCase,
    private readonly createInvoiceUseCase: CreateInvoiceUseCase,
  ) { }


  @Get('/')
  async getInvoices(@Query() query: InvoiceQuery): Promise<InvoicesResponse> {
    const page = await this.getInvoicesUseCase.execute(query);

    return new InvoicesResponse(page.getData(), page.getPage(), page.getTotal());
  }

  @Post('/')
  @ApiBody({
    description: 'Archivos de apuestas y/o resultados en formato CSV',
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        orderId: { type: 'string', nullable: false },
        externalRef: { type: 'string', nullable: false },
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async create(
    @Body() data: CreateInvoiceRequest,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: 'application/pdf' }),
        ],
      })
    )
    file: Express.Multer.File,
  ): Promise<InvoiceResponse> {
    const invoiceData = data.toDomain();
    const extension = file.originalname.split('.').pop() ?? 'pdf';

    const invoice = await this.createInvoiceUseCase.execute(invoiceData, file.buffer, extension);

    return new InvoiceResponse(invoice);
  }

}
