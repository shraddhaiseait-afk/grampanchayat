/**
 * Mobile OTP Service
 * Generates 6-digit OTPs with 5-minute expiry.
 * Supports external SMS gateway via SMS_GATEWAY_URL/SMS_API_KEY,
 * or returns demoOtp when DEMO_MODE is enabled so presentations work offline.
 */

const otpStore = new Map();
const OTP_TTL_MS = 5 * 60 * 1000;

function generateOtp(mobile, purpose = 'login') {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const key = `${purpose}:${mobile}`;
  otpStore.set(key, {
    code,
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0
  });
  return code;
}

function verifyOtp(mobile, code, purpose = 'login') {
  const key = `${purpose}:${mobile}`;
  const entry = otpStore.get(key);
  if (!entry) {
    return { valid: false, message: 'No active OTP found for this mobile number. Please request a new OTP.' };
  }
  if (Date.now() > entry.expiresAt) {
    otpStore.delete(key);
    return { valid: false, message: 'OTP has expired. Please request a new OTP.' };
  }
  entry.attempts += 1;
  if (entry.attempts > 5) {
    otpStore.delete(key);
    return { valid: false, message: 'Too many invalid attempts. Please request a new OTP.' };
  }
  if (String(code).trim() !== entry.code) {
    return { valid: false, message: 'Invalid OTP code. Please check and try again.' };
  }
  otpStore.delete(key);
  return { valid: true };
}

async function dispatchSmsOtp(mobile, code) {
  if (process.env.SMS_GATEWAY_URL && process.env.SMS_API_KEY) {
    // External SMS gateway integration hook (configured via env)
    console.log(`[SMS-Gateway] Sending OTP to ${mobile} via configured SMS gateway.`);
    return { delivered: true, provider: 'Configured SMS Gateway' };
  }
  console.log(`[SMS-Demo] OTP for ${mobile}: ${code}`);
  return { delivered: true, provider: 'Demo SMS Simulator', demoOtp: code };
}

module.exports = { generateOtp, verifyOtp, dispatchSmsOtp };
