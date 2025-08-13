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
    <div className="bg-white border-2 border-gray-900 invoice-preview">
      <div className="p-10">
        {/* Header */}
        <div className="flex justify-between items-start mb-16 pb-8 border-b-4 border-gray-900">
          <div className="flex items-start space-x-8">
            {data.companyLogo ? (
              <img 
                src={data.companyLogo} 
                alt="Company Logo" 
                className="w-40 h-40 object-contain border-2 border-gray-900"
              />
            ) : (
              <div className="w-40 h-40 border-2 border-gray-900 flex items-center justify-center bg-white">
                <Building className="text-gray-900" size={64} />
              </div>
            )}
            <div className="space-y-3">
              <h3 className="text-3xl font-black text-gray-900 tracking-tight">
                {data.companyName || "Your Company Name"}
              </h3>
              {data.companyEmail && (
                <p className="text-gray-800 font-medium text-lg">{data.companyEmail}</p>
              )}
              {data.companyAddress && (
                <div className="text-gray-700 whitespace-pre-line leading-relaxed font-medium">
                  {data.companyAddress}
                </div>
              )}
            </div>
          </div>
          <div className="text-right">
            <h1 className="text-6xl font-black text-gray-900 mb-8 tracking-tighter">INVOICE</h1>
            <div className="space-y-3">
              <div className="flex justify-end items-center">
                <span className="font-bold text-gray-900 mr-6 w-24 text-right">Invoice #:</span> 
                <span className="font-mono border-2 border-gray-900 px-4 py-2 bg-white font-bold">{data.invoiceNumber}</span>
              </div>
              <div className="flex justify-end items-center">
                <span className="font-bold text-gray-900 mr-6 w-24 text-right">Date:</span> 
                <span className="font-mono border-2 border-gray-900 px-4 py-2 bg-white font-bold">{formatDate(data.invoiceDate)}</span>
              </div>
              <div className="flex justify-end items-center">
                <span className="font-bold text-gray-900 mr-6 w-24 text-right">Due Date:</span> 
                <span className="font-mono border-2 border-gray-900 px-4 py-2 bg-white font-bold">{formatDate(data.dueDate)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bill To Section */}
        <div className="mb-12">
          <div className="border-2 border-gray-900 p-8 bg-gray-50">
            <h3 className="text-2xl font-black text-gray-900 mb-6 pb-3 border-b-2 border-gray-900 uppercase tracking-wide">
              Bill To
            </h3>
            <div className="space-y-3">
              <div className="font-black text-2xl text-gray-900">
                {data.customerName || "Customer Name"}
              </div>
              {data.customerEmail && (
                <div className="text-gray-800 font-bold text-lg">{data.customerEmail}</div>
              )}
              {data.customerAddress && (
                <div className="text-gray-700 whitespace-pre-line leading-relaxed font-medium">
                  {data.customerAddress}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Invoice Items Table */}
        <div className="mb-12">
          <div className="border-2 border-gray-900 bg-white">
            <div className="bg-gray-900 px-8 py-4">
              <h3 className="text-xl font-black text-white uppercase tracking-wider">
                Invoice Items
              </h3>
            </div>
            <table className="w-full">
              <thead className="bg-gray-900">
                <tr>
                  <th className="px-8 py-5 text-left text-sm font-black text-white uppercase tracking-wider border-r-2 border-gray-700">Description</th>
                  <th className="px-8 py-5 text-right text-sm font-black text-white uppercase tracking-wider w-20 border-r-2 border-gray-700">Qty</th>
                  <th className="px-8 py-5 text-right text-sm font-black text-white uppercase tracking-wider w-24 border-r-2 border-gray-700">Rate</th>
                  <th className="px-8 py-5 text-right text-sm font-black text-white uppercase tracking-wider w-28">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-gray-900">
                {data.lineItems.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-8 py-16 text-center text-gray-700">
                      <p className="text-xl font-bold">No items added yet</p>
                    </td>
                  </tr>
                ) : (
                  data.lineItems.map((item, index) => (
                    <tr key={item.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-8 py-6 text-base font-bold text-gray-900 border-r-2 border-gray-900">
                        {item.description || "Item description"}
                      </td>
                      <td className="px-8 py-6 text-base text-gray-900 text-right font-black border-r-2 border-gray-900">
                        {item.quantity}
                      </td>
                      <td className="px-8 py-6 text-base text-gray-900 text-right font-mono font-bold border-r-2 border-gray-900">
                        {formatCurrency(item.rate, data.currency)}
                      </td>
                      <td className="px-8 py-6 text-base font-black text-gray-900 text-right">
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
        <div className="flex justify-end mb-12">
          <div className="w-96">
            <div className="border-4 border-gray-900 bg-gray-900 text-white">
              <div className="p-8">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-black uppercase tracking-wider">Invoice Total</h3>
                </div>
                <div className="border-2 border-gray-900 bg-white text-gray-900 p-6">
                  <div className="flex justify-between items-center mb-4 pb-4 border-b-2 border-gray-900">
                    <span className="text-xl font-black">Total Amount:</span>
                    <span className="text-3xl font-black">
                      {formatCurrency(data.total, data.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-bold">USDT Equivalent:</span>
                    <div className="border-2 border-gray-900 px-4 py-2 bg-gray-50">
                      <span className="font-mono font-black text-lg">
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
          <div className="border-t-4 border-gray-900 pt-12">
            <div className="border-2 border-gray-900 p-8 bg-gray-50">
              <h3 className="text-2xl font-black text-gray-900 mb-6 pb-3 border-b-2 border-gray-900 uppercase tracking-wide">
                Payment Terms & Notes
              </h3>
              <div className="text-gray-800 leading-relaxed whitespace-pre-line bg-white p-6 border-2 border-gray-900 font-medium">
                {data.notes}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
