export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
export const JOBS_BASE_PATH = "/api/v1/jobs";
export const PDF_BASE_PATH = "/api/v1/pdf";

// Client-side PDF processing limits
export const MAX_CLIENT_FILE_SIZE_MB = 20; // 20MB
export const MAX_CLIENT_FILE_SIZE = MAX_CLIENT_FILE_SIZE_MB * 1024 * 1024;
export const MAX_CLIENT_PAGE_COUNT = 100; // Limit rendering/editing in browser
