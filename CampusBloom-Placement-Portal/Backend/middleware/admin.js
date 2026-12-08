// Use these after verifyToken (it sets req.account)

export const isAdmin = (req, res, next) => {
  if (req.account?.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admins only.',
    });
  }
  next();
};

export const isStudent = (req, res, next) => {
  if (req.account?.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Only student accounts can do this.',
    });
  }
  next();
};

export const isAdminOrCompany = (req, res, next) => {
  if (!['admin', 'company'].includes(req.account?.role)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only recruiters or admins can manage drives.',
    });
  }
  next();
};
