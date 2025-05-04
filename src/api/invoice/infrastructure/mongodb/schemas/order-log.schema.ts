import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument, Model } from 'mongoose';

@Schema({
  timestamps: true,
  versionKey: false,
})
export class OrderLog {
  @Prop()
  orderId: string;

  @Prop()
  status: string;
}

export type OrderLogDocument = HydratedDocument<OrderLog>;

export const OrderLogSchema = SchemaFactory.createForClass(OrderLog);

export type OrderLogModel = Model<OrderLogDocument>;

export const ORDER_LOG_SCHEMA = OrderLog.name;

OrderLogSchema
  .index({ orderId: 1 }, { unique: true });
