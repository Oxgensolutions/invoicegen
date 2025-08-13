import jsPDF from 'jspdf';
import { type InvoiceData } from "@/pages/invoice-generator";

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

export async function generatePDF(data: InvoiceData) {
  const pdf = new jsPDF();
  let yPosition = 20;

  // Set font
  pdf.setFont("helvetica");

  // Company Header
  pdf.setFontSize(20);
  pdf.setTextColor(40, 40, 40);
  pdf.text(data.companyName || "Your Company Name", 20, yPosition);
  yPosition += 10;

  if (data.companyEmail) {
    pdf.setFontSize(10);
    pdf.setTextColor(100, 100, 100);
    pdf.text(data.companyEmail, 20, yPosition);
    yPosition += 6;
  }

  if (data.companyAddress) {
    const addressLines = data.companyAddress.split('\n');
    addressLines.forEach(line => {
      pdf.text(line, 20, yPosition);
      yPosition += 6;
    });
  }

  // Invoice Title and Details
  pdf.setFontSize(24);
  pdf.setTextColor(40, 40, 40);
  pdf.text("INVOICE", 150, 30);

  pdf.setFontSize(10);
  pdf.setTextColor(100, 100, 100);
  pdf.text(`Invoice #: ${data.invoiceNumber}`, 150, 45);
  pdf.text(`Date: ${formatDate(data.invoiceDate)}`, 150, 52);
  pdf.text(`Due Date: ${formatDate(data.dueDate)}`, 150, 59);

  yPosition = Math.max(yPosition, 80);

  // Bill To Section
  pdf.setFontSize(12);
  pdf.setTextColor(40, 40, 40);
  pdf.text("Bill To:", 20, yPosition);
  yPosition += 8;

  pdf.setFontSize(10);
  pdf.text(data.customerName || "Customer Name", 20, yPosition);
  yPosition += 6;

  if (data.customerEmail) {
    pdf.text(data.customerEmail, 20, yPosition);
    yPosition += 6;
  }

  if (data.customerAddress) {
    const addressLines = data.customerAddress.split('\n');
    addressLines.forEach(line => {
      pdf.text(line, 20, yPosition);
      yPosition += 6;
    });
  }

  yPosition += 10;

  // Table Header
  const tableStartY = yPosition;
  pdf.setFillColor(245, 245, 245);
  pdf.rect(20, tableStartY, 170, 8, 'F');
  
  pdf.setFontSize(9);
  pdf.setTextColor(40, 40, 40);
  pdf.text("Description", 25, tableStartY + 6);
  pdf.text("Qty", 120, tableStartY + 6);
  pdf.text("Rate", 140, tableStartY + 6);
  pdf.text("Amount", 165, tableStartY + 6);

  yPosition = tableStartY + 12;

  // Table Rows
  data.lineItems.forEach((item, index) => {
    if (yPosition > 250) {
      pdf.addPage();
      yPosition = 20;
    }

    pdf.setFontSize(9);
    pdf.setTextColor(60, 60, 60);
    
    // Description (wrap text if too long)
    const description = item.description || "Item description";
    if (description.length > 40) {
      const lines = pdf.splitTextToSize(description, 90);
      pdf.text(lines, 25, yPosition);
      yPosition += lines.length * 6;
    } else {
      pdf.text(description, 25, yPosition);
      yPosition += 6;
    }

    // Reset yPosition for other columns
    const rowY = yPosition - 6;
    pdf.text(item.quantity.toString(), 120, rowY);
    pdf.text(formatCurrency(item.rate, data.currency), 140, rowY);
    pdf.text(formatCurrency(item.amount, data.currency), 165, rowY);

    yPosition += 2;
  });

  yPosition += 10;

  // Totals Section
  const totalsX = 130;
  pdf.setFontSize(10);
  pdf.setTextColor(100, 100, 100);
  pdf.text("Subtotal:", totalsX, yPosition);
  pdf.text(formatCurrency(data.subtotal, data.currency), 170, yPosition);
  yPosition += 8;

  pdf.text(`Tax (${data.taxRate}%):`, totalsX, yPosition);
  pdf.text(formatCurrency(data.taxAmount, data.currency), 170, yPosition);
  yPosition += 8;

  pdf.setFontSize(12);
  pdf.setTextColor(40, 40, 40);
  pdf.text("Total:", totalsX, yPosition);
  pdf.text(formatCurrency(data.total, data.currency), 170, yPosition);

  // Notes Section
  if (data.notes) {
    yPosition += 20;
    pdf.setFontSize(12);
    pdf.setTextColor(40, 40, 40);
    pdf.text("Payment Terms & Notes:", 20, yPosition);
    yPosition += 8;

    pdf.setFontSize(9);
    pdf.setTextColor(100, 100, 100);
    const noteLines = pdf.splitTextToSize(data.notes, 170);
    pdf.text(noteLines, 20, yPosition);
  }

  // Save the PDF
  pdf.save(`invoice-${data.invoiceNumber}.pdf`);
}
