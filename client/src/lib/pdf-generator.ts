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
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(32);
  pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.text("INVOICE", 130, 30);

  // Invoice details with bold borders
  pdf.setLineWidth(2);
  pdf.setDrawColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.setFillColor(255, 255, 255);
  pdf.rect(130, 35, 60, 8, 'FD');
  pdf.rect(130, 45, 60, 8, 'FD');
  pdf.rect(130, 55, 60, 8, 'FD');

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.text(`Invoice #: ${data.invoiceNumber}`, 132, 40);
  pdf.text(`Date: ${formatDate(data.invoiceDate)}`, 132, 50);
  pdf.text(`Due Date: ${formatDate(data.dueDate)}`, 132, 60);

  // Header border line
  pdf.setLineWidth(4);
  pdf.setDrawColor(blackBold[0], blackBold[1], blackBold[2]);
  pdf.line(20, 70, 190, 70);

  yPosition = 80;

  // Bill To Section
  pdf.setDrawColor(grayLight[0], grayLight[1], grayLight[2]);
  pdf.setFillColor(248, 250, 252); // Gray-50
  pdf.rect(20, yPosition, 170, 25, 'FD');

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  pdf.setTextColor(grayDark[0], grayDark[1], grayDark[2]);
  pdf.text("Bill To", 25, yPosition + 8);
  
  // Underline for Bill To
  pdf.setLineWidth(0.5);
  pdf.line(25, yPosition + 10, 60, yPosition + 10);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.setTextColor(grayDark[0], grayDark[1], grayDark[2]);
  pdf.text(data.customerName || "Customer Name", 25, yPosition + 18);

  if (data.customerEmail) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
    pdf.text(data.customerEmail, 25, yPosition + 24);
  }

  yPosition += 35;

  // Invoice Items Section
  pdf.setDrawColor(grayLight[0], grayLight[1], grayLight[2]);
  pdf.setFillColor(248, 250, 252); // Gray-50
  pdf.rect(20, yPosition, 170, 8, 'FD');
  
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(grayDark[0], grayDark[1], grayDark[2]);
  pdf.text("Invoice Items", 25, yPosition + 6);

  yPosition += 15;

  // Table Header with dark background
  pdf.setFillColor(grayDark[0], grayDark[1], grayDark[2]);
  pdf.rect(20, yPosition, 170, 10, 'F');
  
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(9);
  pdf.setTextColor(255, 255, 255);
  pdf.text("DESCRIPTION", 25, yPosition + 7);
  pdf.text("QTY", 115, yPosition + 7);
  pdf.text("RATE", 135, yPosition + 7);
  pdf.text("AMOUNT", 165, yPosition + 7);

  yPosition += 15;

  // Table Rows with alternating colors
  if (data.lineItems.length === 0) {
    pdf.setFillColor(249, 250, 251);
    pdf.rect(20, yPosition, 170, 20, 'F');
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(12);
    pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
    pdf.text("No items added yet", 95, yPosition + 12);
    yPosition += 25;
  } else {
    data.lineItems.forEach((item, index) => {
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 20;
      }

      // Alternating row colors
      if (index % 2 === 0) {
        pdf.setFillColor(249, 250, 251); // Gray-50
        pdf.rect(20, yPosition, 170, 12, 'F');
      }

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(grayDark[0], grayDark[1], grayDark[2]);
      
      const description = item.description || "Item description";
      pdf.text(description, 25, yPosition + 8);
      
      // Quantity
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
      pdf.text(item.quantity.toString(), 118, yPosition + 8);
      
      pdf.text(formatCurrency(item.rate, data.currency), 135, yPosition + 8);
      
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(grayDark[0], grayDark[1], grayDark[2]);
      pdf.text(formatCurrency(item.amount, data.currency), 165, yPosition + 8);

      yPosition += 15;
    });
  }

  yPosition += 10;

  // Totals Section
  pdf.setDrawColor(grayDark[0], grayDark[1], grayDark[2]);
  pdf.setLineWidth(2);
  pdf.setFillColor(grayDark[0], grayDark[1], grayDark[2]);
  pdf.rect(120, yPosition, 70, 35, 'FD');
  
  // Inner content area
  pdf.setDrawColor(grayMedium[0], grayMedium[1], grayMedium[2]);
  pdf.setFillColor(255, 255, 255);
  pdf.rect(125, yPosition + 5, 60, 25, 'FD');

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(255, 255, 255);
  pdf.text("INVOICE TOTAL", 135, yPosition + 12);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.setTextColor(grayDark[0], grayDark[1], grayDark[2]);
  pdf.text("Total Amount:", 127, yPosition + 20);
  
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(16);
  pdf.text(formatCurrency(data.total, data.currency), 170, yPosition + 20);

  // USDT Equivalent
  pdf.setDrawColor(grayLight[0], grayLight[1], grayLight[2]);
  pdf.setFillColor(248, 250, 252); // Gray-50
  pdf.rect(127, yPosition + 22, 56, 6, 'FD');
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
  pdf.text("USDT Equivalent:", 129, yPosition + 26);
  pdf.setFont("helvetica", "bold");
  pdf.text(`${data.total.toFixed(2)} USDT`, 165, yPosition + 26);

  yPosition += 45;

  // Notes Section
  if (data.notes) {
    pdf.setDrawColor(grayLight[0], grayLight[1], grayLight[2]);
    pdf.setFillColor(248, 250, 252); // Gray-50
    pdf.rect(20, yPosition, 170, 25, 'FD');

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(grayDark[0], grayDark[1], grayDark[2]);
    pdf.text("Payment Terms & Notes", 25, yPosition + 8);
    
    // Underline
    pdf.setLineWidth(0.5);
    pdf.line(25, yPosition + 10, 110, yPosition + 10);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
    const noteLines = pdf.splitTextToSize(data.notes, 160);
    pdf.text(noteLines, 25, yPosition + 16);
  }

  // Save the PDF
  pdf.save(`invoice-${data.invoiceNumber}.pdf`);
}
