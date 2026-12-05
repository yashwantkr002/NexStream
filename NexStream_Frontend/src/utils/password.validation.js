
export const MIN_PASSWORD_LENGTH = 15;
export const MAX_PASSWORD_BYTES = 72;

export const getNewPasswordValidationError = (password) => {
  if (typeof password !== "string" || password.length === 0) {
    return "Password is required";
  }

  const characterLength = Array.from(password).length;

  if (characterLength < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`;
  }

  if (/^\s+$/u.test(password)) {
    return "Password cannot contain only whitespace";
  }

  const byteLength = new TextEncoder().encode(password).length;

  if (byteLength > MAX_PASSWORD_BYTES) {
    return `Password must not exceed ${MAX_PASSWORD_BYTES} UTF-8 bytes`;
  }

  return null;
};
