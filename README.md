# Rulf & Daughters landing page

The landing page for rulfanddaughters.com, a reservation page in Hebrew for Israel, and a short privacy page. Plain HTML and CSS: no framework and no build step. There are two pieces of JavaScript: the MailerLite snippet that loads the waitlist form on the English page, and one small file that runs the form on the Hebrew page (plus the Umami counter on the Hebrew page, once it is switched on).

| File | What it is |
| --- | --- |
| `index.html` | The entire English landing page |
| `il/index.html` | The Hebrew reservation page for Israel, at rulfanddaughters.com/il/ |
| `il/reserve.js` | The script for the form on the Hebrew page |
| `privacy.html` | The short privacy page, in English with a Hebrew section. Linked from both pages |
| `styles.css` | All styling, for all three pages |
| `photos/` | The photo files |
| `CNAME` | The custom domain for GitHub Pages (`rulfanddaughters.com`) |
| `.nojekyll` | Tells GitHub Pages to publish the files exactly as they are |
| `.gitignore` | Keeps system clutter files (such as `.DS_Store`) out of the site |

To preview locally, open `index.html` in a browser. For the Hebrew page, open `il/index.html`.

## Updating the copy

Edit `index.html`. Every copy section is marked with an HTML comment, for example `<!-- SECTION 3 — STORY -->`, so search for the section name and edit the text under it.

The copy is final marketing text, so change wording only deliberately.

The page title and description appear three times each at the top of `index.html` (the page itself, the `og:` tags and the `twitter:` tags). If you ever change them, change all three.

Some facts also appear in more than one section. If the recipe changes, search `index.html` for the old figure and change every place it appears: the percentages (lanolin, shea, oats, jojoba) and pH 5. The web address `rulfanddaughters.com` is in four tags at the top of `index.html`, in four tags at the top of `il/index.html`, in one tag at the top of `privacy.html` (the `canonical` link), in the contact email wherever it appears (the footer of `index.html`, four places in `il/index.html`, and three paragraphs of `privacy.html`), and in the `CNAME` file.

## The form, the pixel and the photos

1. **MailerLite form**, in the waitlist section (`<!-- SECTION 7 — WAITLIST -->`). It is connected: the `MailerLite Universal` snippet at the end of the `<head>` loads the form into the `<div class="ml-embedded">` in that section. The form's wording, colors and settings are changed in MailerLite and show up on the page by themselves. The comment above the div says how the form should be set up.
2. **Meta pixel**, in the `<head>`, just above the MailerLite snippet. It is commented out, so it does nothing yet. The comment above it says where to find the pixel ID and how to switch it on.
3. **Photos**, in `photos/`. The hero, texture and ingredients photos are in place (`hero-jar.jpg`, `texture-hands.jpg`, `ingredients-flatlay.jpg`). A fourth file, `jar-small.jpg`, is used only by the Hebrew page (see below). To change one, save the new photo over the old file using the same file name. Each must be a real JPEG with exactly the same lowercase name (not `.JPG`, `.jpeg` or a renamed iPhone HEIC file), because file names are case-sensitive once the site is online. Phone photos usually record where they were taken, and the repository and the site are public, so export a copy without location data first (on iPhone: Share, Options, turn off Location). The comment above each `<img>` in `index.html` lists the shot to take and the rules for every photo. The alt text to update if the photo changes is on the `<img>` line just below that comment (the hero alt text is also in two `image:alt` tags at the top). One optional extra photo (story section) is described in a comment in that section. Export photos at 1080x1350 and keep each under about 300 KB so the page stays fast.

The footer of `index.html` and the privacy page both give `hello@rulfanddaughters.com` as the contact address, so that mailbox has to keep working. The footer has no mailing address on purpose: it goes in the emails themselves, where MailerLite adds it.

The privacy page says the email is used only to write about this cream, is never sold, and is stored nowhere else but MailerLite. That stays true only while the two Meta settings named in the pixel comment in `index.html` are off, so check them before the pixel is switched on. The privacy page also says that the sign-up form comes from MailerLite, that the main page loads a script from `assets.mailerlite.com` on every visit, and that the script stores a random ID in the browser. If you ever change mailing service or the way the form is loaded, update those sentences in `privacy.html`.

## The Hebrew reservation page

