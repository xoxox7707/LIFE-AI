# LIFE AI — Supabase setup

## Required public app variables

Set these values in every build environment used by the app:

- `EXPO_PUBLIC_SUPABASE_URL`: the Supabase Project URL.
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the project's publishable key.

The client also accepts `EXPO_PUBLIC_SUPABASE_ANON_KEY` and the legacy `EXPO_PUBLIC_SUPABASE_KEY` names. Only use a Supabase publishable/anon key in the app. Never put a service-role or secret key in an Expo `EXPO_PUBLIC_*` variable.

For the LIFE-AI Supabase project, the Project URL is:
`https://gilcezshivsvqcylbqoa.supabase.co`

## Enable anonymous sign-in

The current app creates a Supabase anonymous user so conversations can be saved without forcing a sign-up screen.

1. Open Supabase Dashboard → Authentication → Sign In / Providers.
2. Enable the **Anonymous sign-ins** provider/option.
3. Save the change.

If anonymous sign-ins are disabled, the app continues to keep conversations on the device, but cloud synchronization cannot start.

## Vercel and EAS

- For the Vercel Supabase integration, use the custom environment-variable prefix `EXPO_PUBLIC_SUPABASE` if the integration adds suffixes such as `_URL` and `_ANON_KEY`.
- EAS Build does not automatically inherit Vercel project variables. Add the same two `EXPO_PUBLIC_*` variables to the EAS environments used for development, preview, and production builds.
- Keep `.env` local and untracked. Use `.env.example` as the template.

## Data protection

The `life_ai_conversations` and `life_ai_messages` tables have Row Level Security enabled. Policies restrict reads and writes to the authenticated Supabase user who owns each row.

The initial implementation uses anonymous Supabase identities. A user can restore the same cloud history on the same installation while its local Supabase session remains available. Cross-device/account recovery requires adding a permanent sign-in method (email or a social provider).

## Database migrations

The SQL migrations in `supabase/migrations` match the migrations already applied to the connected Supabase project. Apply future schema changes through versioned migrations and keep the repository and remote migration history in sync.
