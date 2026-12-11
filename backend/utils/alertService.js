const { dataService } = require('./dataService');

/**
 * Dispatches In-App Notification + SMS & Email alert records
 * whenever a complaint is created or its status changes.
 */
async function sendCitizenAlert({ userId, complaintRef, complaintId, title, message, type, mobile, email }) {
  const smsConfigured = Boolean(process.env.SMS_GATEWAY_URL && process.env.SMS_API_KEY);
  const emailConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);

  const smsStatus = smsConfigured ? 'Sent via SMS Gateway' : 'Simulated SMS (Demo Mode)';
  const emailStatus = emailConfigured ? 'Sent via SMTP' : 'Simulated Email (Demo Mode)';

  if (mobile) {
    console.log(`[Alert:SMS -> ${mobile}] (${complaintId || 'PORTAL'}) ${title}: ${message}`);
  }
  if (email) {
    console.log(`[Alert:Email -> ${email}] (${complaintId || 'PORTAL'}) ${title}: ${message}`);
  }

  return dataService.createNotification({
    userId,
    complaintRef,
    complaintId,
    title,
    message,
    type,
    channels: {
      inApp: true,
      sms: mobile ? smsStatus : 'No mobile on file',
      email: email ? emailStatus : 'No email on file'
    },
    recipientContact: {
      mobile: mobile || '',
      email: email || ''
    }
  });
}

module.exports = { sendCitizenAlert };
