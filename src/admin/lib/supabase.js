import { createClient } from '@supabase/supabase-js'
import { SUPABASE_KEY, SUPABASE_URL, isSupabaseConfigured } from '../../lib/config'

export const supabase = isSupabaseConfigured ? createClient(SUPABASE_URL, SUPABASE_KEY) : null

// Unwraps a Supabase response, turning errors into readable messages.
// `expectRows` catches writes silently blocked by Row Level Security,
// which Postgres reports as "0 rows affected" rather than an error.
export async function run(query, { expectRows = false } = {}) {
  const { data, error } = await query
  if (error) throw new Error(friendlyError(error))
  if (expectRows && (!data || (Array.isArray(data) && data.length === 0))) {
    throw new Error("Couldn't save — your account doesn't have permission, or the item no longer exists.")
  }
  return data
}

function friendlyError(error) {
  const msg = error.message || String(error)
  if (/JWT|session|not authenticated/i.test(msg)) return 'Your session expired. Please sign in again.'
  if (/row-level security|permission denied/i.test(msg)) return "Your account doesn't have permission to do that."
  if (/Failed to fetch|NetworkError/i.test(msg)) return 'Network error — check your internet connection and try again.'
  return msg
}
