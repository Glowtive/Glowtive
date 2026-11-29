// Front-end form validation helpers

// Saudi mobile: 05XXXXXXXX, 5XXXXXXXX or +9665XXXXXXXX
export const normalizePhone = (value = '') => {
  let d = value.replace(/\D/g, '');
  if (d.startsWith('966')) d = d.slice(3);
  if (d.startsWith('0')) d = d.slice(1);
  return d; // 5XXXXXXXX
};
export const isValidPhone = (value) => /^5\d{8}$/.test(normalizePhone(value));

export const isValidName = (value = '') => /^[\p{L}\s'-]{2,}$/u.test(value.trim());

// letters (any language), spaces and hyphens — used for allergy ingredients
export const isLettersOnly = (value = '') => /^[\p{L}\s-]+$/u.test(value);

export const PASSWORD_RULES = [
  { key: 'length', label: 'Must be at least 8 character long', test: (p) => p.length >= 8 },
  { key: 'case', label: 'Must contain an uppercase and a lowercase letter(A,z)', test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { key: 'number', label: 'Must contain at least one number', test: (p) => /\d/.test(p) },
  { key: 'special', label: 'Must contain a special characters (!,%,@,#,etc.)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];
export const isStrongPassword = (p = '') => PASSWORD_RULES.every((r) => r.test(p));
