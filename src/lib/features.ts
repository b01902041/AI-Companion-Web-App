// Public demo defaults to guest-only. Set to "true" to restore account entry points.
// This controls the UI, not Supabase authorization or existing account data.
export const accountAccessEnabled =
  process.env.NEXT_PUBLIC_ACCOUNT_ACCESS_ENABLED === "true";

export const guestAIEnabled = process.env.NEXT_PUBLIC_GUEST_AI_ENABLED === "true";
