import jwt from 'jsonwebtoken';

const getJwtSecret = () => process.env.JWT_SECRET || 'campusbloom-secret';

export const createAuthToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role || 'student',
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
};

export const verifyAuthToken = (token) => jwt.verify(token, getJwtSecret());

export const sanitizeUser = (user) => {
  if (!user) return null;

  const plainUser = user.toObject ? user.toObject() : { ...user };
  const { password, __v, ...safeUser } = plainUser;
  return { ...safeUser, id: String(safeUser._id) };
};

export const normalizeEmail = (email = '') => email.trim().toLowerCase();

export const validateEmail = (email) => {
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email);
};

// min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special character
export const validatePassword = (password) => {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/.test(password);
};

export const PASSWORD_RULES =
  'Password must be at least 8 characters long and include uppercase, lowercase, a number, and a special character (@$!%*?&#).';
