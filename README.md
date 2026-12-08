# Clicboost — U.S. site

Showcase site for Clicboost: custom websites for American small businesses.
One offer: **$144 for the first 10 U.S. clients, then $490.**

Static HTML/CSS/JS, no build step, no dependencies. Hosted on GitHub Pages (`CNAME` = getclicboost.com).

## Structure

```
index.html            Home page (hero, work, offer, process, promises, studio, FAQ, request form)
legal.html            Legal notice (French business identity, in English)
privacy.html          Privacy policy and cookies
404.html              Not-found page
assets/css/site.css   Shared styles: tokens, type, buttons, header, footer, legal pages, cookie banner
assets/css/home.css   Home page sections only (index.html loads it after site.css)
assets/js/site.js     Behaviour: founding-spot counter, menu, reveal, filmstrip, demos on the hero
                      phones and the studio screens, request form
assets/js/consent.js  Cookie banner (Google Analytics 4, Consent Mode v2)
assets/images/work/   Preview images of the demos (generated from the demos themselves)
demos/<slug>/         Eight demo websites of fictional U.S. businesses (noindex)
```

Legacy, private and unlinked (French, euro prices): `paiement.html`, `payer-*.html`,
`mentions-legales.html`, with `assets/css/styles.css` and `assets/js/main.js`.

## Things to keep true

- **Founding spots.** `OFFER.spotsTaken` at the top of `assets/js/site.js` is the only number to
  change when a founding client signs. At 10 the page switches by itself to "all founding spots
  are taken, sites are now $490" (top bar, hero price, ticket, price card), but the rest of the
  copy still says $144 and must be rewritten by hand: title and meta description, "Why $144?",
  the FAQ, the JSON-LD offer and `assets/images/og-us.png`.
- **No invented proof.** No fake reviews, client logos or results, and no stock people shown as
  "the team": the studio is presented through its own work (the demos on the hero phones and on
  the studio screens). The demos are labelled as fictional businesses on every page (ribbon +
  legal notice) and under the hero phones.
- **Preview images.** The three files per demo in `assets/images/work/` (`<slug>-hero.webp`,
  `<slug>.webp`, `<slug>-phone.webp`) are screenshots of the demos. Regenerate them whenever a
  demo changes, or the home page shows an old version of it.
- **Request form.** Sent through `formsubmit.co` to `contact@clicboost.fr`; on failure or after
  15 seconds without an answer the page shows the email address instead. With JavaScript off the
  browser posts the form straight to FormSubmit. No payment is taken on the site.
- **Analytics.** Google Analytics is downloaded by `assets/js/consent.js` only after the visitor
  accepts; declining later deletes the `_ga` cookies. Do not put the Google script tag back in
  the `<head>` of the English pages.

## Local preview

```bash
python -m http.server 8123
```

Then open http://localhost:8123
