import { useState, useEffect } from "react";
import { InvoiceForm } from "@/components/invoice-form";
import { InvoicePreview } from "@/components/invoice-preview";
import { Settings, UserCircle, FileText } from "lucide-react";
import { type LineItem } from "@shared/schema";
import { calculateInvoiceTotals } from "@/lib/calculations";

export interface InvoiceData {
  invoiceNumber: string;
  companyName: string;
  companyEmail: string;
  companyAddress: string;
  companyLogo?: string;
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  invoiceDate: string;
  dueDate: string;
  lineItems: LineItem[];
  taxRate: number;
  currency: string;
  notes: string;
  subtotal: number;
  taxAmount: number;
  total: number;
}

export default function InvoiceGenerator() {
  const [invoiceData, setInvoiceData] = useState<InvoiceData>({
    invoiceNumber: "INV-001",
    companyName: "",
    companyEmail: "",
    companyAddress: "",
    customerName: "",
    customerEmail: "",
    customerAddress: "",
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    lineItems: [],
    taxRate: 0,
    currency: "USD",
    notes: "",
    subtotal: 0,
    taxAmount: 0,
    total: 0,
  });

  // Recalculate totals whenever line items or tax rate changes
  useEffect(() => {
    const totals = calculateInvoiceTotals(invoiceData.lineItems, invoiceData.taxRate);
    setInvoiceData(prev => ({
      ...prev,
      ...totals
    }));
  }, [invoiceData.lineItems, invoiceData.taxRate]);

  const updateInvoiceData = (updates: Partial<InvoiceData>) => {
    setInvoiceData(prev => ({ ...prev, ...updates }));
  };

  return (
    <>
      {/* Header */}
      <header className="bg-white shadow-sm border-b print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <FileText className="text-white" size={16} />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">Invoice Generator</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-gray-500 hover:text-gray-700">
                <Settings size={20} />
              </button>
              <button className="text-gray-500 hover:text-gray-700">
                <UserCircle size={24} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          <InvoiceForm 
            data={invoiceData} 
            onUpdate={updateInvoiceData} 
          />
          <InvoicePreview data={invoiceData} />
        </div>
      </div>
    </>
  );
}
