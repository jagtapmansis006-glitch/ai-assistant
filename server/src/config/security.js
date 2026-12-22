const RULES = [
  [/.{8,}/, "at least 8 characters"],
  [/[A-Z]/, "an uppercase letter"],
  [/[a-z]/, "a lowercase letter"],
  [/\d/, "a number"],
  [/[^A-Za-z0-9]/, "a symbol"],
];
const checkPassword = (password) => {
  if (typeof password !== "string") return "Password is required";
  if (Buffer.byteLength(password) > 72) return "Password is too long";
  const missing = RULES.filter(([rule]) => !rule.test(password)).map(([, text]) => text);
  return missing.length ? "Password needs " + missing.join(", ") : null;
};
module.exports = { checkPassword };
