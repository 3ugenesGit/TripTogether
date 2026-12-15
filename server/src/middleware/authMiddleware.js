export const protect = (req, res, next) => {
  if (!req.session || !req.session.userId) {
    const error = new Error('You must be logged in to access this resource');
    error.status = 401;
    error.code = 'UNAUTHORIZED';
    return next(error);
  }
  next();
};
