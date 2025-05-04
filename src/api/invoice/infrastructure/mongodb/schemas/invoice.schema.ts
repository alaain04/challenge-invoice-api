import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument, Model } from 'mongoose';

@Schema({
  timestamps: true,
  versionKey: false,
})
export class Invoice {
  @Prop()
  externalRef: string;

  @Prop()
  orderId: string;

  @Prop()
  path: string;

  @Prop()
  sentAt?: Date;

  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;
}

export type InvoiceDocument = HydratedDocument<Invoice>;

export const InvoiceSchema = SchemaFactory.createForClass(Invoice);

export type InvoiceModel = Model<InvoiceDocument>;

export const INVOICE_SCHEMA = Invoice.name;

InvoiceSchema
  .index({ externalRef: 1 })
  .index({ externalRef: 1, orderId: 1 }, { unique: true })
