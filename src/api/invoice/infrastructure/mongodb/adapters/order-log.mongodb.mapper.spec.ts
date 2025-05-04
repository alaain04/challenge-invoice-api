import { OrderLog, OrderLogData } from '@api/invoice/domain/entities/order-log.entity';
import { Types } from 'mongoose';
import { OrderLogDocument } from '../schemas/order-log.schema';
import { OrderLogMongoDbMapper } from './order-log.mongodb.mapper';

describe('OrderLogMongoDbMapper', () => {
  describe('toDomain', () => {
    it('should map MongoDB document to domain entity', () => {
      const mockId = new Types.ObjectId();
      const mockDocument = {
        _id: mockId,
        orderId: 'ORDER-123',
        status: 'COMPLETED',
      } as OrderLogDocument;

      const result = OrderLogMongoDbMapper.toDomain(mockDocument);

      expect(result).toBeInstanceOf(OrderLog);
      expect(result).toEqual(
        expect.objectContaining({
          id: mockId.toString(),
          data: {
            orderId: 'ORDER-123',
            status: 'COMPLETED',
          }
        })
      );
    });
  });

  describe('fromDomain', () => {
    it('should map domain entity to MongoDB document', () => {
      const domainData: OrderLogData = {
        orderId: 'ORDER-123',
        status: 'COMPLETED',
      };

      const result = OrderLogMongoDbMapper.fromDomain(domainData);

      expect(result).toEqual({
        orderId: 'ORDER-123',
        status: 'COMPLETED',
      });
    });
  });

  describe('fromQueryFilterDomain', () => {
    it('should create filter query with all fields', () => {
      const result = OrderLogMongoDbMapper.fromQueryFilterDomain('ORDER-123', 'COMPLETED');

      expect(result).toEqual({
        orderId: 'ORDER-123',
        status: 'COMPLETED',
      });
    });

    it('should create filter query with only orderId', () => {
      const result = OrderLogMongoDbMapper.fromQueryFilterDomain('ORDER-123');

      expect(result).toEqual({
        orderId: 'ORDER-123',
      });
    });

    it('should create filter query with only status', () => {
      const result = OrderLogMongoDbMapper.fromQueryFilterDomain(undefined, 'COMPLETED');

      expect(result).toEqual({
        status: 'COMPLETED',
      });
    });

    it('should create empty filter query when no fields provided', () => {
      const result = OrderLogMongoDbMapper.fromQueryFilterDomain();

      expect(result).toEqual({});
    });
  });
});