import { OrderLog } from '@api/invoice/domain/entities/order-log.entity';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Model, Types } from 'mongoose';
import { ORDER_LOG_SCHEMA, OrderLogDocument } from '../schemas/order-log.schema';
import { OrderLogMongoDbService } from './order-log.mongodb.service';

describe('OrderLogMongoDbService', () => {
  let service: OrderLogMongoDbService;
  let model: Model<OrderLogDocument>;

  const mockOrderLog = {
    _id: new Types.ObjectId(),
    orderId: 'ORDER-123',
    status: 'COMPLETED',
  };

  const mockOrderLogModel = {
    findOneAndUpdate: jest.fn().mockReturnThis(),
    findOne: jest.fn().mockReturnThis(),
    lean: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderLogMongoDbService,
        {
          provide: getModelToken(ORDER_LOG_SCHEMA),
          useValue: mockOrderLogModel,
        },
      ],
    }).compile();

    service = module.get<OrderLogMongoDbService>(OrderLogMongoDbService);
    model = module.get<Model<OrderLogDocument>>(getModelToken(ORDER_LOG_SCHEMA));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('upsert', () => {
    it('should upsert order log', async () => {
      const orderData = {
        orderId: 'ORDER-123',
        status: 'COMPLETED',
      };

      mockOrderLogModel.findOneAndUpdate.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockOrderLog),
      });

      const result = await service.upsert(orderData);

      expect(model.findOneAndUpdate).toHaveBeenCalledWith(
        { orderId: orderData.orderId },
        { status: orderData.status },
        { upsert: true, new: true }
      );
      expect(result).toBeInstanceOf(OrderLog);
      expect(result.id).toBe(mockOrderLog._id.toString());
      expect(result.getData().orderId).toBe(orderData.orderId);
      expect(result.getData().status).toBe(orderData.status);
    });
  });

  describe('getOne', () => {
    it('should return order log when found', async () => {
      mockOrderLogModel.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockOrderLog),
      });

      const result = await service.getOne('ORDER-123', 'COMPLETED');

      expect(model.findOne).toHaveBeenCalledWith({
        orderId: 'ORDER-123',
        status: 'COMPLETED',
      });
      expect(result).toBeInstanceOf(OrderLog);
      expect(result?.id).toBe(mockOrderLog._id.toString());
    });

    it('should return undefined when order log not found', async () => {
      mockOrderLogModel.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null),
      });

      const result = await service.getOne('NON-EXISTENT');

      expect(result).toBeUndefined();
    });

    it('should apply partial filters', async () => {
      mockOrderLogModel.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockOrderLog),
      });

      await service.getOne('ORDER-123');

      expect(model.findOne).toHaveBeenCalledWith({
        orderId: 'ORDER-123',
      });
    });
  });
});