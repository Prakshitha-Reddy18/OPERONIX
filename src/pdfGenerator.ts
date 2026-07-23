import jsPDF from 'jspdf';
import { Challan } from '../types';

export function generateChallanPDF(challan: Challan) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 15;

  // Header Background
  doc.setFillColor(30, 41, 59); // Slate 800
  doc.rect(0, 0, pageWidth, 32, 'F');

  // Header Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('APEX WHOLESALE & LOGISTICS', 14, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('108 Distribution Hub, Sector 4, Industrial Area, MH - 400093', 14, 20);
  doc.text('GSTIN: 27APEXW9876K1Z1 | Phone: +91 22 5555 8000 | Email: billing@apexwholesale.com', 14, 25);

  // Document Badge Right
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('SALES CHALLAN', pageWidth - 14, 16, { align: 'right' });
  doc.setFontSize(10);
  doc.text(`# ${challan.challanNumber}`, pageWidth - 14, 22, { align: 'right' });

  y = 42;

  // Status Badge Color
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  if (challan.status === 'Confirmed') {
    doc.setFillColor(220, 252, 231); // Light Green
    doc.setDrawColor(22, 163, 74);
    doc.rect(14, y - 5, 32, 8, 'DF');
    doc.setTextColor(22, 101, 52);
    doc.text('CONFIRMED', 17, y);
  } else if (challan.status === 'Draft') {
    doc.setFillColor(254, 240, 138); // Yellow
    doc.setDrawColor(202, 138, 4);
    doc.rect(14, y - 5, 25, 8, 'DF');
    doc.setTextColor(133, 77, 14);
    doc.text('DRAFT', 18, y);
  } else {
    doc.setFillColor(254, 226, 226); // Red
    doc.setDrawColor(220, 38, 38);
    doc.rect(14, y - 5, 30, 8, 'DF');
    doc.setTextColor(153, 27, 27);
    doc.text('CANCELLED', 16, y);
  }

  // Date and Issuer
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Date: ${new Date(challan.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}`, pageWidth - 14, y, {
    align: 'right',
  });

  y += 10;

  // Customer Info Box
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, y, pageWidth - 28, 32, 3, 3, 'FD');

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('DISPATCH / BILL TO:', 18, y + 7);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(challan.customerSnapshot.businessName || challan.customerSnapshot.name, 18, y + 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Attn: ${challan.customerSnapshot.name} (${challan.customerSnapshot.mobile})`, 18, y + 18);
  doc.text(`Address: ${challan.customerSnapshot.address}`, 18, y + 23);
  if (challan.customerSnapshot.gstNumber) {
    doc.text(`GSTIN: ${challan.customerSnapshot.gstNumber}`, 18, y + 28);
  }

  y += 38;

  // Items Table Header
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, y, pageWidth - 28, 8, 'FD');

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);

  doc.text('#', 18, y + 5.5);
  doc.text('Product Description', 30, y + 5.5);
  doc.text('SKU', 110, y + 5.5);
  doc.text('Price (INR)', 140, y + 5.5, { align: 'right' });
  doc.text('Qty', 165, y + 5.5, { align: 'right' });
  doc.text('Total (INR)', pageWidth - 18, y + 5.5, { align: 'right' });

  y += 8;

  // Items Table Rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);

  challan.items.forEach((item, index) => {
    // Alternate shading
    if (index % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y, pageWidth - 28, 8, 'F');
    }

    doc.setTextColor(51, 65, 85);
    doc.text(String(index + 1), 18, y + 5.5);

    // Truncate name if too long
    const prodName = item.productName.length > 42 ? item.productName.substring(0, 40) + '...' : item.productName;
    doc.text(prodName, 30, y + 5.5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(item.sku, 110, y + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(`Rs. ${item.unitPrice.toLocaleString('en-IN')}`, 140, y + 5.5, { align: 'right' });
    doc.text(String(item.quantity), 165, y + 5.5, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.text(`Rs. ${item.subtotal.toLocaleString('en-IN')}`, pageWidth - 18, y + 5.5, { align: 'right' });

    doc.setDrawColor(241, 245, 249);
    doc.line(14, y + 8, pageWidth - 14, y + 8);

    y += 8;
  });

  y += 4;

  // Summary Box Right
  const summaryX = pageWidth - 90;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(summaryX, y, 76, 24, 2, 2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);

  doc.text('Total Dispatch Units:', summaryX + 4, y + 6);
  doc.text(String(challan.totalQuantity), pageWidth - 18, y + 6, { align: 'right' });

  doc.text('Subtotal Amount:', summaryX + 4, y + 12);
  doc.text(`Rs. ${challan.totalAmount.toLocaleString('en-IN')}`, pageWidth - 18, y + 12, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('Grand Total:', summaryX + 4, y + 19);
  doc.text(`Rs. ${challan.totalAmount.toLocaleString('en-IN')}`, pageWidth - 18, y + 19, { align: 'right' });

  // Notes Left
  if (challan.notes) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    doc.text('Challan Remarks / Dispatch Notes:', 14, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(doc.splitTextToSize(challan.notes, 90), 14, y + 11);
  }

  y += 35;

  // Signatures
  doc.setDrawColor(203, 213, 225);
  doc.line(14, y, 60, y);
  doc.line(pageWidth - 60, y, pageWidth - 14, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Received in Good Condition By', 14, y + 5);
  doc.text('Authorized Signatory (Apex Logistics)', pageWidth - 14, y + 5, { align: 'right' });

  // Download PDF file
  doc.save(`Challan_${challan.challanNumber}.pdf`);
}
