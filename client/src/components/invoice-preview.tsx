import { Building } from "lucide-react";
import { type InvoiceData } from "@/pages/invoice-generator";

interface InvoicePreviewProps {
  data: InvoiceData;
}

const formatCurrency = (amount: number, currency: string = "USD") => {
  const symbols: Record<string, string> = {
    USD: "$",
    EUR: "€", 
    GBP: "£"
  };
  return `${symbols[currency] || "$"}${amount.toFixed(2)}`;
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long", 
    day: "numeric"
  });
};

export function InvoicePreview({ data }: InvoicePreviewProps) {
  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 invoice-preview">
      <div className="p-8">
        {/* Invoice Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            {data.companyLogo ? (
              <img 
                src={data.companyLogo} 
                alt="Company Logo" 
                className="w-16 h-16 object-contain mb-4"
              />
            ) : (
              <div className="w-16 h-16 bg-primary-600 rounded-lg flex items-center justify-center mb-4">
                <Building className="text-white" size={24} />
              </div>
            )}
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                {data.companyName || "Your Company Name"}
              </h3>
              {data.companyEmail && (
                <p className="text-gray-600">{data.companyEmail}</p>
              )}
              {data.companyAddress && (
                <div className="text-gray-600 text-sm mt-1 whitespace-pre-line">
                  {data.companyAddress}
                </div>
              )}
            </div>
          </div>
          <div className="text-right">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">INVOICE</h1>
            <div className="text-gray-600">
              <div className="mb-1">
                <span className="font-medium">Invoice #:</span> 
                <span className="ml-1">{data.invoiceNumber}</span>
              </div>
              <div className="mb-1">
                <span className="font-medium">Date:</span> 
                <span className="ml-1">{formatDate(data.invoiceDate)}</span>
              </div>
              <div>
                <span className="font-medium">Due Date:</span> 
                <span className="ml-1">{formatDate(data.dueDate)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bill To Section */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Bill To:</h3>
          <div className="text-gray-700">
            <div className="font-medium text-gray-900">
              {data.customerName || "Customer Name"}
            </div>
            {data.customerEmail && (
              <div>{data.customerEmail}</div>
            )}
            {data.customerAddress && (
              <div className="mt-1 text-sm whitespace-pre-line">
                {data.customerAddress}
              </div>
            )}
          </div>
        </div>

        {/* Invoice Items Table */}
        <div className="mb-8">
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Description</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-900 w-20">Qty</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-900 w-24">Rate</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-900 w-28">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.lineItems.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                      No items added yet
                    </td>
                  </tr>
                ) : (
                  data.lineItems.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-4 text-sm text-gray-900">
                        {item.description || "Item description"}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600 text-right">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600 text-right">
                        {formatCurrency(item.rate, data.currency)}
                      </td>
                      <td className="px-4 py-4 text-sm font-medium text-gray-900 text-right">
                        {formatCurrency(item.amount, data.currency)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Invoice Totals */}
        <div className="flex justify-end mb-8">
          <div className="w-80">
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium text-gray-900">
                    {formatCurrency(data.subtotal, data.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax ({data.taxRate}%):</span>
                  <span className="font-medium text-gray-900">
                    {formatCurrency(data.taxAmount, data.currency)}
                  </span>
                </div>
                <div className="border-t border-gray-300 pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">Total:</span>
                    <span className="text-lg font-bold text-primary-600">
                      {formatCurrency(data.total, data.currency)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Terms & Notes */}
        {data.notes && (
          <div className="border-t border-gray-200 pt-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Payment Terms & Notes</h3>
            <div className="text-sm text-gray-600 whitespace-pre-line">
              {data.notes}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
