import { type LineItem } from "@shared/schema";

export interface InvoiceTotals {
  subtotal: number;
  taxAmount: number;
  total: number;
}

export function calculateInvoiceTotals(lineItems: LineItem[]): InvoiceTotals {
  const subtotal = lineItems.reduce((sum, item) => sum + item.amount, 0);
  const total = subtotal;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    taxAmount: 0,
    total: Math.round(total * 100) / 100,
  };
}

export function calculateLineItemAmount(quantity: number, rate: number): number {
  return Math.round(quantity * rate * 100) / 100;
}
