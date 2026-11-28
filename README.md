# Rulf & Daughters landing page

The landing page for rulfanddaughters.com, plus a short privacy page. Plain HTML and CSS: no framework and no build step. The only JavaScript is the MailerLite snippet that loads the waitlist form.

| File | What it is |
| --- | --- |
| `index.html` | The entire landing page |
| `privacy.html` | The short privacy page, linked from under the waitlist form and from the last line of the footer |
| `styles.css` | All styling |
| `photos/` | The photo files |
| `CNAME` | The custom domain for GitHub Pages (`rulfanddaughters.com`) |
| `.nojekyll` | Tells GitHub Pages to publish the files exactly as they are |
| `.gitignore` | Keeps system clutter files (such as `.DS_Store`) out of the site |

To preview locally, open `index.html` in a browser.

## Updating the copy

Edit `index.html`. Every copy section is marked with an HTML comment, for example `<!-- SECTION 3 — STORY -->`, so search for the section name and edit the text under it.

The copy is final marketing text, so change wording only deliberately.

The page title and description appear three times each at the top of `index.html` (the page itself, the `og:` tags and the `twitter:` tags). If you ever change them, change all three.

Some facts also appear in more than one section. If the recipe changes, search `index.html` for the old figure and change every place it appears: the percentages (lanolin, shea, oats, jojoba) and pH 5. The web address `rulfanddaughters.com` is in four tags at the top of `index.html`, in one tag at the top of `privacy.html` (the `canonical` link), in the contact email in the footer of `index.html` and in the last paragraph of `privacy.html`, and in the `CNAME` file.

## The form, the pixel and the photos

1. **MailerLite form**, in the waitlist section (`<!-- SECTION 7 — WAITLIST -->`). It is connected: the `MailerLite Universal` snippet at the end of the `<head>` loads the form into the `<div class="ml-embedded">` in that section. The form's wording, colors and settings are changed in MailerLite and show up on the page by themselves. The comment above the div says how the form should be set up.
2. **Meta pixel**, in the `<head>`, just above the MailerLite snippet. It is commented out, so it does nothing yet. The comment above it says where to find the pixel ID and how to switch it on.
3. **Photos**, in `photos/`. The hero, texture and ingredients photos are in place (`hero-jar.jpg`, `texture-hands.jpg`, `ingredients-flatlay.jpg`). To change one, save the new photo over the old file using the same file name. Each must be a real JPEG with exactly the same lowercase name (not `.JPG`, `.jpeg` or a renamed iPhone HEIC file), because file names are case-sensitive once the site is online. Phone photos usually record where they were taken, and the repository and the site are public, so export a copy without location data first (on iPhone: Share, Options, turn off Location). The comment above each `<img>` in `index.html` lists the shot to take and the rules for every photo. The alt text to update if the photo changes is on the `<img>` line just below that comment (the hero alt text is also in two `image:alt` tags at the top). One optional extra photo (story section) is described in a comment in that section. Export photos at 1080x1350 and keep each under about 300 KB so the page stays fast.

The footer of `index.html` and the privacy page both give `hello@rulfanddaughters.com` as the contact address, so that mailbox has to keep working. The footer has no mailing address on purpose: it goes in the emails themselves, where MailerLite adds it.

The privacy page says the email is used only to write about this cream, is never sold, and is stored nowhere else but MailerLite. That stays true only while the two Meta settings named in the pixel comment in `index.html` are off, so check them before the pixel is switched on. The privacy page also says that the sign-up form comes from MailerLite, that the main page loads a script from `assets.mailerlite.com` on every visit, and that the script stores a random ID in the browser. If you ever change mailing service or the way the form is loaded, update those sentences in `privacy.html`.

## Deploying updates

```sh
git add -A
git commit -m "Describe the change"
git push origin main
```

GitHub Pages redeploys automatically in about a minute.
