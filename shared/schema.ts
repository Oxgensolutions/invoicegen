import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceNumber: text("invoice_number").notNull(),
  companyName: text("company_name").notNull(),
  companyEmail: text("company_email"),
  companyAddress: text("company_address"),
  companyLogo: text("company_logo"),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email"),
  customerAddress: text("customer_address"),
  invoiceDate: text("invoice_date").notNull(),
  dueDate: text("due_date").notNull(),
  lineItems: json("line_items").$type<LineItem[]>().notNull(),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }).notNull(),
  taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }).notNull(),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("USD"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const lineItemSchema = z.object({
  id: z.string(),
  description: z.string().min(1, "Description is required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  rate: z.number().min(0, "Rate must be non-negative"),
  amount: z.number(),
});

export type LineItem = z.infer<typeof lineItemSchema>;

export const insertInvoiceSchema = createInsertSchema(invoices).pick({
  invoiceNumber: true,
  companyName: true,
  companyEmail: true,
  companyAddress: true,
  companyLogo: true,
  customerName: true,
  customerEmail: true,
  customerAddress: true,
  invoiceDate: true,
  dueDate: true,
  lineItems: true,
  subtotal: true,
  taxRate: true,
  taxAmount: true,
  total: true,
  currency: true,
  notes: true,
}).extend({
  lineItems: z.array(lineItemSchema).min(1, "At least one line item is required"),
  taxRate: z.number().min(0).max(100),
});

export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;
