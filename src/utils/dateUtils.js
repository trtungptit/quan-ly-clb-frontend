export const isPastDate = (dateStr) => {
  if (!dateStr) return false;
  const targetDate = new Date(dateStr);
  const today = new Date();
  
  if (dateStr.length === 10) { // yyyy-mm-dd
    targetDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
  }
  
  return targetDate < today;
};
