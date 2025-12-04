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

function createInvoicePDF(data: InvoiceData): jsPDF {
  const pdf = new jsPDF();
  let yPosition = 25;
  
  const black = [17, 24, 39];
  const gray600 = [75, 85, 99];
  const gray400 = [156, 163, 175];
  const gray200 = [229, 231, 235];
  const gray100 = [243, 244, 246];

  // Header Section - Two columns
  // Left: Logo + Company Details
  const logoSize = 30;
  const leftColX = 20;
  const companyTextX = leftColX + logoSize + 8;

  // Logo placeholder or actual logo
  if (data.companyLogo) {
    try {
      pdf.addImage(data.companyLogo, 'PNG', leftColX, yPosition - 5, logoSize, logoSize);
    } catch (e) {
      pdf.setFillColor(gray100[0], gray100[1], gray100[2]);
      pdf.rect(leftColX, yPosition - 5, logoSize, logoSize, 'F');
      pdf.setTextColor(gray400[0], gray400[1], gray400[2]);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.text("LOGO", leftColX + 10, yPosition + 12);
    }
  } else {
    pdf.setFillColor(gray100[0], gray100[1], gray100[2]);
    pdf.rect(leftColX, yPosition - 5, logoSize, logoSize, 'F');
    pdf.setTextColor(gray400[0], gray400[1], gray400[2]);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.text("LOGO", leftColX + 10, yPosition + 12);
  }

  // Company Name
  pdf.setTextColor(black[0], black[1], black[2]);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(14);
  pdf.text(data.companyName || "Your Company Name", companyTextX, yPosition + 2);

  // Company Email
  let companyY = yPosition + 10;
  if (data.companyEmail) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(gray600[0], gray600[1], gray600[2]);
    pdf.text(data.companyEmail, companyTextX, companyY);
    companyY += 5;
  }

  // Company Address
  if (data.companyAddress) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(gray600[0], gray600[1], gray600[2]);
    const addressLines = data.companyAddress.split('\n');
    addressLines.forEach(line => {
      pdf.text(line.trim(), companyTextX, companyY);
      companyY += 4;
    });
  }

  // Right side: INVOICE title and details
  const rightColX = 130;
  
  // Large INVOICE title
  pdf.setTextColor(black[0], black[1], black[2]);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(36);
  pdf.text("INVOICE", rightColX, yPosition + 5);

  // Invoice details with styled boxes
  let detailY = yPosition + 18;
  
  // Invoice Number - dark background
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(gray400[0], gray400[1], gray400[2]);
  pdf.text("INVOICE", rightColX, detailY);
  
  pdf.setFillColor(black[0], black[1], black[2]);
  pdf.rect(rightColX + 25, detailY - 4, 35, 7, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("courier", "normal");
  pdf.setFontSize(8);
  pdf.text(data.invoiceNumber, rightColX + 27, detailY);

  detailY += 11;

  // Date - light background
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(gray400[0], gray400[1], gray400[2]);
  pdf.text("DATE", rightColX, detailY);
  
  pdf.setFillColor(gray100[0], gray100[1], gray100[2]);
  pdf.rect(rightColX + 25, detailY - 4, 35, 7, 'F');
  pdf.setTextColor(black[0], black[1], black[2]);
  pdf.setFont("courier", "normal");
  pdf.setFontSize(7);
  pdf.text(formatDate(data.invoiceDate), rightColX + 27, detailY);

  detailY += 11;

  // Due Date - light background
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(gray400[0], gray400[1], gray400[2]);
  pdf.text("DUE", rightColX, detailY);
  
  pdf.setFillColor(gray100[0], gray100[1], gray100[2]);
  pdf.rect(rightColX + 25, detailY - 4, 35, 7, 'F');
  pdf.setTextColor(black[0], black[1], black[2]);
  pdf.setFont("courier", "normal");
  pdf.setFontSize(7);
  pdf.text(formatDate(data.dueDate), rightColX + 27, detailY);

  yPosition = 75;

  // Bill To Section
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(gray400[0], gray400[1], gray400[2]);
  pdf.text("BILL TO", leftColX, yPosition);
  
  // Small underline
  pdf.setLineWidth(0.5);
  pdf.setDrawColor(black[0], black[1], black[2]);
  pdf.line(leftColX, yPosition + 2, leftColX + 12, yPosition + 2);

  yPosition += 10;

  // Customer Name
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(14);
  pdf.setTextColor(black[0], black[1], black[2]);
  pdf.text(data.customerName || "Customer Name", leftColX, yPosition);

  yPosition += 6;

  // Customer Email
  if (data.customerEmail) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(gray600[0], gray600[1], gray600[2]);
    pdf.text(data.customerEmail, leftColX, yPosition);
    yPosition += 5;
  }

  // Customer Address
  if (data.customerAddress) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(gray600[0], gray600[1], gray600[2]);
    const addressLines = data.customerAddress.split('\n');
    addressLines.forEach(line => {
      pdf.text(line.trim(), leftColX, yPosition);
      yPosition += 4;
    });
  }

  yPosition += 15;

  // Items Section
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(gray400[0], gray400[1], gray400[2]);
  pdf.text("ITEMS", leftColX, yPosition);
  
  // Small underline
  pdf.setLineWidth(0.5);
  pdf.setDrawColor(black[0], black[1], black[2]);
  pdf.line(leftColX, yPosition + 2, leftColX + 12, yPosition + 2);

  yPosition += 12;

  // Table Header
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(gray600[0], gray600[1], gray600[2]);
  pdf.text("DESCRIPTION", leftColX, yPosition);
  pdf.text("QTY", 120, yPosition);
  pdf.text("RATE", 140, yPosition);
  pdf.text("AMOUNT", 170, yPosition);

  // Header border
  yPosition += 3;
  pdf.setLineWidth(0.3);
  pdf.setDrawColor(gray200[0], gray200[1], gray200[2]);
  pdf.line(leftColX, yPosition, 190, yPosition);

  yPosition += 8;

  // Table Rows
  if (data.lineItems.length === 0) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(gray400[0], gray400[1], gray400[2]);
    pdf.text("No items added yet", 90, yPosition + 10);
    yPosition += 25;
  } else {
    data.lineItems.forEach((item, index) => {
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 25;
      }

      // Row separator (after first row)
      if (index > 0) {
        pdf.setLineWidth(0.2);
        pdf.setDrawColor(gray100[0], gray100[1], gray100[2]);
        pdf.line(leftColX, yPosition - 4, 190, yPosition - 4);
      }

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(black[0], black[1], black[2]);
      
      const description = item.description || "Item description";
      pdf.text(description, leftColX, yPosition);
      
      pdf.setFont("courier", "normal");
      pdf.text(item.quantity.toString(), 120, yPosition);
      pdf.text(formatCurrency(item.rate, data.currency), 140, yPosition);
      
      pdf.setFont("helvetica", "bold");
      pdf.text(formatCurrency(item.amount, data.currency), 170, yPosition);

      yPosition += 10;
    });
  }

  yPosition += 10;

  // Totals Section - Right aligned
  const totalsX = 120;
  const valuesX = 170;

  // Subtotal row with border
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(gray600[0], gray600[1], gray600[2]);
  pdf.text("Subtotal", totalsX, yPosition);
  pdf.setFont("courier", "normal");
  pdf.setTextColor(black[0], black[1], black[2]);
  pdf.text(formatCurrency(data.total, data.currency), valuesX, yPosition);
  
  yPosition += 4;
  pdf.setLineWidth(0.3);
  pdf.setDrawColor(gray200[0], gray200[1], gray200[2]);
  pdf.line(totalsX, yPosition, 190, yPosition);
  
  yPosition += 10;

  // Total row with thick border
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.setTextColor(black[0], black[1], black[2]);
  pdf.text("Total", totalsX, yPosition);
  pdf.setFontSize(14);
  pdf.text(formatCurrency(data.total, data.currency), valuesX, yPosition);
  
  yPosition += 4;
  pdf.setLineWidth(1);
  pdf.setDrawColor(black[0], black[1], black[2]);
  pdf.line(totalsX, yPosition, 190, yPosition);

  yPosition += 10;

  // USDT Equivalent
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(gray400[0], gray400[1], gray400[2]);
  pdf.text("USDT EQUIVALENT", totalsX, yPosition);
  
  // USDT value in dark box
  const usdtText = `${data.total.toFixed(2)} USDT`;
  pdf.setFillColor(black[0], black[1], black[2]);
  pdf.rect(valuesX - 2, yPosition - 4, 25, 7, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("courier", "bold");
  pdf.setFontSize(8);
  pdf.text(usdtText, valuesX, yPosition);

  yPosition += 20;

  // Notes Section
  if (data.notes) {
    // Top border
    pdf.setLineWidth(0.3);
    pdf.setDrawColor(gray200[0], gray200[1], gray200[2]);
    pdf.line(leftColX, yPosition, 190, yPosition);
    
    yPosition += 10;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(gray400[0], gray400[1], gray400[2]);
    pdf.text("PAYMENT TERMS & NOTES", leftColX, yPosition);
    
    // Small underline
    pdf.setLineWidth(0.5);
    pdf.setDrawColor(black[0], black[1], black[2]);
    pdf.line(leftColX, yPosition + 2, leftColX + 45, yPosition + 2);

    yPosition += 10;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(gray600[0], gray600[1], gray600[2]);
    const noteLines = pdf.splitTextToSize(data.notes, 160);
    pdf.text(noteLines, leftColX, yPosition);
  }

  return pdf;
}

export async function generatePDF(data: InvoiceData) {
  const pdf = createInvoicePDF(data);
  pdf.save(`invoice-${data.invoiceNumber}.pdf`);
}

export async function printPDF(data: InvoiceData) {
  const pdf = createInvoicePDF(data);
  pdf.autoPrint();
  const pdfBlob = pdf.output('bloburl');
  window.open(pdfBlob.toString(), '_blank');
}
