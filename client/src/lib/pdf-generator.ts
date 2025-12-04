import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { type InvoiceData } from "@/pages/invoice-generator";

async function capturePreviewToPDF(): Promise<jsPDF> {
  const previewElement = document.querySelector('.invoice-preview') as HTMLElement;
  
  if (!previewElement) {
    throw new Error('Invoice preview not found');
  }

  // Clone the preview for PDF capture
  const clone = previewElement.cloneNode(true) as HTMLElement;
  
  // Style the clone for A4 dimensions
  clone.style.position = 'absolute';
  clone.style.left = '-9999px';
  clone.style.top = '0';
  clone.style.width = '794px'; // A4 width at 96 DPI
  clone.style.minHeight = '1123px'; // A4 height at 96 DPI
  clone.style.padding = '40px';
  clone.style.boxSizing = 'border-box';
  clone.style.backgroundColor = '#ffffff';
  clone.style.boxShadow = 'none';
  clone.style.border = 'none';
  
  // Add to document temporarily
  document.body.appendChild(clone);

  // Wait for any images to load
  await new Promise(resolve => setTimeout(resolve, 100));

  // Capture with high quality
  const canvas = await html2canvas(clone, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false,
    width: 794,
    windowWidth: 794,
  });

  // Remove clone
  document.body.removeChild(clone);

  // Create PDF
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pdfWidth = 210;
  const pdfHeight = 297;
  
  // Add image to PDF, fitting to page
  const imgData = canvas.toDataURL('image/png', 1.0);
  const imgHeight = (canvas.height * pdfWidth) / canvas.width;
  
  if (imgHeight <= pdfHeight) {
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeight);
  } else {
    // Scale to fit
    const scale = pdfHeight / imgHeight;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth * scale, pdfHeight);
  }

  return pdf;
}

export async function generatePDF(data: InvoiceData) {
  const pdf = await capturePreviewToPDF();
  pdf.save(`invoice-${data.invoiceNumber}.pdf`);
}

export async function printPDF(data: InvoiceData) {
  const pdf = await capturePreviewToPDF();
  pdf.autoPrint();
  const pdfBlob = pdf.output('bloburl');
  window.open(pdfBlob.toString(), '_blank');
}
