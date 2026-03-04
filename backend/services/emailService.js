const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

const sendEmail = async (to, subject, html, attachments = []) => {
  try {
    if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your_email@gmail.com') {
      console.log(`[Email Stub] To: ${to}, Subject: ${subject}`);
      return { stub: true, message: 'Email service not configured' };
    }

    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: `"City Hospital HMS" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      attachments
    });
    return info;
  } catch (error) {
    console.error('Email send error:', error.message);
    return { error: error.message };
  }
};

const sendAppointmentConfirmation = async (email, appointment) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">Appointment Confirmed</h2>
      <p>Your appointment has been confirmed with the following details:</p>
      <table style="width: 100%; border-collapse: collapse;">
        <tr><td style="padding: 8px; font-weight: bold;">Doctor:</td><td style="padding: 8px;">${appointment.doctorName}</td></tr>
        <tr><td style="padding: 8px; font-weight: bold;">Date:</td><td style="padding: 8px;">${new Date(appointment.date).toLocaleDateString()}</td></tr>
        <tr><td style="padding: 8px; font-weight: bold;">Time:</td><td style="padding: 8px;">${appointment.timeSlot}</td></tr>
        <tr><td style="padding: 8px; font-weight: bold;">Type:</td><td style="padding: 8px;">${appointment.type}</td></tr>
        <tr><td style="padding: 8px; font-weight: bold;">Token:</td><td style="padding: 8px;">#${appointment.tokenNumber}</td></tr>
      </table>
      <p style="color: #666; margin-top: 20px;">- City Hospital Management System</p>
    </div>
  `;
  return sendEmail(email, 'Appointment Confirmed - City Hospital', html);
};

const sendAppointmentCancellation = async (email, appointment) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #dc2626;">Appointment Cancelled</h2>
      <p>Your appointment has been cancelled:</p>
      <p><strong>Doctor:</strong> ${appointment.doctorName}</p>
      <p><strong>Date:</strong> ${new Date(appointment.date).toLocaleDateString()}</p>
      <p><strong>Reason:</strong> ${appointment.cancelReason || 'Not specified'}</p>
      <p style="color: #666; margin-top: 20px;">- City Hospital Management System</p>
    </div>
  `;
  return sendEmail(email, 'Appointment Cancelled - City Hospital', html);
};

const sendPrescriptionEmail = async (email, prescription, pdfBuffer) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">Your Prescription</h2>
      <p>Dr. ${prescription.doctorName} has written a prescription for you.</p>
      <p><strong>Diagnosis:</strong> ${prescription.diagnosis}</p>
      <p>Please find the prescription attached as a PDF.</p>
      <p style="color: #666; margin-top: 20px;">- City Hospital Management System</p>
    </div>
  `;
  const attachments = pdfBuffer ? [{ filename: 'prescription.pdf', content: pdfBuffer }] : [];
  return sendEmail(email, 'Your Prescription - City Hospital', html, attachments);
};

const sendLabReportEmail = async (email, report, pdfBuffer) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #059669;">Lab Report Ready</h2>
      <p>Your ${report.testName} report is ready.</p>
      <p>Please find the report attached as a PDF.</p>
      <p style="color: #666; margin-top: 20px;">- City Hospital Management System</p>
    </div>
  `;
  const attachments = pdfBuffer ? [{ filename: 'lab-report.pdf', content: pdfBuffer }] : [];
  return sendEmail(email, 'Lab Report Ready - City Hospital', html, attachments);
};

const sendVerificationStatusEmail = async (email, status, role) => {
  const isApproved = status === 'approved';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: ${isApproved ? '#059669' : '#dc2626'};">Application ${isApproved ? 'Approved' : 'Rejected'}</h2>
      <p>Your ${role} application has been ${status}.</p>
      ${isApproved ? '<p>You can now log in to the system.</p>' : '<p>Please contact administration for more details.</p>'}
      <p style="color: #666; margin-top: 20px;">- City Hospital Management System</p>
    </div>
  `;
  return sendEmail(email, `Application ${status} - City Hospital`, html);
};

const sendEmergencyAlert = async (emails, details) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 2px solid #dc2626; padding: 20px;">
      <h2 style="color: #dc2626;">EMERGENCY ALERT</h2>
      <p style="font-size: 16px; font-weight: bold;">${details.message || 'Emergency mode has been activated.'}</p>
      <p>Please report to your stations immediately.</p>
      <p style="color: #666; margin-top: 20px;">- City Hospital Management System</p>
    </div>
  `;
  const emailList = Array.isArray(emails) ? emails.join(', ') : emails;
  return sendEmail(emailList, 'EMERGENCY ALERT - City Hospital', html);
};

module.exports = {
  sendEmail, sendAppointmentConfirmation, sendAppointmentCancellation,
  sendPrescriptionEmail, sendLabReportEmail, sendVerificationStatusEmail, sendEmergencyAlert
};
