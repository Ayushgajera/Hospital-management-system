const PDFDocument = require('pdfkit');

const generatePrescriptionPDF = (prescriptionData) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const buffers = [];
    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    // Header
    doc.fontSize(20).font('Helvetica-Bold').text('City Hospital', { align: 'center' });
    doc.fontSize(10).font('Helvetica').text('123 Medical Avenue, Healthcare City', { align: 'center' });
    doc.text('Phone: (555) 123-4567 | Email: info@cityhospital.com', { align: 'center' });
    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown();

    // Title
    doc.fontSize(16).font('Helvetica-Bold').text('PRESCRIPTION', { align: 'center' });
    doc.moveDown();

    // Patient & Doctor Info
    doc.fontSize(10).font('Helvetica-Bold').text('Patient: ', { continued: true }).font('Helvetica').text(prescriptionData.patientName || 'N/A');
    doc.font('Helvetica-Bold').text('Doctor: ', { continued: true }).font('Helvetica').text(prescriptionData.doctorName || 'N/A');
    doc.font('Helvetica-Bold').text('Date: ', { continued: true }).font('Helvetica').text(new Date(prescriptionData.date).toLocaleDateString());
    doc.font('Helvetica-Bold').text('Diagnosis: ', { continued: true }).font('Helvetica').text(prescriptionData.diagnosis || 'N/A');
    doc.moveDown();

    // Medicines Table
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(0.5);
    doc.fontSize(10).font('Helvetica-Bold');
    const tableTop = doc.y;
    doc.text('Medicine', 50, tableTop, { width: 120 });
    doc.text('Dosage', 170, tableTop, { width: 80 });
    doc.text('Frequency', 250, tableTop, { width: 100 });
    doc.text('Duration', 350, tableTop, { width: 80 });
    doc.text('Instructions', 430, tableTop, { width: 120 });
    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(0.5);

    doc.font('Helvetica').fontSize(9);
    if (prescriptionData.medicines && prescriptionData.medicines.length > 0) {
      prescriptionData.medicines.forEach((med) => {
        const y = doc.y;
        doc.text(med.name || '', 50, y, { width: 120 });
        doc.text(med.dosage || '', 170, y, { width: 80 });
        doc.text(med.frequency || '', 250, y, { width: 100 });
        doc.text(med.duration || '', 350, y, { width: 80 });
        doc.text(med.instructions || '', 430, y, { width: 120 });
        doc.moveDown();
      });
    }

    doc.moveDown();
    if (prescriptionData.additionalNotes) {
      doc.font('Helvetica-Bold').fontSize(10).text('Notes: ', { continued: true }).font('Helvetica').text(prescriptionData.additionalNotes);
    }

    if (prescriptionData.followUpDate) {
      doc.moveDown();
      doc.font('Helvetica-Bold').text('Follow-up Date: ', { continued: true }).font('Helvetica').text(new Date(prescriptionData.followUpDate).toLocaleDateString());
    }

    doc.moveDown(3);
    doc.moveTo(380, doc.y).lineTo(550, doc.y).stroke();
    doc.fontSize(10).text("Doctor's Signature", 380, doc.y + 5, { width: 170, align: 'center' });

    doc.end();
  });
};

