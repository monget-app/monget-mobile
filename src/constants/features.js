/**
 * Centralized feature flags for MonGet.
 * Keep Cloud Sync / Google Login disabled in v1.0.0 until the backend API is ready.
 * Header notifications inbox is also hidden in v1.0.0 (local Daily Reminder stays active in Profile).
 */
export const CLOUD_SYNC_ENABLED = false;
export const NOTIFICATIONS_INBOX_ENABLED = false;
