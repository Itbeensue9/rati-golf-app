# stripeysociety.com coming-soon page

A single static page (`coming-soon/`) shown on stripeysociety.com until the app launches.
It has no build step: the folder is the website.

## Put it online (Cloudflare Pages, about 5 minutes)

1. In Cloudflare, open **Workers & Pages > Create > Pages > Upload assets**.
2. Name the project `stripeysociety`, then drag in the `coming-soon` folder and press **Deploy**.
3. Open the project's **Custom domains** tab, add `stripeysociety.com`, and confirm. Add
   `www.stripeysociety.com` the same way. Cloudflare sets up the domain settings for you.

## Turn on the waitlist

1. In Supabase, run `supabase/migrations/0002_waitlist.sql` in the SQL Editor.
2. Paste the Project URL and publishable key into `coming-soon/config.js`.
3. Upload the folder again (Pages project > **Create deployment**).

Until step 2, the email box is hidden and the page says it is opening soon.
Sign-ups appear in Supabase under **Table Editor > waitlist**.
