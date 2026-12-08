// Turns a package string like "25 LPA", "6.5 LPA" or "8 LPA (PPO)" into a number (in LPA).
// Returns 0 when no number is found.
export const parsePackageLpa = (text) => {
  const match = String(text ?? '').replace(/,/g, '').match(/\d+(\.\d+)?/);
  return match ? Number(match[0]) : 0;
};
