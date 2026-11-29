const HttpError = require('./httpError');

// Saudi mobile → canonical 9 digits starting with 5 (e.g. 543786901)
function normalizePhone(value = '') {
  let d = String(value).replace(/\D/g, '');
  if (d.startsWith('966')) d = d.slice(3);
  if (d.startsWith('0')) d = d.slice(1);
  return d;
}
const isValidPhone = (v) => /^5\d{8}$/.test(normalizePhone(v));
const isValidName = (v = '') => /^[\p{L}\s'-]{2,50}$/u.test(String(v).trim());
const isStrongPassword = (p = '') =>
  typeof p === 'string' && p.length >= 8 && p.length <= 100 &&
  /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p) && /[^A-Za-z0-9]/.test(p);
const isLettersOnly = (v = '') => /^[\p{L}\s-]{1,60}$/u.test(String(v).trim());

// throws 400 with field errors if any check fails
function check(rules) {
  const fields = {};
  for (const [field, ok, message] of rules) if (!ok) fields[field] = message;
  if (Object.keys(fields).length) {
    const err = new HttpError(400, 'validation_error', Object.values(fields)[0]);
    err.fields = fields;
    throw err;
  }
}

const PASSWORD_MESSAGE = 'Password must be at least 8 characters with upper & lower case letters, a number and a symbol';

module.exports = { normalizePhone, isValidPhone, isValidName, isStrongPassword, isLettersOnly, check, PASSWORD_MESSAGE };
