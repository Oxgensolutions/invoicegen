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
  
  // Modern bold colors
  const blackBold = [17, 24, 39]; // Gray-900
  const grayMedium = [75, 85, 99]; // Gray-600
  const grayLight = [229, 231, 235]; // Gray-200

  // Document border
  pdf.setLineWidth(2);
  pdf.setDrawColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.rect(10, 10, 190, 277, 'D');

  // Company Logo placeholder (if no logo)
  if (!data.companyLogo) {
    pdf.setLineWidth(2);
    pdf.setDrawColor(blackBold[0], blackBold[1], blackBold[2]);
    pdf.setFillColor(255, 255, 255);
    pdf.rect(20, 20, 35, 35, 'FD');
    pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.text("LOGO", 30, 40);
  }

  // Company Name and Details
  pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(22);
  pdf.text(data.companyName || "Your Company Name", 65, 30);
  
  if (data.companyEmail) {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
    pdf.text(data.companyEmail, 65, 40);
  }

  if (data.companyAddress) {
    const addressLines = data.companyAddress.split('\n');
    let addressY = 48;
    addressLines.forEach(line => {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(10);
      pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
      pdf.text(line, 65, addressY);
      addressY += 5;
    });
  }

  // Invoice Title and Details (Right side)
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(28);
  pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.text("INVOICE", 130, 30);

  // Invoice details - minimal layout
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
  pdf.text("Invoice #", 130, 40);
  pdf.text("Date", 130, 48);
  pdf.text("Due Date", 130, 56);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(9);
  pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.text(data.invoiceNumber, 160, 40);
  pdf.text(formatDate(data.invoiceDate), 160, 48);
  pdf.text(formatDate(data.dueDate), 160, 56);

  // Header border line - thinner
  pdf.setLineWidth(1);
  pdf.setDrawColor(grayLight[0], grayLight[1], grayLight[2]);
  pdf.line(20, 70, 190, 70);

  yPosition = 85;

  // Bill To Section
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(156, 163, 175); // Gray-400
  pdf.text("BILL TO", 20, yPosition);
  
  // Small underline
  pdf.setLineWidth(0.5);
  pdf.setDrawColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.line(20, yPosition + 2, 32, yPosition + 2);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(16);
  pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.text(data.customerName || "Customer Name", 20, yPosition + 12);

  if (data.customerEmail) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
    pdf.text(data.customerEmail, 20, yPosition + 20);
  }

  if (data.customerAddress) {
    const addressLines = data.customerAddress.split('\n');
    let addressY = yPosition + 26;
    addressLines.forEach(line => {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
      pdf.text(line, 20, addressY);
      addressY += 4;
    });
  }

  yPosition += 50;

  // Items Section
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(156, 163, 175); // Gray-400
  pdf.text("ITEMS", 20, yPosition);
  
  // Small underline
  pdf.setLineWidth(0.5);
  pdf.setDrawColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.line(20, yPosition + 2, 32, yPosition + 2);

  yPosition += 15;

  // Table Header - minimal
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
  pdf.text("DESCRIPTION", 20, yPosition);
  pdf.text("QTY", 115, yPosition);
  pdf.text("RATE", 135, yPosition);
  pdf.text("AMOUNT", 165, yPosition);

  // Header border
  pdf.setLineWidth(0.5);
  pdf.setDrawColor(grayLight[0], grayLight[1], grayLight[2]);
  pdf.line(20, yPosition + 3, 190, yPosition + 3);

  yPosition += 10;

  // Table Rows - clean and minimal
  if (data.lineItems.length === 0) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(156, 163, 175); // Gray-400
    pdf.text("No items added yet", 90, yPosition + 15);
    yPosition += 30;
  } else {
    data.lineItems.forEach((item, index) => {
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 20;
      }

      // Light separator line
      if (index > 0) {
        pdf.setLineWidth(0.2);
        pdf.setDrawColor(grayLight[0], grayLight[1], grayLight[2]);
        pdf.line(20, yPosition, 190, yPosition);
      }

      yPosition += 8;

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
      
      const description = item.description || "Item description";
      pdf.text(description, 20, yPosition);
      
      // Quantity, Rate, Amount
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
      pdf.text(item.quantity.toString(), 115, yPosition);
      pdf.text(formatCurrency(item.rate, data.currency), 135, yPosition);
      
      pdf.setFont("helvetica", "bold");
      pdf.text(formatCurrency(item.amount, data.currency), 165, yPosition);

      yPosition += 4;
    });
  }

  yPosition += 20;

  // Totals Section - aligned right, minimal
  const totalsX = 120;
  
  // Subtotal
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
  pdf.text("Subtotal", totalsX, yPosition);
  pdf.text(formatCurrency(data.total, data.currency), 175, yPosition);
  
  // Separator line
  pdf.setLineWidth(0.5);
  pdf.setDrawColor(grayLight[0], grayLight[1], grayLight[2]);
  pdf.line(totalsX, yPosition + 3, 190, yPosition + 3);
  
  yPosition += 12;

  // Total
  pdf.setLineWidth(2);
  pdf.setDrawColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.line(totalsX, yPosition + 3, 190, yPosition + 3);
  
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.text("Total", totalsX, yPosition);
  
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.text(formatCurrency(data.total, data.currency), 175, yPosition);

  yPosition += 12;

  // USDT Equivalent
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(156, 163, 175); // Gray-400
  pdf.text("USDT EQUIVALENT", totalsX, yPosition);
  
  pdf.setFillColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.rect(165, yPosition - 3, 25, 8, 'F');
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8);
  pdf.setTextColor(255, 255, 255);
  pdf.text(`${data.total.toFixed(2)} USDT`, 167, yPosition + 1);

  yPosition += 25;

  // Notes Section
  if (data.notes) {
    // Top border
    pdf.setLineWidth(0.5);
    pdf.setDrawColor(grayLight[0], grayLight[1], grayLight[2]);
    pdf.line(20, yPosition, 190, yPosition);
    
    yPosition += 10;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(156, 163, 175); // Gray-400
    pdf.text("PAYMENT TERMS & NOTES", 20, yPosition);
    
    // Small underline
    pdf.setLineWidth(0.5);
    pdf.setDrawColor(blackBold[0], blackBold[1], blackBold[2]);
    pdf.line(20, yPosition + 2, 75, yPosition + 2);

    yPosition += 8;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
    const noteLines = pdf.splitTextToSize(data.notes, 150);
    pdf.text(noteLines, 20, yPosition);
  }

  // Save the PDF
  pdf.save(`invoice-${data.invoiceNumber}.pdf`);
}

