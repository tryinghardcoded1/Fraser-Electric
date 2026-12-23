export interface ContactFormInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export interface CareerApplicationInput {
  fullName: string;
  email: string;
  phone: string;
  roleTitle: string;
  experienceYears: string;
  note: string;
}

export type ValidationErrors<T extends string> = Partial<Record<T, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Normalizes a phone string toward international digits for validation.
 * Returns normalized string (e.g. "+19295495475") or null if invalid length.
 */
export function normalizePhoneE164(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 10) {
    return `+1${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('1')) {
    return `+${digits}`;
  }
  if (digits.length >= 8 && digits.length <= 15 && trimmed.startsWith('+')) {
    return `+${digits}`;
  }
  return null;
}

export function validateContactForm(
  input: ContactFormInput
): ValidationErrors<keyof ContactFormInput> {
  const errors: ValidationErrors<keyof ContactFormInput> = {};

  if (!input.firstName.trim()) {
    errors.firstName = 'Please enter your first name.';
  } else if (input.firstName.trim().length > 80) {
    errors.firstName = 'First name must be 80 characters or fewer.';
  }

  if (input.lastName.trim().length > 80) {
    errors.lastName = 'Last name must be 80 characters or fewer.';
  }

  if (!input.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_RE.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (input.phone.trim() && !normalizePhoneE164(input.phone)) {
    errors.phone = 'Enter a valid phone number (e.g. 929-549-5475).';
  }

  if (input.subject.trim().length > 120) {
    errors.subject = 'Subject must be 120 characters or fewer.';
  }

  if (!input.message.trim()) {
    errors.message = 'Please share a brief description of your project or inquiry.';
  } else if (input.message.trim().length < 10) {
    errors.message = 'Please provide at least 10 characters so we can assist accurately.';
  } else if (input.message.trim().length > 2000) {
    errors.message = 'Message must be 2,000 characters or fewer.';
  }

  return errors;
}

export function validateCareerApplication(
  input: CareerApplicationInput
): ValidationErrors<keyof CareerApplicationInput> {
  const errors: ValidationErrors<keyof CareerApplicationInput> = {};

  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  if (!input.email.trim() || !EMAIL_RE.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!input.phone.trim() || !normalizePhoneE164(input.phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (!input.roleTitle.trim()) {
    errors.roleTitle = 'Please select a position.';
  }

  if (!input.experienceYears.trim()) {
    errors.experienceYears = 'Please indicate your experience level.';
  }

  if (input.note.trim().length > 1500) {
    errors.note = 'Note must be 1,500 characters or fewer.';
  }

  return errors;
}

export function createReferenceId(prefix: 'INQ' | 'APP' | 'MSG'): string {
  const stamp = Date.now().toString(36).slice(-5).toUpperCase();
  return `${prefix}-${stamp}`;
}
