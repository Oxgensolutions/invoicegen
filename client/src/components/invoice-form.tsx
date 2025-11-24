import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineItemComponent } from "@/components/line-item";
import { generatePDF, printPDF } from "@/lib/pdf-generator";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Upload, Download, Printer, Save, Plus } from "lucide-react";
import { type InvoiceData } from "@/pages/invoice-generator";
import { type LineItem } from "@shared/schema";
import { nanoid } from "nanoid";

interface InvoiceFormProps {
  data: InvoiceData;
  onUpdate: (updates: Partial<InvoiceData>) => void;
}

export function InvoiceForm({ data, onUpdate }: InvoiceFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const saveInvoiceMutation = useMutation({
    mutationFn: async (invoiceData: InvoiceData) => {
      const response = await apiRequest("POST", "/api/invoices", {
        ...invoiceData,
        subtotal: data.subtotal.toString(),
        taxAmount: data.taxAmount.toString(),
        total: data.total.toString(),
        taxRate: data.taxRate,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      toast({
        title: "Success",
        description: "Invoice saved successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save invoice",
        variant: "destructive",
      });
    },
  });

  const uploadLogoMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('logo', file);
      const response = await fetch('/api/upload-logo', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      return response.json();
    },
    onSuccess: (data) => {
      onUpdate({ companyLogo: data.logoUrl });
      toast({
        title: "Success",
        description: "Logo uploaded successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to upload logo",
        variant: "destructive",
      });
    },
  });

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadLogoMutation.mutate(file);
    }
  };

  const addLineItem = () => {
    const newItem: LineItem = {
      id: nanoid(),
      description: "",
      quantity: 1,
      rate: 0,
      amount: 0,
    };
    onUpdate({
      lineItems: [...data.lineItems, newItem],
    });
  };

  const updateLineItem = (index: number, updates: Partial<LineItem>) => {
    const updatedItems = [...data.lineItems];
    updatedItems[index] = { ...updatedItems[index], ...updates };
    
    // Calculate amount
    if (updates.quantity !== undefined || updates.rate !== undefined) {
      const quantity = updates.quantity ?? updatedItems[index].quantity;
      const rate = updates.rate ?? updatedItems[index].rate;
      updatedItems[index].amount = quantity * rate;
    }
    
    onUpdate({ lineItems: updatedItems });
  };

  const removeLineItem = (index: number) => {
    const updatedItems = data.lineItems.filter((_, i) => i !== index);
    onUpdate({ lineItems: updatedItems });
  };

  const handleDownloadPDF = async () => {
    setIsLoading(true);
    try {
      await generatePDF(data);
      toast({
        title: "Success",
        description: "PDF generated successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate PDF",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = async () => {
    setIsLoading(true);
    try {
      await printPDF(data);
      toast({
        title: "Success",
        description: "PDF ready to print",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate PDF for printing",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = () => {
    saveInvoiceMutation.mutate(data);
  };

  return (
    <div className="space-y-6 print:hidden">
      {/* Company Information */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Company Information</CardTitle>
            <label htmlFor="logo-upload" className="text-sm text-primary-600 hover:text-primary-700 font-medium cursor-pointer">
              <Upload size={16} className="inline mr-1" />
              Upload Logo
              <input
                id="logo-upload"
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="companyName">Company Name</Label>
              <Input
                id="companyName"
                value={data.companyName}
                onChange={(e) => onUpdate({ companyName: e.target.value })}
                placeholder="Your Company Name"
              />
            </div>
            <div>
              <Label htmlFor="companyEmail">Email</Label>
              <Input
                id="companyEmail"
                type="email"
                value={data.companyEmail}
                onChange={(e) => onUpdate({ companyEmail: e.target.value })}
                placeholder="company@example.com"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="companyAddress">Address</Label>
              <Textarea
                id="companyAddress"
                value={data.companyAddress}
                onChange={(e) => onUpdate({ companyAddress: e.target.value })}
                placeholder="Company address..."
                rows={3}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Invoice Details */}
      <Card>
        <CardHeader>
          <CardTitle>Invoice Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="invoiceNumber">Invoice Number</Label>
              <Input
                id="invoiceNumber"
                value={data.invoiceNumber}
                onChange={(e) => onUpdate({ invoiceNumber: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="invoiceDate">Invoice Date</Label>
              <Input
                id="invoiceDate"
                type="date"
                value={data.invoiceDate}
                onChange={(e) => onUpdate({ invoiceDate: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                value={data.dueDate}
                onChange={(e) => onUpdate({ dueDate: e.target.value })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Customer Information */}
      <Card>
        <CardHeader>
          <CardTitle>Bill To</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="customerName">Customer Name</Label>
              <Input
                id="customerName"
                value={data.customerName}
                onChange={(e) => onUpdate({ customerName: e.target.value })}
                placeholder="Customer name"
              />
            </div>
            <div>
              <Label htmlFor="customerEmail">Email</Label>
              <Input
                id="customerEmail"
                type="email"
                value={data.customerEmail}
                onChange={(e) => onUpdate({ customerEmail: e.target.value })}
                placeholder="customer@example.com"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="customerAddress">Address</Label>
              <Textarea
                id="customerAddress"
                value={data.customerAddress}
                onChange={(e) => onUpdate({ customerAddress: e.target.value })}
                placeholder="Customer address..."
                rows={3}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Line Items */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Line Items</CardTitle>
            <Button onClick={addLineItem} variant="outline" size="sm">
              <Plus size={16} className="mr-1" />
              Add Item
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.lineItems.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No items added yet. Click "Add Item" to get started.</p>
            ) : (
              <>
                {/* Header for larger screens */}
                <div className="hidden sm:grid sm:grid-cols-12 gap-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="col-span-5">Description</div>
                  <div className="col-span-2">Quantity</div>
                  <div className="col-span-2">Rate</div>
                  <div className="col-span-2">Amount</div>
                  <div className="col-span-1"></div>
                </div>
                {data.lineItems.map((item, index) => (
                  <LineItemComponent
                    key={item.id}
                    item={item}
                    onUpdate={(updates) => updateLineItem(index, updates)}
                    onRemove={() => removeLineItem(index)}
                  />
                ))}
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Payment Terms */}
      <Card>
        <CardHeader>
          <CardTitle>Payment & Terms</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 mb-4">
            <div>
              <Label htmlFor="currency">Currency</Label>
              <Select value={data.currency} onValueChange={(value) => onUpdate({ currency: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD ($)</SelectItem>
                  <SelectItem value="EUR">EUR (€)</SelectItem>
                  <SelectItem value="GBP">GBP (£)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={data.notes}
              onChange={(e) => onUpdate({ notes: e.target.value })}
              placeholder="Payment terms, thank you message, etc..."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button 
          onClick={handleDownloadPDF} 
          className="flex-1 bg-primary-600 hover:bg-primary-700"
          disabled={isLoading}
        >
          <Download size={16} className="mr-2" />
          {isLoading ? "Generating..." : "Download PDF"}
        </Button>
        <Button 
          onClick={handlePrint} 
          variant="secondary" 
          className="flex-1"
          disabled={isLoading}
        >
          <Printer size={16} className="mr-2" />
          {isLoading ? "Generating..." : "Print PDF"}
        </Button>
        <Button 
          onClick={handleSave} 
          className="flex-1 bg-green-600 hover:bg-green-700"
          disabled={saveInvoiceMutation.isPending}
        >
          <Save size={16} className="mr-2" />
          {saveInvoiceMutation.isPending ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  );
}
