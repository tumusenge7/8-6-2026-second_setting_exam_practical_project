function isTextOnly(val) {
  return /^[A-Za-z\s]+$/.test(val);
}

function isPositiveInt(val) {
  const n = Number(val);
  return Number.isInteger(n) && n >= 0;
}

function isPositiveNum(val) {
  const n = Number(val);
  return !isNaN(n) && n >= 0;
}

module.exports = { isTextOnly, isPositiveInt, isPositiveNum };
