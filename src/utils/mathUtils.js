const divideAndRoundTwoNumbers = (numerator, denominator) => {
  if (typeof numerator !== 'number' || typeof denominator !== 'number') {
    throw new Error('Both inputs must be numbers.');
  }
  return Math.round((numerator / denominator) * 1e2) / 1e2;
};

const roundNumber = (number) => {
  if (typeof number !== 'number') {
    throw new Error('Input must be a number.');
  }
  return Math.round(number * 1e2) / 1e2;
};

const roundNumberNonDecimal = (number) => {
  if (typeof number !== 'number') {
    throw new Error('Input must be a number.');
  }
  return Math.round(number);
};

module.exports = {
  divideAndRoundTwoNumbers,
  roundNumber,
  roundNumberNonDecimal,
};
