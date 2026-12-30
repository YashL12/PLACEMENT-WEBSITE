/**
 * Centralized Admin WhatsApp contact configuration.
 * Set VITE_ADMIN_WHATSAPP_NUMBER in your frontend environment (digits only, with country code).
 */

const RAW_ADMIN_WHATSAPP_NUMBER = import.meta.env.VITE_ADMIN_WHATSAPP_NUMBER || '916351521549';

// Strip '+', spaces, brackets, hyphens, and any non-digit characters
const cleanedDigits = RAW_ADMIN_WHATSAPP_NUMBER.replace(/\D/g, '');
export const ADMIN_WHATSAPP_NUMBER =
  cleanedDigits.length === 10 ? `91${cleanedDigits}` : cleanedDigits;

export const ADMIN_WHATSAPP_MESSAGE =
  'Hello Admin, I want to access GECR Placement Sarthi. Please help me with my login credentials.';

export function getAdminWhatsAppUrl() {
  if (!ADMIN_WHATSAPP_NUMBER) return null;
  const encodedText = encodeURIComponent(ADMIN_WHATSAPP_MESSAGE);
  return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodedText}`;
}
