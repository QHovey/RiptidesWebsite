# Riptides Supporters Group Website Plan

*Drafted December 2026. Vendor terms change, so recheck the linked pages before going live.*

## Goals

- **Static site on GitHub Pages** at www.riptidesclub.org. No server to run or patch.
- **$0 per month.** The group only pays fees per transaction (card processing, print costs, shipping).
- **Easy for non-technical board members to update.** Where possible, content lives in Google Workspace (Calendar, Drive, Sheets, Forms), which the group expects to get free through Google for Nonprofits.

## Pages

| Page | What it shows | Data source | Monthly cost |
|---|---|---|---|
| Home | Hero, next match/event, latest announcement | Calendar + announcements | $0 |
| Mission / Purpose | Who we are, values, SDISU membership | Static HTML | $0 |
| Calendar | Watch parties, tailgates, matches, meetings | Google Calendar | $0 |
| Merchandise | Scarves (Stripe) + print-on-demand (Printify) | Stripe Payment Links, Printify Pop-Up Store | $0 + per-sale fees |
| Announcements | News posts | Markdown in repo or Google Sheet | $0 |
| Photo Gallery | Match day and event photos | Repo images or public Drive folder | $0 |
| Affiliated Orgs | SDISU, San Diego FC, other supporters groups, partner bars | Static HTML | $0 |
| Contact Us | Contact form | Google Form or Formspree | $0 |
| Member Profiles / Login | Member directory, profiles | Firebase Auth + Firestore (free Spark plan) | $0 |

---

## 1. Merchandise

We sell two kinds of product, and each has its own checkout.

| | Scarves (bulk inventory) | Print-on-demand (shirts, hats, stickers, etc.) |
|---|---|---|
| Checkout | **Stripe Payment Links** | **Printify Pop-Up Store** |
| Who holds stock | We do | Nobody: printed per order |
| Who ships | We do (or local pickup) | Printify's print provider |
| Who handles customer support | We do | Printify |
| Money arrives | Stripe payout to our bank, ~2 business days | Printify payout on the 15th of the next month |

On the site, the Merchandise page shows both kinds side by side. Each scarf has a **Buy** button that opens its Stripe Payment Link. Each print-on-demand item (or a single "Shop apparel" button) links to the Printify Pop-Up Store.

### 1a. Scarves on Stripe

#### Customer checkout flow

1. The customer clicks **Buy** on a scarf on riptidesclub.org/merch.
2. They land on a Stripe-hosted checkout page (Payment Link). The page shows the scarf photo, price and a quantity picker. We can cap it, for example at 4 per order.
3. They pick delivery:
   - **Ship to me**, flat rate, e.g. $6 USPS. Stripe collects the shipping address.
   - **Pick up at a watch party or match**, $0. We add this as a second shipping rate named for the pickup spot.
4. They pay with card, Apple Pay, Google Pay or Link.
5. Stripe shows a confirmation page, or redirects to a "Thanks!" page on our site, and emails a receipt.

#### Our fulfillment flow

1. Stripe emails the merch team for each successful payment (Dashboard → Settings → Notifications). The Stripe mobile app also notifies.
2. The order record in the Stripe Dashboard (Payments) shows the customer's name, email, address, quantity and chosen shipping rate.
3. **Shipping orders:** pack the scarf and buy a label. Pirate Ship (free to use, discounted USPS rates) is a good fit. A scarf in a poly mailer usually ships USPS Ground Advantage.
4. **Pickup orders:** add the name to the pickup list for the next event.
5. Record the order in the **Merch Orders Google Sheet** with these columns: date, Stripe payment ID, name, item, qty, ship/pickup, tracking #, status.
6. Email the customer their tracking number. Stripe doesn't send shipping notices for Payment Links, so we send them ourselves, or set up a Gmail template for it.
7. **Refunds:** issue from the Stripe Dashboard → Payments → Refund. Stripe keeps its processing fee on refunds.

#### Does Stripe track inventory?

**No.** Stripe doesn't have a stock count that goes down as items sell. Here's what it does have, and how we can fill the gap:

