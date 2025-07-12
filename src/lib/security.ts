import DOMPurify from 'dompurify';
import { VaultEntry } from '../types';

// Input validation functions
export const validateVaultEntry = (entry: Partial<VaultEntry>): void => {
  // Title validation
  if (!entry.title || typeof entry.title !== 'string') {
    throw new Error('Title is required and must be a string');
  }
  if (entry.title.length < 3) {
    throw new Error('Title must be at least 3 characters long');
  }
  if (entry.title.length > 255) {
    throw new Error('Title must be less than 255 characters');
  }

  // Creator validation
  if (!entry.creator || typeof entry.creator !== 'string') {
    throw new Error('Creator is required and must be a string');
  }
  if (entry.creator.length < 2) {
    throw new Error('Creator name must be at least 2 characters long');
  }
  if (entry.creator.length > 100) {
    throw new Error('Creator name must be less than 100 characters');
  }

  // Content validation
  if (!entry.content || typeof entry.content !== 'string') {
    throw new Error('Content is required and must be a string');
  }
  if (entry.content.length < 10) {
    throw new Error('Content must be at least 10 characters long');
  }
  if (entry.content.length > 50000) {
    throw new Error('Content must be less than 50,000 characters');
  }

  // Category validation (optional)
  if (entry.category && typeof entry.category !== 'string') {
    throw new Error('Category must be a string');
  }
  if (entry.category && entry.category.length > 50) {
    throw new Error('Category must be less than 50 characters');
  }

  // Tags validation (optional)
  if (entry.tags) {
    if (!Array.isArray(entry.tags)) {
      throw new Error('Tags must be an array');
    }
    if (entry.tags.length > 20) {
      throw new Error('Maximum 20 tags allowed');
    }
    entry.tags.forEach((tag, index) => {
      if (typeof tag !== 'string') {
        throw new Error(`Tag at index ${index} must be a string`);
      }
      if (tag.length > 30) {
        throw new Error(`Tag "${tag}" must be less than 30 characters`);
      }
    });
  }
};

// Content sanitization functions
export const sanitizeContent = (content: string): string => {
  if (typeof window === 'undefined') {
    // Server-side: basic sanitization
    return content
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '');
  }

  // Client-side: use DOMPurify
  return DOMPurify.sanitize(content, {
    ALLOWED_TAGS: [
      'p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li', 'blockquote', 'pre', 'code'
    ],
    ALLOWED_ATTR: [],
    KEEP_CONTENT: true
  });
};

export const sanitizeTitle = (title: string): string => {
  if (typeof window === 'undefined') {
    // Server-side: remove any HTML tags
    return title.replace(/<[^>]*>/g, '').trim();
  }

  // Client-side: use DOMPurify with no HTML allowed
  return DOMPurify.sanitize(title, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
    KEEP_CONTENT: true
  }).trim();
};

export const sanitizeCreator = (creator: string): string => {
  if (typeof window === 'undefined') {
    // Server-side: remove any HTML tags
    return creator.replace(/<[^>]*>/g, '').trim();
  }

  // Client-side: use DOMPurify with no HTML allowed
  return DOMPurify.sanitize(creator, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
    KEEP_CONTENT: true
  }).trim();
};

export const sanitizeCategory = (category: string): string => {
  if (typeof window === 'undefined') {
    // Server-side: remove any HTML tags and convert to lowercase
    return category.replace(/<[^>]*>/g, '').toLowerCase().trim();
  }

  // Client-side: use DOMPurify with no HTML allowed
  return DOMPurify.sanitize(category, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
    KEEP_CONTENT: true
  }).toLowerCase().trim();
};

export const sanitizeTags = (tags: string[]): string[] => {
  return tags.map(tag => {
    if (typeof window === 'undefined') {
      // Server-side: remove any HTML tags and convert to lowercase
      return tag.replace(/<[^>]*>/g, '').toLowerCase().trim();
    }

    // Client-side: use DOMPurify with no HTML allowed
    return DOMPurify.sanitize(tag, {
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: [],
      KEEP_CONTENT: true
    }).toLowerCase().trim();
  }).filter(tag => tag.length > 0); // Remove empty tags
};

// Rate limiting utilities (basic implementation)
export class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  private windowMs: number;
  private maxRequests: number;

  constructor(windowMs: number = 15 * 60 * 1000, maxRequests: number = 100) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
  }

  isAllowed(identifier: string): boolean {
    const now = Date.now();
    const requests = this.requests.get(identifier) || [];
    
    // Remove old requests outside the window
    const validRequests = requests.filter(time => now - time < this.windowMs);
    
    if (validRequests.length >= this.maxRequests) {
      return false;
    }

    // Add current request
    validRequests.push(now);
    this.requests.set(identifier, validRequests);
    
    return true;
  }

  getRemainingRequests(identifier: string): number {
    const now = Date.now();
    const requests = this.requests.get(identifier) || [];
    const validRequests = requests.filter(time => now - time < this.windowMs);
    
    return Math.max(0, this.maxRequests - validRequests.length);
  }
}

// Search query sanitization
export const sanitizeSearchQuery = (query: string): string => {
  if (!query || typeof query !== 'string') {
    return '';
  }

  // Remove potentially dangerous characters for search
  return query
    .replace(/[<>"\\']/g, '') // Remove HTML and quote characters
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim()
    .substring(0, 100); // Limit length
};

// SQL injection pattern detection (additional layer)
export const detectSQLInjection = (input: string): boolean => {
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION)\b)/i,
    /(--|#|\/\*|\*\/)/,
    /(\b(OR|AND)\b.*=.*\b(OR|AND)\b)/i,
    /('|(\\)|(;))/,
    /(\b(SCRIPT|JAVASCRIPT|VBSCRIPT)\b)/i
  ];

  return sqlPatterns.some(pattern => pattern.test(input));
};

// Validate and sanitize complete vault entry
export const validateAndSanitizeVaultEntry = (entry: Partial<VaultEntry>): VaultEntry => {
  // First validate the raw input
  validateVaultEntry(entry);

  // Check for SQL injection patterns
  if (detectSQLInjection(entry.title || '')) {
    throw new Error('Invalid characters detected in title');
  }
  if (detectSQLInjection(entry.content || '')) {
    throw new Error('Invalid characters detected in content');
  }

  // Sanitize all fields
  const sanitized: VaultEntry = {
    id: entry.id || '', // Will be generated by database
    title: sanitizeTitle(entry.title || ''),
    creator: sanitizeCreator(entry.creator || ''),
    content: sanitizeContent(entry.content || ''),
    category: entry.category ? sanitizeCategory(entry.category) : undefined,
    tags: entry.tags ? sanitizeTags(entry.tags) : undefined,
    createdAt: entry.createdAt || new Date().toISOString(),
    updatedAt: entry.updatedAt || new Date().toISOString(),
    isPublic: entry.isPublic ?? true
  };

  return sanitized;
};