const generateLabReportPDF = (reportData) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const buffers = [];
    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    // Header
    doc.fontSize(20).font('Helvetica-Bold').text('City Hospital', { align: 'center' });
    doc.fontSize(10).font('Helvetica').text('Laboratory Department', { align: 'center' });
    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown();

    doc.fontSize(16).font('Helvetica-Bold').text('LAB REPORT', { align: 'center' });
    doc.moveDown();

    doc.fontSize(10).font('Helvetica-Bold').text('Patient: ', { continued: true }).font('Helvetica').text(reportData.patientName || 'N/A');
    doc.font('Helvetica-Bold').text('Requesting Doctor: ', { continued: true }).font('Helvetica').text(reportData.doctorName || 'N/A');
    doc.font('Helvetica-Bold').text('Test: ', { continued: true }).font('Helvetica').text(reportData.testName || 'N/A');
    doc.font('Helvetica-Bold').text('Category: ', { continued: true }).font('Helvetica').text(reportData.testCategory || 'N/A');
    doc.font('Helvetica-Bold').text('Date: ', { continued: true }).font('Helvetica').text(new Date(reportData.date).toLocaleDateString());
    doc.moveDown();

    // Results Table
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(0.5);
    const tableTop = doc.y;
    doc.fontSize(10).font('Helvetica-Bold');
    doc.text('Parameter', 50, tableTop, { width: 130 });
    doc.text('Value', 180, tableTop, { width: 80 });
    doc.text('Normal Range', 260, tableTop, { width: 120 });
    doc.text('Unit', 380, tableTop, { width: 60 });
    doc.text('Status', 440, tableTop, { width: 100 });
    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(0.5);

    doc.fontSize(9);
    if (reportData.results && reportData.results.length > 0) {
      reportData.results.forEach((result) => {
        const y = doc.y;
        doc.font('Helvetica').text(result.parameter || '', 50, y, { width: 130 });
        doc.font(result.isAbnormal ? 'Helvetica-Bold' : 'Helvetica').text(result.value || '', 180, y, { width: 80 });
        doc.font('Helvetica').text(result.normalRange || '', 260, y, { width: 120 });
        doc.text(result.unit || '', 380, y, { width: 60 });
        doc.font(result.isAbnormal ? 'Helvetica-Bold' : 'Helvetica').text(result.isAbnormal ? 'ABNORMAL' : 'Normal', 440, y, { width: 100 });
        doc.moveDown();
      });
    }

    if (reportData.remarks) {
      doc.moveDown();
      doc.font('Helvetica-Bold').fontSize(10).text('Remarks: ', { continued: true }).font('Helvetica').text(reportData.remarks);
    }

    doc.moveDown();
    if (reportData.labTechName) {
      doc.font('Helvetica-Bold').text('Lab Technician: ', { continued: true }).font('Helvetica').text(reportData.labTechName);
    }

    doc.end();
  });
};

const generateInvoicePDF = (invoiceData) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const buffers = [];
    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    doc.fontSize(20).font('Helvetica-Bold').text('City Hospital', { align: 'center' });
    doc.fontSize(10).font('Helvetica').text('INVOICE', { align: 'center' });
    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown();

    doc.fontSize(10);
    doc.font('Helvetica-Bold').text('Patient: ', { continued: true }).font('Helvetica').text(invoiceData.patientName || 'N/A');
    doc.font('Helvetica-Bold').text('Date: ', { continued: true }).font('Helvetica').text(new Date().toLocaleDateString());
    doc.moveDown();

    let total = 0;
    doc.font('Helvetica-Bold');
    doc.text('Item', 50, doc.y, { width: 300 });
    doc.text('Amount', 400, doc.y - doc.currentLineHeight(), { width: 100, align: 'right' });
    doc.moveDown(0.5);
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(0.5);

    doc.font('Helvetica');
    if (invoiceData.consultationFee) {
      doc.text('Consultation Fee', 50);
      doc.text(`Rs ${invoiceData.consultationFee}`, 400, doc.y - doc.currentLineHeight(), { width: 100, align: 'right' });
      total += invoiceData.consultationFee;
      doc.moveDown(0.5);
    }

    if (invoiceData.medicines && invoiceData.medicines.length > 0) {
      invoiceData.medicines.forEach(med => {
        doc.text(`${med.name} x${med.quantity || 1}`, 50);
        doc.text(`Rs ${med.price || 0}`, 400, doc.y - doc.currentLineHeight(), { width: 100, align: 'right' });
        total += (med.price || 0);
        doc.moveDown(0.5);
      });
    }

    doc.moveDown(0.5);
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(0.5);
    doc.font('Helvetica-Bold').text('Total:', 50, doc.y, { width: 300 });
    doc.text(`Rs ${total}`, 400, doc.y - doc.currentLineHeight(), { width: 100, align: 'right' });

    doc.end();
  });
};

module.exports = { generatePrescriptionPDF, generateLabReportPDF, generateInvoicePDF };