| Option | How it works | Pros | Cons |
|---|---|---|---|
| **A. Manual count (start here)** | Keep a stock column in the Merch Orders Sheet. Each order lowers it. When a color/style hits 0, deactivate its Payment Link in the Dashboard (one click). | Free, no code, fine for our volume | Someone has to watch it; brief oversell risk |
| **B. "Limit the number of payments"** | A Payment Link setting. Once the link has been paid N times, it deactivates itself and shows a "sold out" message we write. | Built in, free, automatic | Counts **payments, not units**: someone buying 3 scarves counts as 1. Only safe if we fix quantity at 1 per order (or set the limit to stock ÷ max qty) |
| **C. Automated count (later, if needed)** | Stripe sends a `checkout.session.completed` webhook to a **Google Apps Script** web app (free with Workspace). The script lowers the stock count in the Sheet, and when it hits 0 it calls the Stripe API to deactivate the link. Zapier/Make can do the same, but their free tiers are tight. | Accurate per-unit count, fully automatic, $0 | Some setup. Apps Script can't read Stripe's signature header, so the script should re-fetch the event from Stripe by ID to confirm it's real. |

**Recommendation:** start with **A**, and add **B** as a safety net (set the payment limit a little under current stock, and cap quantity per order). Build **C** only if scarf sales get busy enough that manual tracking becomes a chore.

The site can also show "Sold out" itself: a small `merch.json` file in the repo (or a cell in the Sheet) marks each scarf in stock or not, and the page hides the Buy button when it's out.

#### Stripe settings checklist

- **Products:** one product per scarf design, with a photo and description.
- **Payment Link per product:** quantity adjustable (min 1, max 4), shipping address collection (US only to start), shipping rates (flat-rate ship + $0 pickup), and the after-payment page set to our thank-you page.
- **Statement descriptor:** "RIPTIDES SG" so it's recognizable on bank statements.
- **Shipping rates:** set in Dashboard → Product catalog → Shipping rates. Start with one flat rate. Optionally add "free shipping over $X".
- **Promo codes:** optional, e.g. a member discount code. Enable "Allow promotion codes" on the link.
- **Custom domain for checkout:** skip. It costs $10/month; the default checkout.stripe.com page is fine.

#### Sales tax

Physical goods sold in California are generally subject to sales tax, even for nonprofits. **Confirm with the CDTFA (California Department of Tax and Fee Administration) whether the group needs a seller's permit** and which exemptions might apply. Then pick one of these:

- **Stripe Tax** (`automatic_tax` on Payment Links): 0.5% of each sale, only charged in states where we register. It calculates the rate from the buyer's address.
- **Price tax-included** and set aside the tax from the Sheet totals to remit ourselves. This is $0 extra but needs care with bookkeeping.

For Printify, Printify charges *us* sales tax on production costs unless we upload a resale certificate. Add one once we have a seller's permit.

#### Fees and the "nonprofit rate"

- **Standard rate:** 2.9% + 30¢ per US card payment (+1.5% for international cards). Payment Links cost nothing extra. On a $30 scarf, that's about $1.17.
- **Stripe's nonprofit discount will probably not apply to us.** To qualify, a group needs registered nonprofit status *and* at least 80% of its Stripe volume must come from tax-deductible donations. Merch sales, membership dues and ticket sales don't count as donations. A merch-only Stripe account won't meet the bar. Revisit this only if the group later runs most of its volume through Stripe as 501(c)(3) donations (e.g. a charity drive). Even then, the program is invite/application only, and Stripe decides at its discretion.

### 1b. Print-on-demand on Printify

**Recommended storefront: Printify Pop-Up Store.** It's free, Printify hosts it, and it fits a static site. Printify's alternatives are Shopify (monthly fee) and Etsy (listing and transaction fees), and both break the $0/month goal.

#### Customer checkout flow

1. The customer clicks a shirt (or "Shop apparel") on our Merch page.
2. They land on our Pop-Up Store, e.g. riptides.printify.me (a custom subdomain like shop.riptidesclub.org can be connected).
3. They pick size/color and check out. Printify processes the payment (card, Apple Pay, Google Pay; USD only).
4. Printify emails them confirmation and tracking.

#### Our fulfillment flow

