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
  
  // Style the clone for A4 dimensions with higher resolution
  clone.style.position = 'absolute';
  clone.style.left = '-9999px';
  clone.style.top = '0';
  clone.style.width = '800px';
  clone.style.minHeight = '1132px';
  clone.style.padding = '48px';
  clone.style.boxSizing = 'border-box';
  clone.style.backgroundColor = '#ffffff';
  clone.style.boxShadow = 'none';
  clone.style.border = 'none';
  (clone.style as any)['-webkit-font-smoothing'] = 'antialiased';
  (clone.style as any)['font-smooth'] = 'always';
  
  // Add to document temporarily
  document.body.appendChild(clone);

  // Wait for fonts and images to load
  await new Promise(resolve => setTimeout(resolve, 200));

  // Capture with maximum quality - scale 4 for sharper text
  const canvas = await html2canvas(clone, {
    scale: 4,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false,
    width: 800,
    windowWidth: 800,
    imageTimeout: 0,
  });

  // Remove clone
  document.body.removeChild(clone);

  // Create PDF
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: false,
  });

  const pdfWidth = 210;
  const pdfHeight = 297;
  
  // Add high quality image to PDF
  const imgData = canvas.toDataURL('image/png', 1.0);
  const imgHeight = (canvas.height * pdfWidth) / canvas.width;
  
  if (imgHeight <= pdfHeight) {
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeight, undefined, 'NONE');
  } else {
    const scale = pdfHeight / imgHeight;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth * scale, pdfHeight, undefined, 'NONE');
  }

  return pdf;
}

export async function generatePDF(data: InvoiceData) {
  const pdf = await capturePreviewToPDF();
  pdf.save(`invoice-${data.invoiceNumber}.pdf`);
}

export async function printPDF(data: InvoiceData) {
  // Use browser's native print for best quality
  const previewElement = document.querySelector('.invoice-preview') as HTMLElement;
  
  if (!previewElement) {
    throw new Error('Invoice preview not found');
  }

  // Create a new window with just the invoice for printing
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    throw new Error('Could not open print window');
  }

  // Get all stylesheets
  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map(el => el.outerHTML)
    .join('\n');

  // Write the print document
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Invoice ${data.invoiceNumber}</title>
        ${styles}
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          @page {
            size: A4;
            margin: 15mm;
          }
          @media print {
            html, body {
              width: 210mm;
              height: 297mm;
              margin: 0;
              padding: 0;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .invoice-preview {
              width: 100% !important;
              max-width: 180mm !important;
              min-height: auto !important;
              height: auto !important;
              padding: 0 !important;
              margin: 0 auto !important;
              box-shadow: none !important;
              border: none !important;
              background: white !important;
              transform: none !important;
            }
          }
          html, body {
            margin: 0;
            padding: 0;
            background: white;
          }
          .invoice-preview {
            width: 180mm !important;
            max-width: 180mm !important;
            margin: 0 auto !important;
            padding: 0 !important;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
          }
        </style>
      </head>
      <body>
        ${previewElement.outerHTML}
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.close();
            }, 500);
          };
        </script>
      </body>
    </html>
  `);
  
  printWindow.document.close();
}
