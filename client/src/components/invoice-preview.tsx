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
    <div className="bg-white border border-gray-300 invoice-preview">
      <div className="p-8">
        {/* Header */}
        <div className="flex justify-between items-start mb-12 pb-6 border-b-2 border-gray-800">
          <div className="flex items-start space-x-6">
            {data.companyLogo ? (
              <img 
                src={data.companyLogo} 
                alt="Company Logo" 
                className="w-40 h-40 object-contain border border-gray-300"
              />
            ) : (
              <div className="w-40 h-40 border border-gray-300 flex items-center justify-center bg-gray-50">
                <Building className="text-gray-400" size={56} />
              </div>
            )}
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                {data.companyName || "Your Company Name"}
              </h3>
              {data.companyEmail && (
                <p className="text-gray-700 mb-2">{data.companyEmail}</p>
              )}
              {data.companyAddress && (
                <div className="text-gray-600 text-sm whitespace-pre-line leading-relaxed">
                  {data.companyAddress}
                </div>
              )}
            </div>
          </div>
          <div className="text-right">
            <h1 className="text-5xl font-bold text-gray-900 mb-6 tracking-wide">INVOICE</h1>
            <div className="space-y-2">
              <div className="flex justify-end items-center">
                <span className="font-semibold text-gray-700 mr-4 w-20 text-right">Invoice #:</span> 
                <span className="font-mono border border-gray-300 px-3 py-1 bg-gray-50">{data.invoiceNumber}</span>
              </div>
              <div className="flex justify-end items-center">
                <span className="font-semibold text-gray-700 mr-4 w-20 text-right">Date:</span> 
                <span className="font-mono border border-gray-300 px-3 py-1 bg-gray-50">{formatDate(data.invoiceDate)}</span>
              </div>
              <div className="flex justify-end items-center">
                <span className="font-semibold text-gray-700 mr-4 w-20 text-right">Due Date:</span> 
                <span className="font-mono border border-gray-300 px-3 py-1 bg-gray-50">{formatDate(data.dueDate)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bill To Section */}
        <div className="mb-10">
          <div className="border border-gray-300 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-300 pb-2">
              Bill To
            </h3>
            <div className="space-y-2">
              <div className="font-bold text-lg text-gray-900">
                {data.customerName || "Customer Name"}
              </div>
              {data.customerEmail && (
                <div className="text-gray-700 font-medium">{data.customerEmail}</div>
              )}
              {data.customerAddress && (
                <div className="text-gray-600 whitespace-pre-line leading-relaxed">
                  {data.customerAddress}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Invoice Items Table */}
        <div className="mb-10">
          <div className="border border-gray-300">
            <div className="border-b border-gray-300 px-6 py-3 bg-gray-50">
              <h3 className="text-lg font-bold text-gray-900">
                Invoice Items
              </h3>
            </div>
            <table className="w-full">
              <thead className="bg-gray-800">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider border-r border-gray-600">Description</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white uppercase tracking-wider w-20 border-r border-gray-600">Qty</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white uppercase tracking-wider w-24 border-r border-gray-600">Rate</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white uppercase tracking-wider w-28">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-300">
                {data.lineItems.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                      <p className="text-lg font-medium">No items added yet</p>
                    </td>
                  </tr>
                ) : (
                  data.lineItems.map((item, index) => (
                    <tr key={item.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900 border-r border-gray-300">
                        {item.description || "Item description"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 text-right font-medium border-r border-gray-300">
                        {item.quantity}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 text-right font-mono border-r border-gray-300">
                        {formatCurrency(item.rate, data.currency)}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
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
        <div className="flex justify-end mb-10">
          <div className="w-80">
            <div className="border-2 border-gray-800 bg-gray-800 text-white">
              <div className="p-6">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-bold uppercase tracking-wider">Invoice Total</h3>
                </div>
                <div className="border border-gray-600 bg-white text-gray-900 p-4">
                  <div className="flex justify-between items-center mb-3 pb-3 border-b border-gray-300">
                    <span className="text-lg font-bold">Total Amount:</span>
                    <span className="text-2xl font-bold">
                      {formatCurrency(data.total, data.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium">USDT Equivalent:</span>
                    <div className="border border-gray-300 px-3 py-1 bg-gray-50">
                      <span className="font-mono font-bold">
                        {data.total.toFixed(2)} USDT
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Terms & Notes */}
        {data.notes && (
          <div className="border-t-2 border-gray-300 pt-8">
            <div className="border border-gray-300 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-300 pb-2">
                Payment Terms & Notes
              </h3>
              <div className="text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 p-4 border border-gray-300">
                {data.notes}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
