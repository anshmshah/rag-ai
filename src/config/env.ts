export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!API_BASE_URL) {
  console.error('CRITICAL ERROR: NEXT_PUBLIC_API_BASE_URL environment variable is missing.');
  throw new Error('NEXT_PUBLIC_API_BASE_URL environment variable is missing.');
}
