/**
 * Centralized API Configuration
 * 
 * This file contains all API base URLs used throughout the application.
 * Modify the values here to change API endpoints for all API calls.
 * 
 * Environment variables are used as the source of truth, but you can
 * override them here if needed for development or testing.
 */

/**
 * Main API Base URL
 * Used for most API calls via the axios instance
 */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.example.com';

/**
 * Auth API Base URL
 * Used for authentication and user-related endpoints
 * Falls back to main API base URL if not specified
 */
export const AUTH_API_BASE_URL = import.meta.env.VITE_AUTH_API_BASE_URL || API_BASE_URL;

/**
 * Agent API Base URL
 * Used for agent-specific endpoints
 * Falls back to main API base URL if not specified
 */
export const AGENT_API_BASE_URL = import.meta.env.VITE_AGENT_API_BASE_URL || API_BASE_URL;

/**
 * Property API Base URL
 * Used for property-related endpoints
 * Falls back to main API base URL if not specified
 */
export const PROPERTY_API_BASE_URL = import.meta.env.VITE_PROPERTY_API_BASE_URL || API_BASE_URL;

/**
 * Products API Base URL
 * Used for product catalog and product-related endpoints
 * Falls back to main API base URL if not specified
 */
export const PRODUCTS_API_BASE_URL = import.meta.env.VITE_PRODUCTS_API_BASE_URL || API_BASE_URL;

/**
 * Geocode API Key
 * Used for address geocoding services
 */
export const GEOCODE_API_KEY = import.meta.env.VITE_GEOCODE_API_KEY || '';

/**
 * Gemini API Key
 * Used for AI chatbot and property query extraction
 */
export const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

/**
 * API Configuration Object
 * Use this object to access all API configurations in a structured way
 */
export const API_CONFIG = {
  baseUrl: AUTH_API_BASE_URL,
  auth: {
    baseUrl: AUTH_API_BASE_URL,
  },
  agent: {
    baseUrl: AGENT_API_BASE_URL,
  },
  property: {
    baseUrl: PROPERTY_API_BASE_URL,
  },
  products: {
    baseUrl: PRODUCTS_API_BASE_URL,
  },
  external: {
    geocode: {
      apiKey: GEOCODE_API_KEY,
      baseUrl: 'https://api.geocode.earth/v1',
    },
    gemini: {
      apiKey: GEMINI_API_KEY,
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    },
  },
  encryption: {
    enabled: import.meta.env.VITE_API_ENCRYPTION_ENABLED !== 'false',
  },
  bypassBearer: import.meta.env.VITE_BYPASS_BEARER || undefined,
} as const;

/**
 * Helper function to get the full API URL for a given endpoint
 * @param endpoint - The API endpoint path (e.g., '/buyer/properties/')
 * @param apiType - The type of API to use ('main' | 'auth' | 'agent' | 'property' | 'products')
 * @returns The full URL
 */
export function getApiUrl(
  endpoint: string,
  apiType: 'main' | 'auth' | 'agent' | 'property' | 'products' = 'main'
): string {
  const baseUrl = {
    main: AUTH_API_BASE_URL,
    auth: AUTH_API_BASE_URL,
    agent: AGENT_API_BASE_URL,
    property: PROPERTY_API_BASE_URL,
    products: PRODUCTS_API_BASE_URL,
  }[apiType];

  // Ensure endpoint starts with /
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  
  // Remove trailing slash from baseUrl if present
  const normalizedBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  
  // Add /api/v1 prefix for auth API type (and main which now uses auth)
  if (apiType === 'main' || apiType === 'auth') {
    return `${normalizedBaseUrl}/api/v1${normalizedEndpoint}`;
  }
  
  return `${normalizedBaseUrl}${normalizedEndpoint}`;
}

/**
 * Export default configuration object for convenience
 */
export default API_CONFIG;

