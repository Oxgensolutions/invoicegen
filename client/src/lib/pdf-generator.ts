import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { type InvoiceData } from "@/pages/invoice-generator";

export async function generatePDF(data: InvoiceData) {
  const previewElement = document.querySelector('.invoice-preview') as HTMLElement;
  
  if (!previewElement) {
    throw new Error('Invoice preview not found');
  }

  // Capture the preview element as canvas
  const canvas = await html2canvas(previewElement, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false,
  });

  // Calculate dimensions to fit A4
  const imgWidth = 210; // A4 width in mm
  const pageHeight = 297; // A4 height in mm
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  const pdf = new jsPDF('p', 'mm', 'a4');
  
  // If content is taller than one page, scale it to fit
  let finalWidth = imgWidth;
  let finalHeight = imgHeight;
  
  if (imgHeight > pageHeight) {
    const ratio = pageHeight / imgHeight;
    finalWidth = imgWidth * ratio;
    finalHeight = pageHeight;
  }

  // Center horizontally if scaled down
  const xOffset = (imgWidth - finalWidth) / 2;

  pdf.addImage(
    canvas.toDataURL('image/png'),
    'PNG',
    xOffset,
    0,
    finalWidth,
    finalHeight
  );

  pdf.save(`invoice-${data.invoiceNumber}.pdf`);
}

export async function printPDF(data: InvoiceData) {
  const previewElement = document.querySelector('.invoice-preview') as HTMLElement;
  
  if (!previewElement) {
    throw new Error('Invoice preview not found');
  }

  // Capture the preview element as canvas
  const canvas = await html2canvas(previewElement, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false,
  });

  // Calculate dimensions to fit A4
  const imgWidth = 210; // A4 width in mm
  const pageHeight = 297; // A4 height in mm
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  const pdf = new jsPDF('p', 'mm', 'a4');
  
  // If content is taller than one page, scale it to fit
  let finalWidth = imgWidth;
  let finalHeight = imgHeight;
  
  if (imgHeight > pageHeight) {
    const ratio = pageHeight / imgHeight;
    finalWidth = imgWidth * ratio;
    finalHeight = pageHeight;
  }

  // Center horizontally if scaled down
  const xOffset = (imgWidth - finalWidth) / 2;

  pdf.addImage(
    canvas.toDataURL('image/png'),
    'PNG',
    xOffset,
    0,
    finalWidth,
    finalHeight
  );

  // Open in new window for printing
  pdf.autoPrint();
  const pdfBlob = pdf.output('bloburl');
  window.open(pdfBlob.toString(), '_blank');
}
