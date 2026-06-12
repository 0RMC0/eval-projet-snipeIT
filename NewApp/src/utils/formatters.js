// Helper for parsing name into First and Last name
export const parseFullName = (fullName) => {
  if (!fullName) return { first_name: 'Unknown', last_name: 'User' };
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) {
    return { first_name: parts[0], last_name: '.' };
  }
  return {
    first_name: parts[0],
    last_name: parts.slice(1).join(' ')
  };
};

// Helper for converting date from DD/MM/YYYY to YYYY-MM-DD for Snipe-IT
export const formatToSnipeDate = (dateStr) => {
  if (!dateStr) return null;
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    const day = parts[0].padStart(2, '0');
    const month = parts[1].padStart(2, '0');
    const year = parts[2];
    return `${year}-${month}-${day}`;
  }
  return dateStr;
};
