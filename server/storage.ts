import { type Invoice, type InsertInvoice } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getInvoice(id: string): Promise<Invoice | undefined>;
  getAllInvoices(): Promise<Invoice[]>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: string, invoice: Partial<InsertInvoice>): Promise<Invoice | undefined>;
  deleteInvoice(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private invoices: Map<string, Invoice>;

  constructor() {
    this.invoices = new Map();
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    return this.invoices.get(id);
  }

  async getAllInvoices(): Promise<Invoice[]> {
    return Array.from(this.invoices.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const id = randomUUID();
    const invoice: Invoice = { 
      ...insertInvoice,
      companyEmail: insertInvoice.companyEmail || null,
      companyAddress: insertInvoice.companyAddress || null,
      companyLogo: insertInvoice.companyLogo || null,
      customerEmail: insertInvoice.customerEmail || null,
      customerAddress: insertInvoice.customerAddress || null,
      notes: insertInvoice.notes || null,
      currency: insertInvoice.currency || "USD",
      taxRate: insertInvoice.taxRate.toString(),
      id,
      createdAt: new Date()
    };
    this.invoices.set(id, invoice);
    return invoice;
  }

  async updateInvoice(id: string, updateData: Partial<InsertInvoice>): Promise<Invoice | undefined> {
    const existingInvoice = this.invoices.get(id);
    if (!existingInvoice) return undefined;

    const updatedInvoice: Invoice = {
      ...existingInvoice,
      ...updateData,
      companyEmail: updateData.companyEmail || existingInvoice.companyEmail,
      companyAddress: updateData.companyAddress || existingInvoice.companyAddress,
      companyLogo: updateData.companyLogo || existingInvoice.companyLogo,
      customerEmail: updateData.customerEmail || existingInvoice.customerEmail,
      customerAddress: updateData.customerAddress || existingInvoice.customerAddress,
      notes: updateData.notes || existingInvoice.notes,
      taxRate: updateData.taxRate ? updateData.taxRate.toString() : existingInvoice.taxRate,
    };
    this.invoices.set(id, updatedInvoice);
    return updatedInvoice;
  }

  async deleteInvoice(id: string): Promise<boolean> {
    return this.invoices.delete(id);
  }
}

export const storage = new MemStorage();
