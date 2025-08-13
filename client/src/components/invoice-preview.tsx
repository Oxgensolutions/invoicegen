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
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 invoice-preview overflow-hidden">
      {/* Header with gradient background */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 p-8 text-white">
        <div className="flex justify-between items-start">
          <div className="flex items-center space-x-6">
            {data.companyLogo ? (
              <img 
                src={data.companyLogo} 
                alt="Company Logo" 
                className="w-40 h-40 object-contain bg-white/10 rounded-2xl p-3 backdrop-blur-sm"
              />
            ) : (
              <div className="w-40 h-40 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <Building className="text-white" size={56} />
              </div>
            )}
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">
                {data.companyName || "Your Company Name"}
              </h3>
              {data.companyEmail && (
                <p className="text-white/80 mb-1">{data.companyEmail}</p>
              )}
              {data.companyAddress && (
                <div className="text-white/70 text-sm whitespace-pre-line">
                  {data.companyAddress}
                </div>
              )}
            </div>
          </div>
          <div className="text-right">
            <h1 className="text-5xl font-black text-white mb-4 tracking-tight">INVOICE</h1>
            <div className="text-white/90 space-y-2">
              <div className="flex justify-end items-center">
                <span className="font-medium text-white/70 mr-3">Invoice #:</span> 
                <span className="font-mono bg-white/10 px-3 py-1 rounded-lg">{data.invoiceNumber}</span>
              </div>
              <div className="flex justify-end items-center">
                <span className="font-medium text-white/70 mr-3">Date:</span> 
                <span className="font-mono bg-white/10 px-3 py-1 rounded-lg">{formatDate(data.invoiceDate)}</span>
              </div>
              <div className="flex justify-end items-center">
                <span className="font-medium text-white/70 mr-3">Due Date:</span> 
                <span className="font-mono bg-white/10 px-3 py-1 rounded-lg">{formatDate(data.dueDate)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-8">

        {/* Bill To Section */}
        <div className="mb-10">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-6 border-l-4 border-primary-500">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <div className="w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
              Bill To
            </h3>
            <div className="text-gray-700 space-y-2">
              <div className="font-semibold text-xl text-gray-900">
                {data.customerName || "Customer Name"}
              </div>
              {data.customerEmail && (
                <div className="text-primary-600 font-medium">{data.customerEmail}</div>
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
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-primary-50 to-primary-100 px-6 py-4 border-b border-primary-200">
              <h3 className="text-lg font-bold text-primary-800 flex items-center">
                <div className="w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
                Invoice Items
              </h3>
            </div>
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-800 to-gray-900">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wider">Description</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white uppercase tracking-wider w-20">Qty</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white uppercase tracking-wider w-24">Rate</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white uppercase tracking-wider w-28">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.lineItems.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                          <Building className="text-gray-400" size={24} />
                        </div>
                        <p className="text-lg font-medium">No items added yet</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  data.lineItems.map((item, index) => (
                    <tr key={item.id} className={`hover:bg-gray-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                      <td className="px-6 py-5 text-sm font-medium text-gray-900">
                        {item.description || "Item description"}
                      </td>
                      <td className="px-6 py-5 text-sm text-gray-700 text-right font-medium">
                        <span className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-xs font-bold">
                          {item.quantity}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-sm text-gray-700 text-right font-mono">
                        {formatCurrency(item.rate, data.currency)}
                      </td>
                      <td className="px-6 py-5 text-sm font-bold text-primary-600 text-right">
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
          <div className="w-96">
            <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-8 text-white shadow-2xl">
              <div className="space-y-4">
                <div className="text-center mb-6">
                  <h3 className="text-lg font-bold text-white/90 uppercase tracking-wider">Invoice Total</h3>
                </div>
                <div className="bg-white/10 rounded-xl p-6 backdrop-blur-sm">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-xl font-bold text-white">Total Amount:</span>
                    <span className="text-3xl font-black text-white">
                      {formatCurrency(data.total, data.currency)}
                    </span>
                  </div>
                  <div className="border-t border-white/20 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-white/80 font-medium">USDT Equivalent:</span>
                      <div className="bg-white/20 px-4 py-2 rounded-lg">
                        <span className="font-mono font-bold text-white text-lg">
                          {data.total.toFixed(2)} USDT
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Terms & Notes */}
        {data.notes && (
          <div className="border-t-2 border-gray-100 pt-8">
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-6 border-l-4 border-amber-400">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                <div className="w-2 h-2 bg-amber-500 rounded-full mr-3"></div>
                Payment Terms & Notes
              </h3>
              <div className="text-gray-700 leading-relaxed whitespace-pre-line bg-white rounded-lg p-4 shadow-sm">
                {data.notes}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
