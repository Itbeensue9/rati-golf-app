# Setting up Supabase (accounts and saved data)

Do this once. It takes about 10 minutes.

1. **Create the project.** At supabase.com, make a project called `stripey-society` in a US region.
2. **Create the tables.** Open **SQL Editor > New query**, paste everything in
   `migrations/0001_members_and_progress.sql`, and press **Run**. Then do the same, one file at a time
   and in number order, for every other file in `migrations/` (`0002_…`, `0003_…` and so on, up to the highest number).
   When a new file is added later, run just that one.
3. **Set up sending email (needed before members can sign in).** Supabase's built-in email only
   reaches your own team's addresses and can't be customised. Connect an email service such as
   Resend under **Authentication > Emails > SMTP Settings** (it needs a few DNS records on
   stripeysociety.com, added in Cloudflare).
4. **Send a 6-digit code instead of a link.** Once SMTP is set up, Open **Authentication > Emails > Magic Link** and
   replace the message with:
   `Your Stripey Society sign-in code is {{ .Token }}`
   (A code works the same in the phone app and on the website, with no extra link setup.)
5. **Connect the app.** Copy `.env.example` to `.env` and paste in the **Project URL** and the
   **publishable key** from **Project Settings > API**. Both are safe to ship inside the app.
   Never put the `service_role` / secret key in the app.
6. **Make yourself the coach.** After you sign in once, open **Table Editor > profiles**, find your
   row, and set `is_coach` to `true`.

Without step 5 the app keeps running in preview mode on sample data.

Apple and Google sign-in come later: they need the Apple Developer account and a Google Cloud
project, and Apple requires "Sign in with Apple" whenever Google sign-in is offered.

## Sign in with Apple and Google

The app's sign-in screen has "Continue with Apple" and "Continue with Google".

- **Google:** Google Cloud console → OAuth client (Web application) with the authorized redirect URI
  `https://prchpfhrqawuinxtfdzs.supabase.co/auth/v1/callback`. Paste its Client ID and secret into
  Supabase → Authentication → Sign In / Providers → Google.
- **Apple** (needs the Apple Developer account): create a Services ID and a Sign in with Apple key, then fill in
  Supabase → Authentication → Sign In / Providers → Apple. Add the app's bundle ID `com.stripeysociety.app`
  to the Client IDs so the iPhone app's native Apple sheet works.
- Supabase → Authentication → URL Configuration: Site URL `https://stripeysociety.com`, and redirect URLs
  `https://stripeysociety.com/**` and `stripeysociety://**`.
