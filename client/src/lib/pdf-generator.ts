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
  
  // Primary brand colors
  const primaryBlue = [59, 130, 246]; // Blue-500
  const primaryDark = [29, 78, 216]; // Blue-700
  const grayDark = [31, 41, 55]; // Gray-800
  const grayMedium = [75, 85, 99]; // Gray-600
  const grayLight = [156, 163, 175]; // Gray-400

  // Header Background with gradient effect
  pdf.setFillColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
  pdf.rect(0, 0, 210, 60, 'F');
  
  // Darker gradient effect
  pdf.setFillColor(primaryDark[0], primaryDark[1], primaryDark[2]);
  pdf.rect(0, 50, 210, 10, 'F');

  // Company Logo placeholder (if no logo)
  if (!data.companyLogo) {
    pdf.setFillColor(255, 255, 255, 0.1);
    pdf.roundedRect(20, 15, 30, 30, 3, 3, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(16);
    pdf.text("LOGO", 27, 35);
  }

  // Company Name and Details
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(18);
  pdf.text(data.companyName || "Your Company Name", 60, 25);
  
  if (data.companyEmail) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(255, 255, 255, 0.9);
    pdf.text(data.companyEmail, 60, 32);
  }

  if (data.companyAddress) {
    const addressLines = data.companyAddress.split('\n');
    let addressY = 38;
    addressLines.forEach(line => {
      pdf.setFontSize(9);
      pdf.setTextColor(255, 255, 255, 0.8);
      pdf.text(line, 60, addressY);
      addressY += 4;
    });
  }

  // Invoice Title and Details (Right side)
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(28);
  pdf.setTextColor(255, 255, 255);
  pdf.text("INVOICE", 140, 25);

  // Invoice details in white boxes
  pdf.setFillColor(255, 255, 255, 0.15);
  pdf.roundedRect(140, 30, 50, 6, 1, 1, 'F');
  pdf.roundedRect(140, 38, 50, 6, 1, 1, 'F');
  pdf.roundedRect(140, 46, 50, 6, 1, 1, 'F');

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(255, 255, 255, 0.9);
  pdf.text(`Invoice #: ${data.invoiceNumber}`, 142, 34);
  pdf.text(`Date: ${formatDate(data.invoiceDate)}`, 142, 42);
  pdf.text(`Due Date: ${formatDate(data.dueDate)}`, 142, 50);

  yPosition = 80;

  // Bill To Section with accent
  pdf.setFillColor(248, 250, 252); // Gray-50
  pdf.roundedRect(20, yPosition, 170, 25, 3, 3, 'F');
  
  // Blue accent line
  pdf.setFillColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
  pdf.rect(20, yPosition, 4, 25, 'F');

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  pdf.setTextColor(grayDark[0], grayDark[1], grayDark[2]);
  pdf.text("• Bill To", 30, yPosition + 8);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.setTextColor(grayDark[0], grayDark[1], grayDark[2]);
  pdf.text(data.customerName || "Customer Name", 30, yPosition + 16);

  if (data.customerEmail) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    pdf.text(data.customerEmail, 30, yPosition + 22);
  }

  yPosition += 35;

  // Invoice Items Section
  pdf.setFillColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
  pdf.roundedRect(20, yPosition, 170, 8, 2, 2, 'F');
  
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(255, 255, 255);
  pdf.text("• INVOICE ITEMS", 25, yPosition + 6);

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
      
      // Quantity with badge effect
      pdf.setFillColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
      pdf.roundedRect(112, yPosition + 2, 12, 8, 2, 2, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(8);
      pdf.text(item.quantity.toString(), 116, yPosition + 7);
      
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
      pdf.text(formatCurrency(item.rate, data.currency), 135, yPosition + 8);
      
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
      pdf.text(formatCurrency(item.amount, data.currency), 165, yPosition + 8);

      yPosition += 15;
    });
  }

  yPosition += 10;

  // Totals Section with gradient background
  pdf.setFillColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
  pdf.roundedRect(120, yPosition, 70, 35, 5, 5, 'F');
  
  // Inner content area
  pdf.setFillColor(255, 255, 255, 0.15);
  pdf.roundedRect(125, yPosition + 5, 60, 25, 3, 3, 'F');

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(255, 255, 255, 0.9);
  pdf.text("INVOICE TOTAL", 135, yPosition + 12);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.setTextColor(255, 255, 255);
  pdf.text("Total Amount:", 127, yPosition + 20);
  
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(16);
  pdf.text(formatCurrency(data.total, data.currency), 170, yPosition + 20);

  // USDT Equivalent
  pdf.setFillColor(255, 255, 255, 0.2);
  pdf.roundedRect(127, yPosition + 22, 56, 6, 2, 2, 'F');
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(255, 255, 255, 0.9);
  pdf.text("USDT Equivalent:", 129, yPosition + 26);
  pdf.setFont("helvetica", "bold");
  pdf.text(`${data.total.toFixed(2)} USDT`, 165, yPosition + 26);

  yPosition += 45;

  // Notes Section
  if (data.notes) {
    pdf.setFillColor(252, 211, 77, 0.3); // Amber-300 with opacity
    pdf.roundedRect(20, yPosition, 170, 25, 3, 3, 'F');
    
    // Amber accent line
    pdf.setFillColor(245, 158, 11); // Amber-500
    pdf.rect(20, yPosition, 4, 25, 'F');

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(grayDark[0], grayDark[1], grayDark[2]);
    pdf.text("• Payment Terms & Notes", 30, yPosition + 8);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(grayMedium[0], grayMedium[1], grayMedium[2]);
    const noteLines = pdf.splitTextToSize(data.notes, 160);
    pdf.text(noteLines, 30, yPosition + 15);
  }

  // Save the PDF
  pdf.save(`invoice-${data.invoiceNumber}.pdf`);
}
