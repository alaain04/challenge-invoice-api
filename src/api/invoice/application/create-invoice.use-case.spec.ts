import { ValidationError } from '@libs/errors';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { Invoice } from '../domain/entities/invoice.entity';
import { FILE_SERVICE } from '../domain/interfaces/file.service';
import { INVOICE_SERVICE } from '../domain/interfaces/invoice.interface';
import { ORDER_LOG_SERVICE } from '../domain/interfaces/order.interface';
import { CreateInvoiceUseCase } from './create-invoice.use-case';
import { SendInvoiceUseCase } from './send-invoice.use-case';

describe('CreateInvoiceUseCase', () => {
  let useCase: CreateInvoiceUseCase;
  let invoiceService: jest.Mocked<any>;
  let orderLogService: jest.Mocked<any>;
  let fileService: jest.Mocked<any>;
  let configService: jest.Mocked<ConfigService>;
  let sendInvoiceUseCase: jest.Mocked<SendInvoiceUseCase>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateInvoiceUseCase,
        {
          provide: INVOICE_SERVICE,
          useValue: {
            getOne: jest.fn(),
            create: jest.fn(),
          },
        },
        {
          provide: ORDER_LOG_SERVICE,
          useValue: {
            getOne: jest.fn(),
          },
        },
        {
          provide: FILE_SERVICE,
          useValue: {
            save: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
          },
        },
        {
          provide: SendInvoiceUseCase,
          useValue: {
            execute: jest.fn(),
          },
        },
      ],
    }).compile();

    useCase = module.get<CreateInvoiceUseCase>(CreateInvoiceUseCase);
    invoiceService = module.get(INVOICE_SERVICE);
    orderLogService = module.get(ORDER_LOG_SERVICE);
    fileService = module.get(FILE_SERVICE);
    configService = module.get(ConfigService);
    sendInvoiceUseCase = module.get(SendInvoiceUseCase);
  });

  const mockInvoiceData = {
    externalRef: 'INV-123',
    orderId: 'ORDER-123',
  };

  const mockFile = Buffer.from('mock file content');
  const mockExtension = 'pdf';

  describe('execute', () => {
    it('should create invoice successfully', async () => {
      const mockCreatedInvoice = new Invoice('1', mockInvoiceData);
      const mockBucketName = 'test-bucket';

      invoiceService.getOne.mockResolvedValue(null);
      orderLogService.getOne.mockResolvedValue({ id: '1', orderId: 'ORDER-123' });
      configService.get.mockReturnValue(mockBucketName);
      invoiceService.create.mockResolvedValue(mockCreatedInvoice);
      sendInvoiceUseCase.execute.mockResolvedValue(undefined);

      const result = await useCase.execute(mockInvoiceData, mockFile, mockExtension);

      expect(result).toBe(mockCreatedInvoice);
      expect(invoiceService.getOne).toHaveBeenCalledWith(
        mockInvoiceData.externalRef,
        mockInvoiceData.orderId
      );
      expect(orderLogService.getOne).toHaveBeenCalledWith(mockInvoiceData.orderId);
      expect(fileService.save).toHaveBeenCalledWith({
        bucket: mockBucketName,
        name: mockInvoiceData.externalRef,
        extension: mockExtension,
        file: mockFile,
      });
      expect(invoiceService.create).toHaveBeenCalledWith(mockInvoiceData);
      expect(sendInvoiceUseCase.execute).toHaveBeenCalledWith({
        invoice: mockCreatedInvoice,
      });
    });

    it('should throw ValidationError if invoice already exists', async () => {
      invoiceService.getOne.mockResolvedValue(new Invoice('1', mockInvoiceData));

      await expect(useCase.execute(mockInvoiceData, mockFile, mockExtension))
        .rejects
        .toThrow(ValidationError);

      expect(fileService.save).not.toHaveBeenCalled();
      expect(invoiceService.create).not.toHaveBeenCalled();
      expect(sendInvoiceUseCase.execute).not.toHaveBeenCalled();
    });

    it('should throw ValidationError if order does not exist', async () => {
      invoiceService.getOne.mockResolvedValue(null);
      orderLogService.getOne.mockResolvedValue(null);

      await expect(useCase.execute(mockInvoiceData, mockFile, mockExtension))
        .rejects
        .toThrow(ValidationError);

      expect(fileService.save).not.toHaveBeenCalled();
      expect(invoiceService.create).not.toHaveBeenCalled();
      expect(sendInvoiceUseCase.execute).not.toHaveBeenCalled();
    });
  });
});