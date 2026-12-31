const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const id = (value, label = 'ID') => {
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 1 || n > 4294967295) fail(400, 'Invalid ' + label);
  return n;
};
const str = (value, label, max = 255, required = true) => {
  if (value == null && !required) return null;
  if (typeof value !== 'string' || (required && !value.trim()) || value.length > max) fail(400, 'Invalid ' + label);
  return value.trim();
};
const date = (value, label) => {
  if (!value || typeof value !== 'string' && !(value instanceof Date)) fail(400, 'Invalid ' + label);
  const d = new Date(value);
  if (Number.isNaN(+d)) fail(400, 'Invalid ' + label);
  return d;
};
module.exports = { fail, id, str, date };
