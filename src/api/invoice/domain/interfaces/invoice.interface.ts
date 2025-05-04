import { Page } from '@libs/api-utils/domain/page.entity';
import { Invoice, InvoiceData } from '../entities/invoice.entity';

export const INVOICE_SERVICE = Symbol('INVOICE_SERVICE');

type PageFilter = {
  page: number;
  pageSize: number;
};

export type InvoiceFilter = PageFilter & {
  orderId?: string;
  externalRef?: string;
};

export interface InvoiceService {
  get(filter: InvoiceFilter): Promise<Page<Invoice>>;
  getByOrderId(orderId: string): Promise<Invoice | undefined>;
  getOne(externalRef: string, orderId: string): Promise<Invoice | undefined>;
  create(invoice: InvoiceData): Promise<Invoice>;
  send(externalRef: string, orderId: string): Promise<Invoice>;
}
