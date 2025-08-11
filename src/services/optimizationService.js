// Simple in-memory cache
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Cache management functions
export const setCache = (key, value, ttl = CACHE_TTL) => {
  const expiry = Date.now() + ttl;
  cache.set(key, { value, expiry });
};

export const getCache = (key) => {
  const item = cache.get(key);
  
  if (!item) {
    return null;
  }
  
  // Check if item has expired
  if (Date.now() > item.expiry) {
    cache.delete(key);
    return null;
  }
  
  return item.value;
};

export const clearCache = () => {
  cache.clear();
};

export const clearExpiredCache = () => {
  const now = Date.now();
  for (const [key, item] of cache.entries()) {
    if (now > item.expiry) {
      cache.delete(key);
    }
  }
};

// Image optimization functions
export const optimizeImageForDisplay = (imageUrl, maxWidth = 800, maxHeight = 600) => {
  // In a real implementation, this would use a service like Cloudinary or Imgix
  // For now, we'll just return the original URL with query parameters
  return `${imageUrl}?w=${maxWidth}&h=${maxHeight}&fit=crop`;
};

// Debounce function for performance optimization
export const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(null, args), delay);
  };
};

// Throttle function for performance optimization
export const throttle = (func, limit) => {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      func.apply(null, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Lazy loading helper
export const lazyLoadImage = (imageElement, src, placeholderSrc = null) => {
  if (placeholderSrc) {
    imageElement.src = placeholderSrc;
  }

  const img = new Image();
  img.onload = () => {
    imageElement.src = src;
    imageElement.classList.remove('loading');
  };
  img.onerror = () => {
    imageElement.classList.add('error');
  };
  img.src = src;
};

// Memory usage monitoring
export const getMemoryUsage = () => {
  if (performance.memory) {
    return {
      used: performance.memory.usedJSHeapSize,
      total: performance.memory.totalJSHeapSize,
      limit: performance.memory.jsHeapSizeLimit
    };
  }
  return null;
};

// Performance monitoring
export const measurePerformance = (name, func) => {
  const start = performance.now();
  const result = func();
  const end = performance.now();
  
  console.log(`${name} took ${end - start} milliseconds`);
  return result;
};