export async function printPDF(data: InvoiceData) {
  const pdf = new jsPDF();
  let yPosition = 20;
  
  // Modern bold colors
  const blackBold = [17, 24, 39]; // Gray-900
  const grayMedium = [75, 85, 99]; // Gray-600
  const grayLight = [229, 231, 235]; // Gray-200

  // Document border
  pdf.setLineWidth(2);
  pdf.setDrawColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.rect(10, 10, 190, 277, 'D');

  // Company Logo placeholder (if no logo)
  if (!data.companyLogo) {
    pdf.setLineWidth(2);
    pdf.setDrawColor(blackBold[0], blackBold[1], blackBold[2]);
    pdf.setFillColor(255, 255, 255);
    pdf.rect(20, 20, 35, 35, 'FD');
    pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.text("LOGO", 30, 40);
  }

  // Company Name and Details
  pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(22);
  pdf.text(data.companyName || "Your Company Name", 65, 30);
  
  if (data.companyEmail) {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
    pdf.text(data.companyEmail, 65, 40);
  }

  if (data.companyAddress) {
    const addressLines = data.companyAddress.split('\n');
    let addressY = 48;
    addressLines.forEach(line => {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(10);
      pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
      pdf.text(line, 65, addressY);
      addressY += 5;
    });
  }

  // Invoice Title and Details (Right side)
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(28);
  pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.text("INVOICE", 130, 30);

  // Invoice details - minimal layout
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
  pdf.text("Invoice #", 130, 40);
  pdf.text("Date", 130, 48);
  pdf.text("Due Date", 130, 56);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(9);
  pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.text(data.invoiceNumber, 160, 40);
  pdf.text(formatDate(data.invoiceDate), 160, 48);
  pdf.text(formatDate(data.dueDate), 160, 56);

  // Header border line - thinner
  pdf.setLineWidth(1);
  pdf.setDrawColor(grayLight[0], grayLight[1], grayLight[2]);
  pdf.line(20, 70, 190, 70);

  yPosition = 85;

  // Bill To Section
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(156, 163, 175); // Gray-400
  pdf.text("BILL TO", 20, yPosition);
  
  // Small underline
  pdf.setLineWidth(0.5);
  pdf.setDrawColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.line(20, yPosition + 2, 32, yPosition + 2);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(16);
  pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.text(data.customerName || "Customer Name", 20, yPosition + 12);

  if (data.customerEmail) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
    pdf.text(data.customerEmail, 20, yPosition + 20);
  }

  if (data.customerAddress) {
    const addressLines = data.customerAddress.split('\n');
    let addressY = yPosition + 26;
    addressLines.forEach(line => {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
      pdf.text(line, 20, addressY);
      addressY += 4;
    });
  }

  yPosition += 50;

  // Items Section
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(156, 163, 175); // Gray-400
  pdf.text("ITEMS", 20, yPosition);
  
  // Small underline
  pdf.setLineWidth(0.5);
  pdf.setDrawColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.line(20, yPosition + 2, 32, yPosition + 2);

  yPosition += 15;

  // Table Header - minimal
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
  pdf.text("DESCRIPTION", 20, yPosition);
  pdf.text("QTY", 115, yPosition);
  pdf.text("RATE", 135, yPosition);
  pdf.text("AMOUNT", 165, yPosition);

  // Header border
  pdf.setLineWidth(0.5);
  pdf.setDrawColor(grayLight[0], grayLight[1], grayLight[2]);
  pdf.line(20, yPosition + 3, 190, yPosition + 3);

  yPosition += 10;

  // Table Rows - clean and minimal
  if (data.lineItems.length === 0) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(156, 163, 175); // Gray-400
    pdf.text("No items added yet", 90, yPosition + 15);
    yPosition += 30;
  } else {
    data.lineItems.forEach((item, index) => {
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 20;
      }

      // Light separator line
      if (index > 0) {
        pdf.setLineWidth(0.2);
        pdf.setDrawColor(grayLight[0], grayLight[1], grayLight[2]);
        pdf.line(20, yPosition, 190, yPosition);
      }

      yPosition += 8;

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
      
      const description = item.description || "Item description";
      pdf.text(description, 20, yPosition);
      
      // Quantity, Rate, Amount
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
      pdf.text(item.quantity.toString(), 115, yPosition);
      pdf.text(formatCurrency(item.rate, data.currency), 135, yPosition);
      
      pdf.setFont("helvetica", "bold");
      pdf.text(formatCurrency(item.amount, data.currency), 165, yPosition);

      yPosition += 4;
    });
  }

  yPosition += 20;

  // Totals Section - aligned right, minimal
  const totalsX = 120;
  
  // Subtotal
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
  pdf.text("Subtotal", totalsX, yPosition);
  pdf.text(formatCurrency(data.total, data.currency), 175, yPosition);
  
  // Separator line
  pdf.setLineWidth(0.5);
  pdf.setDrawColor(grayLight[0], grayLight[1], grayLight[2]);
  pdf.line(totalsX, yPosition + 3, 190, yPosition + 3);
  
  yPosition += 12;

  // Total
  pdf.setLineWidth(2);
  pdf.setDrawColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.line(totalsX, yPosition + 3, 190, yPosition + 3);
  
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.text("Total", totalsX, yPosition);
  
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.text(formatCurrency(data.total, data.currency), 175, yPosition);

  yPosition += 12;

  // USDT Equivalent
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(156, 163, 175); // Gray-400
  pdf.text("USDT EQUIVALENT", totalsX, yPosition);
  
  pdf.setFillColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.rect(165, yPosition - 3, 25, 8, 'F');
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8);
  pdf.setTextColor(255, 255, 255);
  pdf.text(`${data.total.toFixed(2)} USDT`, 167, yPosition + 1);

  yPosition += 25;

  // Notes Section
  if (data.notes) {
    // Top border
    pdf.setLineWidth(0.5);
    pdf.setDrawColor(grayLight[0], grayLight[1], grayLight[2]);
    pdf.line(20, yPosition, 190, yPosition);
    
    yPosition += 10;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(156, 163, 175); // Gray-400
    pdf.text("PAYMENT TERMS & NOTES", 20, yPosition);
    
    // Small underline
    pdf.setLineWidth(0.5);
    pdf.setDrawColor(blackBold[0], blackBold[1], blackBold[2]);
    pdf.line(20, yPosition + 2, 75, yPosition + 2);

    yPosition += 8;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
    const noteLines = pdf.splitTextToSize(data.notes, 150);
    pdf.text(noteLines, 20, yPosition);
  }

  // Open in new window for printing
  pdf.autoPrint();
  const pdfBlob = pdf.output('bloburl');
  window.open(pdfBlob.toString(), '_blank');
}
