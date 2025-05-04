import { Invoice } from '@api/invoice/domain/entities/invoice.entity';
import { InvoiceService } from '@api/invoice/domain/interfaces/invoice.interface';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Model, Types } from 'mongoose';
import { InvoiceDocument } from '../schemas/invoice.schema';
import { InvoiceMongoDbMapper } from './invoice.mongodb.mapper';
import { InvoiceMongoDbService } from './invoice.mongodb.service';

describe('InvoiceMongoDbService', () => {
  let service: InvoiceService;
  let model: Model<InvoiceDocument>;

  const mockInvoice = {
    _id: new Types.ObjectId(),
    externalRef: 'EXT-123',
    orderId: 'ORDER-123',
    path: '/path/to/invoice',
    sentAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockInvoiceModel = {
    create: jest.fn(),
    findOne: jest.fn().mockReturnThis(),
    find: jest.fn().mockReturnThis(),
    findOneAndUpdate: jest.fn(),
    lean: jest.fn(),
    countDocuments: jest.fn(),
    aggregate: jest.fn().mockReturnThis(),
    match: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    sort: jest.fn().mockReturnThis(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InvoiceMongoDbService,
        {
          provide: getModelToken('Invoice'),
          useValue: mockInvoiceModel,
        },
      ],
    }).compile();

    service = module.get<InvoiceService>(InvoiceMongoDbService);
    model = module.get<Model<InvoiceDocument>>(getModelToken('Invoice'));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new invoice', async () => {
      const invoiceData = {
        externalRef: 'EXT-123',
        orderId: 'ORDER-123',
        path: '/path/to/invoice',
      };

      mockInvoiceModel.create.mockResolvedValue(mockInvoice);

      const result = await service.create(invoiceData);

      expect(model.create).toHaveBeenCalledWith(
        InvoiceMongoDbMapper.fromDomain(invoiceData)
      );
      expect(result).toBeInstanceOf(Invoice);
      expect(result.id).toBe(mockInvoice._id.toString());
    });
  });

  describe('getOne', () => {
    it('should return an invoice when found', async () => {
      mockInvoiceModel.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockInvoice)
      });

      const result = await service.getOne('EXT-123', 'ORDER-123');

      expect(model.findOne).toHaveBeenCalledWith({
        externalRef: 'EXT-123',
        orderId: 'ORDER-123',
      });
      expect(result).toBeInstanceOf(Invoice);
      expect(result?.id).toBe(mockInvoice._id.toString());
    });

    it('should return null when invoice not found', async () => {
      mockInvoiceModel.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      const result = await service.getOne('NON-EXISTENT', 'NON-EXISTENT');

      expect(result).toBeUndefined();
    });
  });

  describe('find', () => {
    it('should return array of invoices matching filter', async () => {
      mockInvoiceModel.countDocuments.mockResolvedValue(1);
      mockInvoiceModel.aggregate.mockReturnValue({
        match: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue([mockInvoice])
      });

      const filter = { externalRef: 'EXT-123', page: 1, pageSize: 10 };
      const result = await service.get(filter);

      expect(result.getData()).toHaveLength(1);
      expect(result.getData()[0].id).toBe(mockInvoice._id.toString());
      expect(result.getPage()).toBe(1);
      expect(result.getSize()).toBe(10);
      expect(result.getTotal()).toBe(1);
      expect(model.aggregate).toHaveBeenCalled();
      expect(model.countDocuments).toHaveBeenCalled();
    });

    it('should return empty array when no invoices found', async () => {
      mockInvoiceModel.countDocuments.mockResolvedValue(0);
      mockInvoiceModel.aggregate.mockReturnValue({
        match: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue([])
      });

      const result = await service.get({ page: 1, pageSize: 10 });

      expect(result.getPage()).toBe(1);
      expect(result.getSize()).toBe(10);
      expect(result.getTotal()).toBe(0);
      expect(result.getData()).toHaveLength(0);
    });
  });

  describe('markAsSent', () => {
    it('should update invoice sentAt field', async () => {
      const externalRef = 'EXT-123';
      const orderId = '1234';

      mockInvoiceModel.findOneAndUpdate.mockResolvedValue({
        ...mockInvoice,
        sentAt: new Date(),
      });

      const result = await service.send(externalRef, orderId);

      expect(model.findOneAndUpdate).toHaveBeenCalledWith(
        { externalRef, orderId },
        { sentAt: expect.any(Date) },
        { new: true }
      );
      expect(result).toBeInstanceOf(Invoice);
      expect(result.getData().sentAt).toBeDefined();
    });

    it('should return null when invoice not found', async () => {
      mockInvoiceModel.findOneAndUpdate.mockResolvedValue(null);

      const result = await service.send('non-existent-id', '1234');

      expect(result).toBeUndefined();
    });
  });
});