`il/index.html` is a separate page in Hebrew, read right to left. It takes reservations only: there is no payment, no deposit and no payment link anywhere on it, and it must stay that way. Its wording is cosmetic only, like the English page.

**Copy.** All the wording is in `il/index.html`, including the messages a person sees when the form is incomplete or cannot be sent (they are in the `data-` attributes of the paragraph with `id="reserve-error"`). The sentence under the form's button is fixed wording. The comments in the file mark each part.

**Sizes and prices.** Each price appears only on its card in `il/index.html`. Each size appears on its card (heading, button text and `data-size`), in the matching option in the form (text and value), and in the description at the top of the file (three times there). The prices are estimates, so both cards keep the label "מחיר משוער".

**The form.** It is written in the page itself and sent to MailerLite by `il/reserve.js`. MailerLite's own script is not loaded on this page. To connect it:

1. In MailerLite, create a group called `IL-reserve` and two custom fields of type Text, `size` and `consent`.
2. Create an embedded form that adds people to `IL-reserve`, and add the fields Name, size and consent to it. Its texts and design do not matter, because the page does not show MailerLite's version of the form. In the form's settings, leave reCAPTCHA, the confirmation checkbox and the custom success page off. Double opt-in (a confirmation email before someone joins) is on by default for new MailerLite forms: switch it off, or keep it and do step 5.
3. In the `action` of the `<form>` tag in `il/index.html`, replace the placeholder with `https://assets.mailerlite.com/jsonp/2831291/forms/NUMBER/subscribe`, where NUMBER is the number of that form. The number is the `id` shown at `https://assets.mailerlite.com/jsonp/2831291/forms/CODE`, where CODE is the form's `data-form` code from MailerLite.
4. If the form's field keys are not exactly `size` and `consent`, change `name="fields[size]"` on both size options and `name="fields[consent]"` on the tick-box (three places) in `il/index.html` to match.
5. If the MailerLite form asks people to confirm by email first (double opt-in), set `data-double-optin="true"` on the `<form>` tag, so the page shows the matching thank-you message.
6. Make one real sign-up on the live page, and check in MailerLite that the person is in `IL-reserve` with a size and a consent value.

Until step 3 is done, nothing reaches MailerLite: with JavaScript, pressing the button shows the "sending failed" message; without JavaScript, the browser posts the form to the placeholder address on this site, which answers with an error page. Once connected, a browser without JavaScript posts the form to MailerLite itself, and the visitor sees MailerLite's reply instead of the Hebrew thank-you.

The `consent` field records the words `yes il-v1` and the time the form was sent, from the visitor's own device (no time when it is sent without JavaScript). MailerLite's own sign-up time is the reliable record. If the wording next to the tick-box ever changes, change `il-v1` to `il-v2` in that line, so the record shows which wording each person agreed to. The tick-box must stay unticked when the page opens.

A size card pressed after a reservation has been sent brings the form back, with the new size ticked and the name and email kept. Sending it again replaces the size for that email in MailerLite (one size per email), and Umami counts a second sent form.

**Counting visits (Umami).** The tag is in the `<head>` of `il/index.html`, commented out. The comment above it says how to switch it on with the website ID from Umami; choose the EU data region when signing up, because it cannot be changed later. It counts page views, clicks on a size card and sent forms, each with the size only. The name and the email are never sent to it. The `reserve.js` tag stays above the Umami tag, so a slow counter never holds the form back.

**The photo.** `photos/jar-small.jpg` is a cut-out of the jar from `texture-hands.jpg`, shown small, with nothing beside it that gives away the jar's size. It is also the picture shown when the Hebrew page's link is shared. The other three photos are not used on the Hebrew page, because in them the jar looks larger than the 30 g and 60 g jars on offer.

**Privacy.** The short notice under the form and the Hebrew section of `privacy.html` say the same things: what is collected, that giving it is voluntary, what it is used for, that it is kept at MailerLite in the European Union, who is responsible for it, and the right to see and correct it. Israeli privacy law asks for these points next to the form itself, so keep the two in step. The Hebrew section also names Umami, so update it if the counting tool changes or is never switched on.

## Deploying updates

```sh
git add -A
git commit -m "Describe the change"
git push origin main
```

GitHub Pages redeploys automatically in about a minute.
