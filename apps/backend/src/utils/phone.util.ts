export const maskPhoneNumber = (phone: string): string => {
  const cleaned = phone.replace(/\s+/g, '');
  if (cleaned.length <= 6) return '***';
  const start = cleaned.slice(0, 3);
  const end = cleaned.slice(-3);
  return `${start}****${end}`;
};