**Nothing to ship.** Printify sends the order to the print provider, which prints and ships it straight to the customer. Printify's support team answers customer questions and handles misprints/damage (reprint or refund within 30 days). Returns/exchanges for wrong size aren't supported, so say so on the Merch page.

#### Our side

- **Pricing:** we set the retail price. Our profit = retail price − production cost − shipping (− sales tax on production if we don't have a resale certificate).
- **Payouts:** bank transfer on the 15th of each month for the previous month's sales. No minimum. First payout has a 7-day hold.
- **Taxes:** we're the merchant of record, so sales income is ours to report.
- **Design:** add products in Printify, upload the logo/art, order one sample of each before launch to check print quality and sizing.

---

## 2. Calendar

Set up one **public Google Calendar** (e.g. "Riptides Events") in the group's Workspace account. Board members add events from their phone. The site reads from it.

| Route | How | Pros | Cons |
|---|---|---|---|
| **A. Embed iframe** | Calendar settings → "Integrate calendar" → copy the `<iframe>` code into calendar.html | Five-minute setup, no code, no API key | Looks like Google, not like our site. Limited colors; clunky on phones |
| **B. Calendar API + API key (recommended)** | Create a Google Cloud project, enable the Calendar API, create an **API key restricted to the Calendar API and to `riptidesclub.org/*` referrers**. The page calls `events.list` on the public calendar and renders it ourselves, or uses the free **FullCalendar** library, which has a Google Calendar plugin built in. | Matches our design. We can show an "Upcoming events" list on the home page and a month view on the calendar page. Free within the API's daily quota | The API key is visible in page source (fine for a public calendar when it's restricted as above) |
| **C. Nightly build to JSON** | A free GitHub Action runs each night, downloads the calendar's public iCal feed, and commits an `events.json` file the site reads. | No API key in the page; site works even if Google is slow | Changes show up within a day, not instantly; a bit more setup |

**Recommendation:** route **B**, with an "Add to my calendar" link (Google + iCal subscribe URL) so members can follow events on their own phones. Make the calendar public in its settings ("Make available to public", not just free/busy).

---

## 3. Photo Gallery

**Google Photos can't be our backend anymore.** Since March 31, 2025, the Google Photos Library API only lets an app read photos *that app uploaded itself*. It can no longer list a user's existing albums or shared albums. The new Picker API needs each visitor to sign in and pick photos, which doesn't fit a public gallery.

| Route | How | Pros | Cons |
|---|---|---|---|
| **A. Images in the repo (recommended to start)** | Resize photos (~1600 px wide, WebP/JPEG, ~200–400 KB each) into `photos/<event>/`, plus a small `gallery.json` listing them. The page builds the gallery from that list. | Fastest-loading, fully under our control, $0 | Someone has to add photos via GitHub. GitHub Pages sites should stay under 1 GB, so curate (a few hundred photos is fine) |
| **B. Public Google Drive folder + Drive API** | Shared Drive folder "Website Photos" with one subfolder per event, shared as "Anyone with the link can view". The page calls the Drive API `files.list` with a restricted API key (same Cloud project as the calendar) and shows thumbnails. | Board members upload by drag-and-drop from their phone; no GitHub needed | Google isn't built to serve images to websites: thumbnails can be slow or rate-limited on busy days. Everything in the folder becomes public, so mistakes go live instantly |
| **C. Link out to a shared Google Photos album** | Create a shared album per event and put "View the album" buttons on the gallery page, maybe with a cover photo from the repo. | Zero code, members can add their own photos to the album | Photos don't appear on our site itself |

**Recommendation:** **A** for a curated "best of" gallery on the site, plus **C** buttons linking to the full shared albums for each match/event. Move to **B** if updating the repo becomes a bottleneck.

---

## 4. Announcements

| Route | How | Pros | Cons |
|---|---|---|---|
| **A. Markdown files in the repo** | One `.md` file per post in `announcements/`. Either turn on GitHub Pages' built-in Jekyll (remove the `.nojekyll` file) so posts become pages, or keep `.nojekyll` and render with a small JS Markdown library plus an index file. | Versioned, free, posts get their own URLs | Posting means editing on GitHub (the web editor is fine) |
| **B. Google Sheet** | A Sheet with columns *date, title, body, link, image*, published to the web as CSV. The page fetches and renders it. | Anyone on the board can post from their phone | No per-post URLs; one wrong edit shows immediately |

