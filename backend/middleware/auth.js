// =============================================
// Authentication Middleware
// Verifies that the user has a valid session
// =============================================

/**
 * Middleware to check if user is authenticated via session
 */
const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.userId) {
    return next();
  }
  return res.status(401).json({ 
    success: false, 
    message: 'Unauthorized. Please login first.' 
  });
};

/**
 * Middleware to check if user is already logged in
 */
const isLoggedIn = (req, res, next) => {
  if (req.session && req.session.userId) {
    return res.status(400).json({ 
      success: false, 
      message: 'Already logged in.' 
    });
  }
  return next();
};

module.exports = { isAuthenticated, isLoggedIn };
