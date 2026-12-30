/**
 * Centralized Admin WhatsApp contact configuration.
 * Set VITE_ADMIN_WHATSAPP_NUMBER in your frontend environment (digits only, with country code, e.g. 9198XXXXXXXX).
 */

const RAW_ADMIN_WHATSAPP_NUMBER = import.meta.env.VITE_ADMIN_WHATSAPP_NUMBER || '';

// Strip '+', spaces, brackets, hyphens, and any non-digit characters
export const ADMIN_WHATSAPP_NUMBER = RAW_ADMIN_WHATSAPP_NUMBER.replace(/\D/g, '');

export const ADMIN_WHATSAPP_MESSAGE =
  'Hello Admin, I want to access GECR Placement Sarthi. Please help me with my login credentials.';

export function getAdminWhatsAppUrl() {
  if (!ADMIN_WHATSAPP_NUMBER) return null;
  const encodedText = encodeURIComponent(ADMIN_WHATSAPP_MESSAGE);
  return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodedText}`;
}
