import 'dotenv/config';

/**
 * Central place for environment configuration.
 * The defaults are the PUBLIC demo values published by the practice sites
 * (saucedemo.com and restful-booker.herokuapp.com), so the suite runs after a clone.
 * Empty values (for example an unset CI secret) fall back to the defaults.
 * In a real project these come from a local .env file and from CI secrets, never from code.
 */
export const env = {
  uiBaseUrl: process.env.UI_BASE_URL || 'https://www.saucedemo.com',
  apiBaseUrl: process.env.API_BASE_URL || 'https://restful-booker.herokuapp.com',
  saucePassword: process.env.SAUCE_PASSWORD || 'secret_sauce',
  bookerUsername: process.env.BOOKER_USERNAME || 'admin',
  bookerPassword: process.env.BOOKER_PASSWORD || 'password123',
} as const;