**Recommendation:** **B** if several board members will post; **A** if one or two people will. Either way, the home page shows the latest 3.

---

## 5. Contact Us

| Route | Pros | Cons |
|---|---|---|
| **Google Form (recommended)** | Unlimited free responses, answers go into a Sheet, email notifications, spam handled by Google. Can be embedded or styled as our own form posting to Google | Embedded form looks like Google unless restyled |
| **Formspree** | Our own styled HTML form, simple setup | Free tier is 50 submissions/month and 2 notification emails |

Add a "Topic" dropdown (General, Merch order, Membership, Media/press, Partnerships) so the right person picks it up.

---

## 6. Member Profiles and Logins (build last)

- **Firebase Authentication** (Google sign-in and email links) and **Firestore** on the free Spark plan. Both work from a static site with no server. Avoid SMS/phone sign-in, which costs money.
- Firestore security rules: members can edit only their own profile; profiles are visible only to signed-in members; board members get an `admin` flag.
- Profile fields to start: display name, photo, section/row (optional), favorite player, year joined, Instagram handle, opt-in to show in the directory.
- **Privacy:** keep it opt-in, collect nothing we don't need, and add a short privacy note.
- Possible later extras: member-only discount codes for merch, RSVP to events, dues status.

Consider whether a simpler step meets the need first, e.g. a members-only Google Group plus a sign-up Google Form. Logins are the biggest build and the only part with ongoing security responsibility.

---

## Suggested build order

1. **Foundation:** site layout, nav, Mission/Purpose, Affiliated Orgs and Contact (Google Form). Replace the Coming Soon page with the full site from the `site-draft` branch.
2. **Calendar:** create the public Google Calendar and Cloud API key; upcoming events on the home page and month view on the calendar page.
3. **Announcements:** pick Sheet or Markdown; latest posts on the home page.
4. **Merch, scarves:** Stripe account, products, Payment Links, shipping rates, Merch Orders Sheet; sales tax decision. Test with Stripe test mode, then one real order.
5. **Merch, print-on-demand:** Printify Pop-Up Store, designs, sample orders, then link it from the Merch page.
6. **Photo Gallery:** repo gallery with `gallery.json` and links to shared albums.
7. **Member logins:** Firebase Auth + Firestore profiles, only once the rest is stable.

## Accounts to set up

- Google for Nonprofits → Google Workspace (calendar, Drive, Forms, Sheets, a shared merch@ inbox)
- Google Cloud project (one restricted API key for Calendar, and Drive if used)
- Stripe account (in the group's legal name, with the group's EIN and bank account)
- Printify account (Pop-Up Store)
- Pirate Ship account (shipping labels)
- Firebase project (later)

## Open questions for the board

- Is the group a registered 501(c)(3), a different nonprofit type, or unincorporated? This affects Stripe account setup, taxes and Google for Nonprofits eligibility.
- Does the group need a California seller's permit for merch?
- Scarf price, shipping price, and which pickup spots/events we'll offer.
- Who owns which job: merch fulfillment, calendar updates, announcements, photos.

## Sources

- Stripe Payment Links, limiting payments, quantity, shipping, tax: https://docs.stripe.com/payment-links/customize
- Stripe pricing: https://stripe.com/pricing
- Stripe Tax pricing: https://stripe.com/tax/pricing
- Stripe nonprofit pricing program: https://support.stripe.com/questions/nonprofit-pricing-program
- Google Photos API changes (March 31, 2025): https://developers.google.com/photos/support/updates
- Google Calendar `events.list`: https://developers.google.com/workspace/calendar/api/v3/reference/events/list
- FullCalendar Google Calendar plugin: https://fullcalendar.io/docs/google-calendar
- Printify Pop-Up Store: https://help.printify.com/hc/en-us/articles/12051129478417
- Printify Pop-Up payouts: https://help.printify.com/hc/en-us/articles/12051908094993
- Printify Pop-Up customer support: https://help.printify.com/hc/en-us/articles/12051763606545
- Formspree plan limits: https://help.formspree.io/articles/account-management/account-limits
