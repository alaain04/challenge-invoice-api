import { Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Invoice } from '../domain/entities/invoice.entity';
import { OrderLog } from '../domain/entities/order-log.entity';
import { INVOICE_SERVICE } from '../domain/interfaces/invoice.interface';
import { ORDER_LOG_SERVICE } from '../domain/interfaces/order.interface';
import { SendInvoiceUseCase } from './send-invoice.use-case';

describe('SendInvoiceUseCase', () => {
  let useCase: SendInvoiceUseCase;
  let invoiceService: jest.Mocked<any>;
  let orderLogService: jest.Mocked<any>;
  let loggerSpy: jest.SpyInstance;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SendInvoiceUseCase,
        {
          provide: INVOICE_SERVICE,
          useValue: {
            getByOrderId: jest.fn(),
            send: jest.fn(),
          },
        },
        {
          provide: ORDER_LOG_SERVICE,
          useValue: {
            getOne: jest.fn(),
          },
        },
      ],
    }).compile();

    useCase = module.get<SendInvoiceUseCase>(SendInvoiceUseCase);
    invoiceService = module.get(INVOICE_SERVICE);
    orderLogService = module.get(ORDER_LOG_SERVICE);
    loggerSpy = jest.spyOn(Logger.prototype, 'debug');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const mockInvoiceData = {
    externalRef: 'INV-123',
    orderId: 'ORDER-123',
  };

  describe('execute', () => {
    it('should send invoice when order is shipped and both invoice and orderLog are provided', async () => {
      const mockInvoice = new Invoice('1', mockInvoiceData);
      const mockOrderLog = new OrderLog('1', {
        orderId: 'ORDER-123',
        status: 'SHIPPED'
      });

      await useCase.execute({ invoice: mockInvoice, orderLog: mockOrderLog });

      expect(invoiceService.send).toHaveBeenCalledWith(
        mockInvoiceData.externalRef,
        mockInvoiceData.orderId
      );
      expect(loggerSpy).toHaveBeenCalledWith(
        `Invoice ${mockInvoiceData.externalRef} successfully sent for orderId: ${mockInvoiceData.orderId}`
      );
    });

    it('should not send invoice when order is not shipped', async () => {
      const mockInvoice = new Invoice('1', mockInvoiceData);
      const mockOrderLog = new OrderLog('1', {
        orderId: 'ORDER-123',
        status: 'PENDING'
      });

      await useCase.execute({ invoice: mockInvoice, orderLog: mockOrderLog });

      expect(invoiceService.send).not.toHaveBeenCalled();
    });

    it('should fetch orderLog if not provided and send invoice', async () => {
      const mockInvoice = new Invoice('1', mockInvoiceData);
      const mockOrderLog = new OrderLog('1', {
        orderId: 'ORDER-123',
        status: 'SHIPPED'
      });

      orderLogService.getOne.mockResolvedValue(mockOrderLog);

      await useCase.execute({ invoice: mockInvoice });

      expect(orderLogService.getOne).toHaveBeenCalledWith(mockInvoiceData.orderId);
      expect(invoiceService.send).toHaveBeenCalledWith(
        mockInvoiceData.externalRef,
        mockInvoiceData.orderId
      );
    });

    it('should fetch invoice if not provided and send it', async () => {
      const mockInvoice = new Invoice('1', mockInvoiceData);
      const mockOrderLog = new OrderLog('1', {
        orderId: 'ORDER-123',
        status: 'SHIPPED'
      });

      invoiceService.getByOrderId.mockResolvedValue(mockInvoice);

      await useCase.execute({ orderLog: mockOrderLog });

      expect(invoiceService.getByOrderId).toHaveBeenCalledWith(mockOrderLog.getData().orderId);
      expect(invoiceService.send).toHaveBeenCalledWith(
        mockInvoiceData.externalRef,
        mockInvoiceData.orderId
      );
    });

    it('should log and return when orderLog is not found', async () => {
      const mockInvoice = new Invoice('1', mockInvoiceData);

      orderLogService.getOne.mockResolvedValue(null);

      await useCase.execute({ invoice: mockInvoice });

      expect(loggerSpy).toHaveBeenCalledWith(
        `OrderLog not found for invoice: ${mockInvoiceData.externalRef}`
      );
      expect(invoiceService.send).not.toHaveBeenCalled();
    });

    it('should log and return when invoice is not found', async () => {
      const mockOrderLog = new OrderLog('1', {
        orderId: 'ORDER-123',
        status: 'SHIPPED'
      });

      invoiceService.getByOrderId.mockResolvedValue(null);

      await useCase.execute({ orderLog: mockOrderLog });

      expect(loggerSpy).toHaveBeenCalledWith(
        `Invoice not found for orderId: ${mockOrderLog.getData().orderId}`
      );
      expect(invoiceService.send).not.toHaveBeenCalled();
    });
  });
});