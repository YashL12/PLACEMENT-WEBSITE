/**
 * Identifier normalization helpers for flexible login (Email, Mobile, Enrollment Number).
 * Ensures consistent formatting on both user creation and login lookup.
 */

function normalizeEmail(value) {
  if (!value || typeof value !== 'string') return undefined;
  const trimmed = value.trim().toLowerCase();
  return trimmed || undefined;
}

function normalizeMobile(value) {
  if (!value || typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;

  // Strip spaces, dashes, parentheses, dots, and leading '+'
  let digits = trimmed.replace(/[\s\-().+]/g, '');
  if (!digits || !/^\d+$/.test(digits)) {
    return undefined;
  }

  // Strip leading 0 if 11 digits (e.g., 09876543210 -> 9876543210)
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  // Normalize 10-digit Indian mobile numbers to include 91 country code
  if (digits.length === 10) {
    digits = `91${digits}`;
  }

  return digits;
}

function normalizeEnrollment(value) {
  if (!value || typeof value !== 'string') return undefined;
  const cleaned = value.trim().replace(/\s+/g, '').toUpperCase();
  return cleaned || undefined;
}

/**
 * Build MongoDB $or lookup clauses for a raw loginId string.
 */
function buildLoginLookup(rawLoginId) {
  const raw = (rawLoginId || '').trim();
  if (!raw) return { userOr: [], adminOr: [] };

  const userOr = [];
  const adminOr = [];

  if (raw.includes('@')) {
    const email = normalizeEmail(raw);
    if (email) {
      userOr.push({ email });
      adminOr.push({ email });
    }
  } else {
    // Could be email without @? No, email has @. Could be mobile, enrollment, or admin username.
    const normalizedMobile = normalizeMobile(raw);
    if (normalizedMobile) {
      userOr.push({ mobile: normalizedMobile });
      // Also match 10-digit unprefixed mobile if legacy data exists
      if (normalizedMobile.startsWith('91') && normalizedMobile.length === 12) {
        userOr.push({ mobile: normalizedMobile.slice(2) });
      }
    }

    const enrollment = normalizeEnrollment(raw);
    if (enrollment) {
      userOr.push({ enrollmentNumber: enrollment });
    }

    adminOr.push({ username: raw });
    adminOr.push({ username: raw.toLowerCase() });
  }

  return { userOr, adminOr };
}

module.exports = {
  normalizeEmail,
  normalizeMobile,
  normalizeEnrollment,
  buildLoginLookup,
};

