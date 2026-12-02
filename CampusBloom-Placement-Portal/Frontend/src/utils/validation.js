export const PASSWORD_HINT = '8+ characters with uppercase, lowercase, a number and a special character (@$!%*?&#).'

export const isStrongPassword = (password) =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/.test(password)

export const isValidEmail = (email) => /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email.trim())

export const isValidOtp = (otp) => /^\d{6}$/.test(otp.trim())
