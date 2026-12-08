# Hafiza Online Academy — Analytics setup

Tracking code is already added to all 40 pages. It stays OFF until you paste
your ID in the one place below. Nothing else needs editing.

## 1. Google Analytics 4 (traffic, most-viewed pages, clicks)

1. Go to https://analytics.google.com and sign in with the Google account
   that should own the academy data.
2. Create an account (name: `Hafiza Online Academy`), then a property
   (name: `Hafiza Online Academy`, time zone: Pakistan, currency: USD).
3. Add a **Web** data stream:
   - Website URL: `https://hafizwaqas.me/hafiza-online-academy/`
   - Stream name: `Hafiza Online Academy`
   - Leave **Enhanced measurement** ON (scrolls, outbound clicks, file
     downloads are then tracked automatically).
4. Copy the **Measurement ID** — it looks like `G-XXXXXXXXXX`
   (Admin → Data streams → your stream).
5. Paste it in **`assets/js/analytics.js`**, on the line:

   ```js
   var GA_MEASUREMENT_ID = ""; /* <-- PASTE G-XXXXXXXXXX HERE */
   ```

   Change `""` to `"G-XXXXXXXXXX"` (your real ID, keep the quotes), commit
   and push. That one edit switches tracking on for every page.
   Or simply send the ID in chat and it will be placed and pushed for you.
6. Check it works: open the site, then in Analytics open **Reports →
   Realtime** — you should see yourself as an active user within a minute.
   Full reports fill in over 24–48 hours.

### Where to see what

- **Most-viewed pages:** Reports → Engagement → Pages and screens
  (sort by Views).
- **Where visitors come from:** Reports → Acquisition → Traffic acquisition
  (Google search, social, direct, referrals).
- **Countries / devices:** Reports → Demographics → Demographic details;
  Reports → Tech → Tech details.
- **Clicks:** Reports → Engagement → Events. Custom events already wired:
  `trial_click`, `fees_click`, `course_click`, `contact_click`,
  `email_click`, `trial_form_submit`, `contact_form_submit`,
  `language_toggle`, `outbound_click`. Each carries the link text and the
  page it was clicked on, so you can see which buttons get the most clicks
  and from which pages.
- After `trial_form_submit` / `email_click` first appear, mark them as
  **key events** (Admin → Events → toggle "Mark as key event") so trial
  bookings count as conversions in every report.

## 2. Google Search Console (Google search clicks and keywords)

1. Go to https://search.google.com/search-console
2. Add property → **URL prefix** →
   `https://hafizwaqas.me/hafiza-online-academy/`
3. Choose the **HTML tag** verification method and copy the token (the
   `content="..."` value).
4. Paste it in **`index.html`** at the top, replacing `PASTE_TOKEN_HERE`,
   and remove the comment marks (`<!--` and `-->`) around that line.
   Or send the token in chat and it will be placed and pushed for you.
5. Push, wait for GitHub Pages to deploy, then click **Verify**.
6. In Search Console open **Sitemaps** and submit `sitemap.xml`.

Reports: **Performance** shows search queries, impressions, clicks, CTR and
average position, plus your top pages in Google search. Data takes a few
days to appear.

Then link the two: in Analytics, Admin → Product links → Search Console
links → link the property. Search queries then also show inside Analytics.

## 3. Bing Webmaster Tools (Bing search traffic, free)

Go to https://www.bing.com/webmasters and choose **Import from Google
Search Console**. No code or ID needed — Bing reuses the verified Search
Console property and its sitemap.

## Notes

- Microsoft Clarity / heatmap recorders were deliberately NOT added:
  Microsoft says Clarity should not be used on sites targeting users under
  18, and this academy teaches kids. GA4 click events above cover "where
  do people click most" without session recording.
- No form values (names, emails, messages) are ever sent to Analytics —
  only that a trial/contact form was submitted.
- Before switching the ID on, consider adding a short privacy page and,
  for UK/EU visitors, a cookie-consent notice, since GA4 uses cookies.
