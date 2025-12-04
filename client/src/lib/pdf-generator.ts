import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { type InvoiceData } from "@/pages/invoice-generator";

async function capturePreviewToPDF(): Promise<jsPDF> {
  const previewElement = document.querySelector('.invoice-preview') as HTMLElement;
  
  if (!previewElement) {
    throw new Error('Invoice preview not found');
  }

  const clone = previewElement.cloneNode(true) as HTMLElement;
  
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
  
  document.body.appendChild(clone);
  await new Promise(resolve => setTimeout(resolve, 200));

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

  document.body.removeChild(clone);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: false,
  });

  const pdfWidth = 210;
  const pdfHeight = 297;
  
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
  const previewElement = document.querySelector('.invoice-preview') as HTMLElement;
  
  if (!previewElement) {
    throw new Error('Invoice preview not found');
  }

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    throw new Error('Could not open print window');
  }

  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map(el => el.outerHTML)
    .join('\n');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Invoice ${data.invoiceNumber}</title>
        ${styles}
        <style>
          @page {
            size: A4 portrait;
            margin: 0;
          }
          
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }
          
          html, body {
            margin: 0;
            padding: 0;
            width: 210mm;
            height: 297mm;
            background: white;
          }
          
          .print-wrapper {
            width: 210mm;
            height: 297mm;
            padding: 12mm;
            box-sizing: border-box;
            display: flex;
            justify-content: center;
            align-items: flex-start;
            overflow: hidden;
          }
          
          .invoice-preview {
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            min-height: auto !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
            transform-origin: top center !important;
            transform: scale(0.85) !important;
          }
          
          .invoice-preview > div {
            padding: 24px !important;
          }
          
          .invoice-preview .mb-20 {
            margin-bottom: 2.5rem !important;
          }
          
          .invoice-preview .mb-16 {
            margin-bottom: 2rem !important;
          }
          
          .invoice-preview .mt-20 {
            margin-top: 2.5rem !important;
          }
          
          .invoice-preview .pt-8 {
            padding-top: 1rem !important;
          }
          
          .invoice-preview .text-7xl {
            font-size: 3.5rem !important;
          }
          
          .invoice-preview .py-6 {
            padding-top: 0.75rem !important;
            padding-bottom: 0.75rem !important;
          }
          
          @media print {
            html, body {
              width: 210mm;
              height: 297mm;
            }
            
            .print-wrapper {
              page-break-after: avoid;
              page-break-inside: avoid;
            }
            
            .invoice-preview {
              page-break-inside: avoid;
            }
          }
        </style>
      </head>
      <body>
        <div class="print-wrapper">
          ${previewElement.outerHTML}
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.close();
            }, 300);
          };
        </script>
      </body>
    </html>
  `);
  
  printWindow.document.close();
}
