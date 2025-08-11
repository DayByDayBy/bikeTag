// Error handling service

// Error types
export const ERROR_TYPES = {
  AUTH: 'AUTH_ERROR',
  NETWORK: 'NETWORK_ERROR',
  VALIDATION: 'VALIDATION_ERROR',
  SERVER: 'SERVER_ERROR',
  UNKNOWN: 'UNKNOWN_ERROR'
};

// Error messages
export const ERROR_MESSAGES = {
  [ERROR_TYPES.AUTH]: 'Authentication failed. Please try again.',
  [ERROR_TYPES.NETWORK]: 'Network error. Please check your connection and try again.',
  [ERROR_TYPES.VALIDATION]: 'Invalid input. Please check your data and try again.',
  [ERROR_TYPES.SERVER]: 'Server error. Please try again later.',
  [ERROR_TYPES.UNKNOWN]: 'An unknown error occurred. Please try again.'
};

// Parse Firebase error codes
export const parseFirebaseError = (error) => {
  const errorCode = error.code;
  
  switch (errorCode) {
    case 'auth/email-already-in-use':
      return {
        type: ERROR_TYPES.AUTH,
        message: 'Email already in use. Please use a different email or log in.'
      };
    case 'auth/invalid-email':
      return {
        type: ERROR_TYPES.VALIDATION,
        message: 'Invalid email address. Please check and try again.'
      };
    case 'auth/weak-password':
      return {
        type: ERROR_TYPES.VALIDATION,
        message: 'Password is too weak. Please use a stronger password.'
      };
    case 'auth/user-not-found':
      return {
        type: ERROR_TYPES.AUTH,
        message: 'User not found. Please check your email or register.'
      };
    case 'auth/wrong-password':
      return {
        type: ERROR_TYPES.AUTH,
        message: 'Incorrect password. Please try again.'
      };
    case 'auth/too-many-requests':
      return {
        type: ERROR_TYPES.AUTH,
        message: 'Too many requests. Please try again later.'
      };
    default:
      return {
        type: ERROR_TYPES.UNKNOWN,
        message: error.message || ERROR_MESSAGES[ERROR_TYPES.UNKNOWN]
      };
  }
};

// Log error to console
export const logError = (error, context = '') => {
  console.error(`[${context}] Error:`, error);
};

// Handle error with user-friendly message
export const handleError = (error, context = '') => {
  logError(error, context);
  
  // If it's a Firebase error, parse it
  if (error.code) {
    return parseFirebaseError(error);
  }
  
  // For other errors, try to determine type
  if (error.message) {
    if (error.message.includes('network') || error.message.includes('Network')) {
      return {
        type: ERROR_TYPES.NETWORK,
        message: ERROR_MESSAGES[ERROR_TYPES.NETWORK]
      };
    }
    
    if (error.message.includes('validation') || error.message.includes('Validation')) {
      return {
        type: ERROR_TYPES.VALIDATION,
        message: ERROR_MESSAGES[ERROR_TYPES.VALIDATION]
      };
    }
  }
  
  // Default to unknown error
  return {
    type: ERROR_TYPES.UNKNOWN,
    message: ERROR_MESSAGES[ERROR_TYPES.UNKNOWN]
  };
};

// Create custom error
export const createError = (type, message, originalError = null) => {
  const error = new Error(message);
  error.type = type;
  error.originalError = originalError;
  return error;
};

// Global error handler
export const globalErrorHandler = (error, context = '') => {
  const parsedError = handleError(error, context);
  
  // In a real application, you might want to:
  // 1. Send error to logging service
  // 2. Show user-friendly notification
  // 3. Track error analytics
  
  return parsedError;
};