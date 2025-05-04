import { Invoice, InvoiceData } from '@api/invoice/domain/entities/invoice.entity';
import { Types } from 'mongoose';
import { InvoiceDocument } from '../schemas/invoice.schema';
import { InvoiceMongoDbMapper } from './invoice.mongodb.mapper';

describe('InvoiceMongoDbMapper', () => {
  describe('toDomain', () => {
    it('should map MongoDB document to domain entity', () => {
      const mockId = new Types.ObjectId();
      const mockDocument = {
        _id: mockId,
        externalRef: 'EXT-123',
        orderId: 'ORDER-123',
        path: '/path/to/invoice',
        sentAt: new Date('2025-01-01'),
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-01'),
      } as InvoiceDocument;

      const result = InvoiceMongoDbMapper.toDomain(mockDocument);

      expect(result).toBeInstanceOf(Invoice);
      expect(result).toEqual(
        expect.objectContaining({
          id: mockId.toString(),
          data: {
            externalRef: 'EXT-123',
            orderId: 'ORDER-123',
            path: '/path/to/invoice',
            sentAt: mockDocument.sentAt,
            createdAt: mockDocument.createdAt,
            updatedAt: mockDocument.updatedAt,
          }
        })
      );
    });
  });

  describe('fromDomain', () => {
    it('should map domain entity to MongoDB document', () => {
      const mockDate = new Date('2025-01-01');
      const domainData: InvoiceData = {
        externalRef: 'EXT-123',
        orderId: 'ORDER-123',
        path: '/path/to/invoice',
        createdAt: mockDate,
      };

      const result = InvoiceMongoDbMapper.fromDomain(domainData);

      expect(result).toEqual({
        externalRef: 'EXT-123',
        orderId: 'ORDER-123',
        path: '/path/to/invoice',
        createdAt: mockDate,
      });
    });
  });

  describe('fromQueryFilterDomain', () => {
    it('should create filter query with all fields', () => {
      const filter = {
        externalRef: 'EXT-123',
        orderId: 'ORDER-123',
      };

      const result = InvoiceMongoDbMapper.fromQueryFilterDomain(filter);

      expect(result).toEqual({
        externalRef: 'EXT-123',
        orderId: 'ORDER-123',
      });
    });

    it('should create filter query with partial fields', () => {
      const filter = {
        externalRef: 'EXT-123',
      };

      const result = InvoiceMongoDbMapper.fromQueryFilterDomain(filter);

      expect(result).toEqual({
        externalRef: 'EXT-123',
      });
    });

    it('should create empty filter query when no fields provided', () => {
      const filter = {};

      const result = InvoiceMongoDbMapper.fromQueryFilterDomain(filter);

      expect(result).toEqual({});
    });
  });
});