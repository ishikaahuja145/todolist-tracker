const startOfDay = (dateValue) => {
  const date = new Date(dateValue);
  date.setHours(0, 0, 0, 0);
  return date;
};

const endOfDay = (dateValue) => {
  const date = startOfDay(dateValue);
  date.setDate(date.getDate() + 1);
  return date;
};

const startOfMonth = (dateValue) => {
  const date = new Date(dateValue);
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

const endOfMonth = (dateValue) => {
  const date = new Date(dateValue);
  return new Date(date.getFullYear(), date.getMonth() + 1, 1);
};

module.exports = {
  startOfDay,
  endOfDay,
  startOfMonth,
  endOfMonth
};
