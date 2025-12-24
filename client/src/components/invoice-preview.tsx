import { Building } from "lucide-react";
import type { InvoiceData } from "@/pages/invoice-generator";

interface InvoicePreviewProps {
  data: InvoiceData;
}

const formatCurrency = (amount: number = 0, currency: string = "USD") => {
  const symbols: Record<string, string> = {
    USD: "$",
    EUR: "€",
    GBP: "£"
  };
  const symbol = symbols[currency] || "$";
  return `${symbol}${Number(amount).toFixed(2)}`;
};

const formatDate = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
};

export function InvoicePreview({ data }: InvoicePreviewProps) {
  const currency = data.currency || "USD";

  return (
    <div className="bg-white invoice-preview shadow-lg border border-gray-100">
      <div className="p-10">

        {/* Header */}
        <div className="grid grid-cols-2 gap-16 mb-20">

          {/* Logo + Company Name on Same Line */}
          <div className="flex items-center space-x-6 whitespace-nowrap">
            {data.companyLogo ? (
              <img
                src={data.companyLogo}
                alt="Company Logo"
                className="w-32 h-32 object-contain"
              />
            ) : (
              <div className="w-32 h-32 bg-gray-100 flex items-center justify-center">
                <Building className="text-gray-400" size={48} />
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-gray-900 leading-tight whitespace-nowrap">
                {data.companyName || "Your Company Name"}
              </h3>

              {data.companyEmail && (
                <p className="text-gray-600 text-sm">{data.companyEmail}</p>
              )}

              {data.companyAddress && (
                <div className="text-gray-600 text-sm whitespace-pre-line leading-relaxed">
                  {data.companyAddress}
                </div>
              )}
            </div>
          </div>

          {/* Invoice Metadata */}
          <div className="text-right space-y-6">
            <h1 className="text-7xl font-thin text-gray-900 tracking-wider">
              INVOICE
            </h1>

            <div className="space-y-3 text-sm">
              <div className="flex justify-end items-center gap-4">
                <span className="text-gray-500 uppercase tracking-wide">Invoice</span>
                <span className="font-mono bg-gray-900 text-white px-4 py-2 text-xs">
                  {data.invoiceNumber || "---"}
                </span>
              </div>

              <div className="flex justify-end items-center gap-4">
                <span className="text-gray-500 uppercase tracking-wide">Date</span>
                <span className="font-mono bg-gray-100 px-4 py-2 text-xs">
                  {formatDate(data.invoiceDate)}
                </span>
              </div>

              <div className="flex justify-end items-center gap-4">
                <span className="text-gray-500 uppercase tracking-wide">Due</span>
                <span className="font-mono bg-gray-100 px-4 py-2 text-xs">
                  {formatDate(data.dueDate)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bill To */}
        <div className="mb-16">
          <div className="space-y-1 mb-4">
            <h3 className="text-xs uppercase tracking-widest text-gray-400 font-medium">
              Bill To
            </h3>
            <div className="w-12 h-px bg-gray-900" />
          </div>

          <div className="space-y-2">
            <div className="text-2xl font-medium text-gray-900">
              {data.customerName || "Customer Name"}
            </div>

            {data.customerEmail && (
              <div className="text-gray-600 text-sm">{data.customerEmail}</div>
            )}

            {data.customerAddress && (
              <div className="text-gray-600 text-sm whitespace-pre-line leading-relaxed">
                {data.customerAddress}
              </div>
            )}
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-16">
          <div className="space-y-8">

            <div className="space-y-1">
              <h3 className="text-xs uppercase tracking-widest text-gray-400 font-medium">
                Items
              </h3>
              <div className="w-12 h-px bg-gray-900"></div>
            </div>

            <div className="overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="pb-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="pb-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
                      Qty
                    </th>
                    <th className="pb-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                      Rate
                    </th>
                    <th className="pb-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-28">
                      Amount
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {data.lineItems?.length ? (
                    data.lineItems.map((item) => (
                      <tr key={item.id} className="group hover:bg-gray-50 transition-colors">

                        {/* Description: SINGLE LINE FIX */}
                        <td className="py-6 text-sm text-gray-900 whitespace-nowrap">
                          {item.description || "Item description"}
                        </td>

                        <td className="py-6 text-sm text-gray-900 text-right font-mono">
                          {item.quantity}
                        </td>

                        <td className="py-6 text-sm text-gray-900 text-right font-mono">
                          {formatCurrency(item.rate, currency)}
                        </td>

                        <td className="py-6 text-sm font-semibold text-gray-900 text-right">
                          {formatCurrency(item.amount, currency)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-gray-400">
                        <p className="text-sm">No items added yet</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>
        </div>

        {/* Totals */}
        <div className="flex justify-end mb-16">
          <div className="w-80 space-y-6">
            <div className="space-y-4">

              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-sm text-gray-600">Subtotal</span>
                <span className="font-mono text-sm">
                  {formatCurrency(data.total, currency)}
                </span>
              </div>

              <div className="flex justify-between items-center py-4 border-b-2 border-gray-900">
                <span className="text-lg font-semibold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-gray-900">
                  {formatCurrency(data.total, currency)}
                </span>
              </div>

              <div className="flex justify-between items-center py-2">
                <span className="text-xs uppercase tracking-wide text-gray-400">
                  USDT Equivalent
                </span>
                <span className="font-mono text-sm bg-gray-900 text-white px-3 py-1">
                  {Number(data.total).toFixed(2)} USDT
                </span>
              </div>

            </div>
          </div>
        </div>

        {/* Notes */}
        {data.notes && (
          <div className="mt-20 pt-8 border-t border-gray-200">
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-xs uppercase tracking-widest text-gray-400 font-medium">
                  Payment Terms & Notes
                </h3>
                <div className="w-12 h-px bg-gray-900"></div>
              </div>

              <div className="text-sm text-gray-600 leading-relaxed whitespace-pre-line max-w-2xl">
                {data.notes}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
