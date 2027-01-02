# SmashCorner — Website & Booking System Spec

> Status: **Draft v7.59** · Last updated: 2027-01-02
> Purpose: Agree on scope, page structure, and booking/admin flows before any code is written.

---

## 1. Scope Summary

| Item | Deliverable |
|---|---|
| Pages | 10 public pages (draft copy) incl. **Book**, **Gallery**, **About Us** |
| Sections | 20 sections spread across the site (draft copy) |
| Animations | **Paused for now: splash screen only** (scroll-reveal, hover motion, page and booking-step transitions on hold; see §4) |
| SEO | Meta tags, Open Graph, sitemap, robots.txt, structured data, performance basics |
| Booking | Customer booking flow with cart, payment proof upload, admin approval |
| Admin Console | Login, Pending / Approved / Rejected / Cancelled / Waitlist views |
| Email | Notifications to admins and customers on every booking state change |
| Revisions | 2 revision rounds |

**Content rule:** all copy is realistic draft wording written for Smash Corner (no Lorem Ipsum, v6.24), for the client to review and replace before launch; the Privacy Policy, Terms and Booking Policy in particular need the client's final review. Coach names, event names and the address are sample values. All images are placeholders until real assets are supplied.

---

## 2. Sitemap (10 Pages)

| # | Page | Route | Notes |
|---|---|---|---|
| 1 | Home (Landing) | `/` | Main entry; primary CTA → Book |
| 2 | About Us | `/about` | **Required** |
| 3 | Courts | `/courts` | Tennis Court 1, Pickleball Courts 1 & 2 |
| 4 | Book | `/book` | **Required**. Multi-step court booking flow, plus a **Class / event** tab for class registration (see §6) |
| 5 | Gallery | `/gallery` | **Required**. Page title "Around the court" (was "On the court" until v7.35). Three sections with sticky Venue / Courts / In Play jump tabs (v7.35–v7.36, like Programs & Events): "Inside Smash Corner" (7 venue photos) on top, "Three courts, up close" (each court's card photos, v7.36), then "On the court" (8 court photos in a masonry that ends as a perfect rectangle, v7.34); lightbox on click |
| 6 | Pricing / Rates | `/pricing` | Court rates + equipment rental rates |
| 7 | Programs & Events | `/programs` | Dummy |
| 8 | Events | `/events` | Dummy |
| 9 | FAQ | `/faq` | Accordion |
| 10 | Contact | `/contact` | Form + Google Maps embed with a pin at 98 Maria Clara St., Sto. Domingo, Quezon City (v6.26) |

**Utility pages (not counted in the 10):** Cart, Checkout, Booking Confirmation, Privacy Policy, Terms, 404, Admin Login, Admin Console.

---

## 3. Section Allocation (20 Sections)

| Page | Sections | Count |
|---|---|---|
| Home | Hero (layout from the client's sample, v5.29: headline, then "Tennis and pickleball courts in Quezon City. Book in under a minute.", then a **search bar** and a **facts row** — see "Home hero" below; no eyebrow tag since v5.25; transparent over the site-wide parallax court photo, v6.28) · Courts Preview · Why Choose Us · Gallery Teaser · Final CTA Banner (Why Choose Us cards have no colored top border, v4.92; Testimonials section removed, v6.25) | 5 |
| About Us | Our Story · Meet the Team · Mission & Values | 3 |
| Courts | Court Cards (specs/photos: Players, Lights, Rate, Note; no Surface/Size since v6.50) · Facilities & Amenities (Parking, Shower & Bathrooms, Free Wi-Fi, Waiting Lounge; Lockers and Drinks & Snacks removed v6.50) | 2 |
| Pricing | Rates Table (court rates + equipment rental) | 1 |
| Gallery | Photos: Venue ("Inside Smash Corner"), Courts ("Three courts, up close", v7.36) and In Play ("On the court") sections with jump tabs (v7.35) | 1 |
| Programs | Programs (the Coaches section was removed in v7.59). Programs lists the **classes the admin has open** (v6.55; see "Programs & Events content" below) | 1 |
| Events | Upcoming Events List: the **events the admin has open** (v6.55) | 1 |
| FAQ | FAQ Accordion (on the Contact page; answers slide open/closed, lines wipe in left to right, v5.27/v5.46) | 1 |
| Contact | Contact Form with Map & Hours | 1 |
| **Total** | | **20** |

**Programs & Events content (v6.55):** the Programs and Events sections are no longer fixed text. They list what the admin has opened in Admin → Classes & Events → **Open registration**, split by the form's new **Type**: **Class** → Programs, **Event** → Events. They show exactly the ones the Book page's Class / event tab offers: open, or full but still before the registration deadline. Once registration is closed (by the admin or the deadline), the class/event has started, or it is cancelled, it drops off. The page is built fresh on every visit, so changes show at once.
- **Programs** (cards, 3 across): court-type picture placeholder, title, day/date and time (e.g. "Tue, Dec 1 · 9:00 AM – 11:00 AM"), court · fee (or "Free") · spots left ("5 of 12 spots left", or "Full"), the optional description, and **Register** (opens Book on the Class / event tab); a full one shows a disabled **Full** button instead.
- **Events** (list, soonest first): date block (month + day), title, time · court · fee · spots left, the optional description, and **Join** (Book → Class / event), or **Full**.
- **Nothing open:** the section and its jump tab stay, with a short message, "No classes open right now. Check back soon." (or "No events …") and a **Book a court** button.
- Mockup: same, from the mockup's sample classes (Pickleball Social Night: Doubles Mixer is a sample event).

Global (not counted): Header/Nav, Footer, Cookie banner.

**Gallery page (v6.52; sections since v7.35):** page title **"Around the court"** (eyebrow Gallery, lead "Where the game comes to life."; the title was "On the court" until v7.35). **Three sections (v7.35; Courts added v7.36)** with **sticky jump tabs, Venue, Courts and In Play**, built and behaving exactly like the Programs & Events tabs (same `PeTabs` component, which now takes its tabs as a prop: the row sticks under the header, a click glides to the section, the lavender highlight follows the section on screen, the tabs appear one by one in the page entrance):
  1. **Venue: "Inside Smash Corner"** (eyebrow "The Venue", `#gal-venue`), at the top: 7 photos of the venue supplied by the client (reception desk, yellow stairwell, "It all starts with a ball" wall, "Life's a court, Play it." wall, lounge corridor, two wayfinding-sign photos), stored as WebP files in `public/images/gallery/facility/` (`facility-1` … `facility-7.webp`, at most 1600 px on the long side). Same 4-column uncropped masonry (columns in pairs, 2 columns on phones); the photos have mixed shapes, so this section's columns do **not** end flush. **Frame (v7.46):** the block sits in the same frosted-glass frame as the court photos, with no pill, and the frame **follows the block's outer shape**: one padding (14 px; 10 px on phones) around it, with its bottom edge stepping up and down with each column's end (rounded corners at every step, halfway across the gap between columns). On phones it follows the 2 stacked columns.
  2. **Courts: "Three courts, up close"** (eyebrow "The Courts", `#gal-courts`, v7.36): the **same photos as the court cards** (`public/images/courts/photos/<court id>-<1-3>.*`, found by `courtPhotos()`, so adding or replacing a court photo updates the Gallery too). One block per court, **Tennis Court**, **Pickleball Court 1**, **Pickleball Court 2**, each in **a small frosted-glass frame** (v7.37; since v7.41 no colour of its own: 10% white tint, the background art blurred behind it (14 px blur), thin 28% white border; **tab shape since v7.43**: the frame's top is not straight. On the left it rises into a tab around the name pill; right of the pill it curves inward (12 px curve) and drops to one padding above the photos, like a folder tab. Each pill has its own width, so `CourtFrame.tsx` measures the pill and photo row and draws the outline as one SVG path, which clips the glass and draws the border (re-measured on resize; a plain rounded rectangle until measured). Not yet in the mockup, which still shows the plain rounded frame; 18 px rounded corners, 14 px padding; 10 px padding on phones; 20 px between frames) so the name reads clearly over the background art: the court name as a **dark green pill with white text** (fill `#2f6420` since v7.45, a deep shade of the background art's green; yellow `#d6c955` in v7.40–v7.44; text white with a **thin black outline on the letters** (v7.42; `-webkit-text-stroke` drawn behind the fill, like the titles' outline, about 1 px visible); **2 px black outline** around the pill, v7.41; Barlow Condensed **italic**, v7.38), then its 3 photos in a row of **squares** (a photo of another shape, e.g. Tennis Court photo 3, is trimmed to a centred square), 10 px gaps (8 px on phones, still 3 across). A court with no photo files is left out. The originals are ~3.5 MB PNGs, so the grid shows an 828 px copy and the lightbox a 1920 px copy from Next's built-in image resizer (`/_next/image`, WebP, ~50 KB each). Not in the background head start.
  3. **In Play: "On the court"** (eyebrow "In Play", `#gal-play`): the 8 court photos described below.
  Venue and In Play are listed in `GALLERY_SECTIONS`, the Courts section is built by `courtsSection()` (both in `src/lib/gallery.ts`). One lightbox runs through every photo in page order ("N of 24" with all 9 court photos), and the background head start fetches the 15 venue + In Play photos. **Frame (v7.46):** the In Play block sits in the same frosted-glass frame (no pill); its columns end flush, so the frame is a rounded rectangle one padding around the photos. **Since v7.34 it shows only 8 photos**, laid out as **4 columns of 2 that end flush, a perfect rectangle**: every column holds 1 tall (2:3) and 1 wide (3:2) photo, so all four columns are exactly the same height at every screen width, and the tall photo alternates (top, bottom, bottom, top) so it still reads as masonry. They are the first 4 tall and first 4 wide photos in `gallery.json` (`GALLERY_COLS` in `src/lib/gallery.ts`); the file still lists all 157, and the Home teaser's first 4 are among the 8. To swap a photo, replace it with one of the same shape. Photos are never cropped. Desktop: 4 full-width columns (same tile size as before). Tablets (below 900 px): also 4 columns (was 3). Phones (below 640 px): 2 columns as before; columns 1+2 and 3+4 stack, so each phone column holds 4 photos (2 tall + 2 wide) and the two still end flush; 8 px gaps. The lightbox goes column by column (after the venue photos since v7.35). The background head start (below) fetches these photos (plus the venue photos since v7.35) instead of the first 20. Before v7.34 it showed every photo from the client's public Google Drive folder (https://drive.google.com/drive/folders/1KyuiLHgtCH3Ji0WJC0ikWwnIiUPVoOu7, 157 photos). The photo list is **`src/data/gallery.json`** (`source` = the folder link, `photos` = one `{ id, file, w, h }` per Drive file, in the folder's order; `w`/`h` are the photo's pixel size, v6.62); to add or remove photos, edit that file (a new photo needs its size too). Images load straight from Google (`https://lh3.googleusercontent.com/d/<id>=w<width>`: 800 px wide in the grid, 2000 px in the lightbox), lazily as they near the screen. **Every photo is shown whole, nothing cropped**: a masonry layout where photos stack in columns at their own shape (4 columns on desktop, 3 on tablets below 900 px, 2 on phones below 640 px), rounded corners, 10 px gaps (8 px on phones); every tile has its photo's real shape from the first frame, before any photo has loaded (sizes from `gallery.json`, v6.62), so the layout never reshuffles as photos arrive (v6.56–v6.61 used a 4:3 placeholder until each photo's size was known, which made photos jump between columns while loading). **Head start (v6.69):** on the first public page a visitor opens (any page but the Gallery), once that page has fully loaded and the browser is idle, the **Gallery photos (the first 20 until v7.34, now the 15 shown: 7 venue + 8 court) download in the background** (same 800 px images; Google lets the browser keep them for a day). Opening the Gallery afterwards takes them from the browser's cache, so the first screenful is already there and just plays its rise-in. Skipped when the visitor's browser asks to save data. The photo tiles carry each photo's shape themselves (v6.69; until then the shape was on the image, which rendered too short while it had no photo yet, so on arrival the Gallery could misjudge which photos were on screen and leave some hidden until you scrolled). Only photos near the screen download (within 600 px of it); the rest start as you scroll. Since v6.63 the Gallery starts each download itself (photos are rendered without a source and get one as they near the screen) instead of relying on the browser's `loading="lazy"`: arriving from another page, the browser ignored "lazy" for photos built before they were put in the page and downloaded all 157 at once (v6.56 had tried to fix this by attribute order, which wasn't enough). Clicking a photo opens a lightbox with the whole photo, "N of 157", Previous / Next (arrow keys too) and close (✕, Escape or clicking outside). The **Home gallery teaser** shows the first 4 photos (cropped 4:3 tiles), each opening the Gallery. (Until v6.51 the Gallery had 4 one-screen sections, Pickleball Courts, Tennis Courts, Bathroom and Amenities, with sticky jump tabs and placeholder art.)

> Note: Gallery grew from 1 to 4 sections. To keep the total at 20, Pricing, Programs and Contact were each merged into a single section.

---

## 4. Animations

> **Paused for now (v4.7): only the animations listed with a version number below are on (splash, landing entrance and "Play it." shine, page entrances, scroll reveals, button border trace, phone menu, admin Dashboard entrance, parallax background).** Everything else is on hold: no other scroll-reveal, entrance, hover motion, page/step transitions, pop-ins or smooth scrolling. Hover states still change color/outline, just without movement. In the mockup this is one CSS block marked "Animations paused for now" (delete it to bring them back); in the build, leave these out until they're switched back on.

- *(paused)* Scroll-reveal (fade/slide-up) on section entry
- *(paused)* Hero entrance animation
- Landing page highlight band (Tennis · Pickleball · Open 7 AM daily …) under the hero is **static**: no scrolling/carousel effect
- *(paused)* Hover effects on cards, buttons, gallery images (lift/zoom)
- *(paused)* Smooth page transitions and smooth scrolling
- *(paused)* Booking stepper: animated step transitions + progress bar
- *(paused)* Cart badge bump when an item is added
- **Splash screen (restored v4.2, new version from the designer).** It plays when the site first opens. The logo fades in with an empty socket. The ball lobs in from the left, bounces off the bottom of the frame, then flies up into its socket while the black swoosh paints in behind it as its trail. It settles with a small spring, holds for about 0.45 s, then fades out. The whole thing takes about 2.8 s.
  - **Plays on every page load and refresh** (changed v4.4; was once per browser session). It doesn't replay when moving between pages inside the site, since that doesn't reload the page.
  - **Skippable:** a click or tap, Esc, Enter or Space jumps straight to the fade-out (added in the mockup; add the same to the component when building). While it plays, the page behind can't be scrolled or clicked.
  - **Reduced motion:** visitors who prefer reduced motion see only the finished logo, which then fades out.
  - Hidden for visitors without JavaScript, so it never blocks the page.
  - Background `#000000` (black since v4.19; `#0E0B12` in v4.18; was violet `#330C65` in v4.17, Indian Wells Green in v4.15–v4.16, deep violet in v4.14, `#141118` before); logo width `min(96px, 19.2vw)` (made 70% smaller in v4.3; was `min(320px, 64vw)`). Uses the exact logo colors (`#BB9AD0`, `#050505`, `#E0DE29`).
  - **Build:** `SplashScreen.tsx` in the project folder is the drop-in component for the Next.js site, with no dependencies and no CSS file. Mount it in `app/layout.tsx` as `<SplashScreen />` before `{children}` (without `oncePerSession`, so it plays on every load/refresh). The mockup runs a plain-JavaScript copy of the same animation (same paths and timing).
- **Landing page entrance (v5.06; made restrained and "professional" in v5.07; GSAP `heroIntro`)**, on Home, right after the splash has faded out (straight away when arriving from another page, since there's no splash then). The feel is calm and deliberate, like entering a pro venue: every part uses one long, smooth deceleration (`expo.out`), with no bounces, springs or pops. About 2.7 s, in this order:
  - **The header is not animated** (v5.18; it settled in as step 1 in v5.07–v5.17): the logo, navigation, Book Now / ☰ are in place from the first frame; only the page content below it animates.
  1. *(Removed v5.25: the hero no longer has the "Tennis · Pickleball · Quezon City" eyebrow above the headline, so its letter-spacing animation is gone too. The hero now starts with the headline.)*
  2. The first two headline lines ("It all begins with a ball.", "Life's a court.") rise up out of their own baselines (masked), 0.16 s apart (0.35 s). **"Play it." comes in from the left side instead** (v5.22; it rose like the others before): it starts just past the left edge of the screen and glides into place, fading in over its first 0.5 s (0.62 s, 1.4 s long, `expo.out`, so it arrives fast and settles gently), then gets its shine (step 6).
  3. The lead paragraph **slides in from the right** while fading in (0.95 s; v5.28, it came into focus from a blur before).
  4. The search bar glides up and fades in (1.15 s), then the three facts one after another (from 1.35 s, 0.08 s apart). (Before v5.29: the "Book a Court" / "See the Courts" buttons, then the old quick-book form.)
  5. The ticker band wipes in left to right, then its words fade in (1.35–2.7 s). On phones, where its words wrap onto several rows (v5.54, v5.55), it reads in order instead: the band wipes in left to right one row at a time (1st row left to right, then the 2nd row, and so on; 0.38 s per row), each row's words fading in from the left as the wipe passes them.
  6. **"Play it." shine (v5.08; once and slower since v5.09; repeating every 3 s since v6.61; GSAP `textShine`):** once the entrance has finished, a band of white light sweeps across "Play it." left to right, like light catching a polished surface. Each sweep takes 2 s (`power1.inOut`), slow enough to notice, and it **repeats every 3 s** (a new sweep starts 3 s after the last one started, i.e. 1 s pause between sweeps; v6.61, it played once in v5.09–v6.60). Built as a chartreuse gradient with a white band clipped to the letters (`background-clip:text`), so at rest it looks exactly like the plain chartreuse text. Off with reduced motion (the text just stays chartreuse).
  - The page is hidden while the splash covers it, so nothing flickers. Without JavaScript, or with reduced motion, it just appears.
- **Parallax background (v6.28; photo `scbgphoto3.jpg` v6.33; full width v6.35; PNG v6.36; starts at the top v6.37; new JPG v6.38; `scbgphoto4.jpg` v6.70; portrait `scbgphoto4.png` v6.72; `scbgphoto5.png` v6.75; zoomed out to 85% width v6.71; full width again v6.76; darker + 30% start v6.39; phone framing v6.44; GSAP `quickTo`, `ParallaxBackground` in the root layout)**, on every page: the photo `public/images/scbgphoto5.png` (landscape 2560×1440, v6.75; a portrait 1066×1599 `scbgphoto4.png` in v6.72–v6.74; a landscape 1600×1066 `scbgphoto4.jpg` in v6.70–v6.71; was `scbgphoto3.jpg`, 2048×1365, in v6.38–v6.69, and a 1676×769 PNG in v6.36–v6.37) sits fixed behind all content under a 45% black scrim (v6.39; 33% in v6.31–v6.38; **65% in the admin console**, v6.59, so the photo is a bit darker there) and a black gradient falling from the top of the screen (50% at the top edge, 20% midway, clear at the bottom; v6.60, it rose from the bottom in v6.31–v6.59) so text stays readable (v6.31). **The whole width of the photo always shows** (v6.35): it's scaled to **the full screen width** (v6.76, `SCALE` = 1; 85% in v6.71–v6.75) at its own proportions; when `SCALE` is set below 1 it's centred and its left and right edges (8% each side) fade into the black page, at full width there are no side fades and sits at the top of the screen, and its bottom third fades into the black page, since on most screens a wide photo is shorter than the screen (on phones it's a band across the top). At the top of the page the top 30% of the photo is above the screen (v6.39; it started from its top edge in v6.37–v6.38). Scrolling to the bottom of the page drifts the photo up, in step with scroll progress, until its bottom edge meets the bottom of the screen, or by a further 15% of its height when it's too short for that (the usual case); it eases into place over 0.4 s (`power2.out`) and re-fits on window resize. Sections with their own background (header, cards, violet bands, footer) still cover it. Reduced motion: the photo stays still at its starting position. **Phones and portrait screens (v7.07):** on phones (narrower than 700 px) **and on any screen held upright, including iPads in portrait**, a separate portrait image is used instead: `public/images/scbgphoto6.png` (819×1456, a pattern of wavy court-colored stripes with tennis and pickleball balls; was the player photo `scbgphoto1.jpg` before v7.07). It fills the whole screen (at least the screen width and 1.25 screens tall, sides trimmed, centred) and pans up so its bottom edge meets the screen bottom by the end of the page. (Before v7.07 an upright iPad, being wider than 700 px, got the landscape desktop photo, which only covered the top third of the screen and left the rest black.) **Boxy landscape screens such as an iPad held sideways (v7.08):** on screens at least 700 px wide, in landscape, and no wider than 16:9 (e.g. 4:3 iPads), a full-width photo is shorter than the screen and its bottom fade left a large dark band, so there the desktop photo instead **fills the screen height** (at least 1.1 screens tall and the screen width, centred, sides trimmed, no bottom fade) and pans up from its top edge until its bottom edge meets the screen bottom by the end of the page. Wider desktop screens are unchanged.
- **Court photo change (v7.11; GSAP `photoSwap` / `arrowNudge`, `lib/gsap/photoSwap.ts`)**: on the court cards' photo carousel (§14, "Court photos"), clicking ‹ / › (or swiping) **pushes the new photo in from the side being moved toward** (from the right for ›, the left for ‹; also when wrapping from the last photo to the first) over 0.6 s (`power3.inOut`), the new photo settling from a slight zoom (112% → 100%, 0.8 s `power2.out`), while the old photo **drifts a third of the way the other way and dims** (to 35%) underneath. The clicked arrow's chevron gives a small springy **nudge** in its direction (5 px, 0.45 s `back.out`), and the active **dot stretches into a pill** (7 → 18 px wide, 0.35 s). Clicking again mid-change drops the running change and starts the new one. Reduced motion: a quick 0.25 s crossfade with no movement, no nudge. The mockup does the same with the Web Animations API.
  - **Phones (below 700 px wide, v6.44; own photo v6.45; photo `scbgphoto1.jpg` v6.47; fills + pans v6.48; start setting v6.49):** phones use a **different photo, `public/images/scbgphoto1.jpg`** (a player serving on court, portrait 1365×2048; only this one is downloaded on phones). **It fills the whole screen** and is at least 1.25 screens tall (and at least the screen's width), centred sideways, so its sides are trimmed a little. At the top of the page the photo's top edge is at the top of the screen (adjustable since v6.49: `MOBILE.start` = how much of the photo's height starts above the screen, default 0); **scrolling to the bottom of the page pans it up until its bottom edge meets the bottom of the screen**, so by the end the whole height of the photo has been seen (same 0.4 s `power2.out` easing). No fades. Reduced motion: it stays at the top. (v6.46–v6.47 showed the whole photo, uncropped but smaller than the screen, with black above and below.)
  - **Text outlines over the photo (v6.77):** text that sits straight on the photo gets a black outline drawn under its letters (`-webkit-text-stroke` + `paint-order: stroke fill`, so the letters keep their shape): the hero headline (0.08em, v6.73), the section titles ("Three courts. One corner.", "Why choose us", …; 0.08em), the page titles of every public page ("Pick your surface", "On the court", "Train, play, compete", "Request sent", …; 0.08em, v7.04; not in the admin console), . The section intro lines and page-top intro lines ("A full-size tennis court and two pickleball courts…", "One tennis court and two pickleball courts, all lit for evening play…", …) have **their own block instead of an outline** (v6.87; solid yellow v6.88): a **solid Smash Corner yellow-green** (`brand-chartreuse` `#d4d62a`) block with **violet text** (`brand-violet`, weight 500), a 6 px violet bar down the left edge, a band of **violet diagonal stripes ("///") at the right end** (42 px wide, the motif from the "Ready to play?" band; the text keeps clear of it) and a clipped bottom-right corner (14 px) echoing the buttons' cut corner; it hugs the text (max 62 characters wide). (v6.87 was a dark translucent panel with a chartreuse bar.) **Since v7.01 every section intro and page-top intro uses the court design below** (the yellow striped block above is retired). **The court design (first on the Home "Our Courts" intro in v6.89):** drawn as a **tennis court block**: a **green court** (`#3b6e3b`, v7.03; also green in v6.89–v6.91, yellow-green `brand-chartreuse` in v6.92–v7.02) with **white text** (violet while the court was yellow) set in **Fredoka**, a soft rounded face (**regular weight 400, not bold**, v7.00; 1.35rem, sentence case; semi-bold 600 in v6.99. Barlow Condensed bold italic caps in v6.98, the body font Lexend Deca before); Fredoka is loaded only for this block (`--font-fredoka`), white side lines and a baseline with its centre mark 12 px inside the edges, rounded bottom corners and **no shadow** (v6.96; until then a dark violet slab offset down-left, white in v6.93); across the top a **net** (white crosshatch on dark violet, a thick 5 px white headband along its top like a real net (v6.91), with a thin dark line under it so it stands apart from the mesh, dark bottom edge) wider than the court, sitting directly on the court with no gap (v6.90), held by two dark violet **posts with yellow-green caps**. The whole block (text, court, net and posts) is drawn at **80% size** (v6.95, CSS `zoom: .8`). Applies automatically to every `.sec-head .lead` and `.page-top .lead` (the `leadStyle` option / `.lead-court` class of v6.89–v7.00 was removed). (They had a 0.14em outline in v6.77–v6.86.) Text on cards, bands and buttons has no outline. The eyebrow pills above section titles ("Our Courts", "Why Smash Corner", …) are **solid lavender pills with near-black text** (v6.78; lavender outline with lavender text in v6.77) and no chartreuse dot (removed v6.77).
  - **Eyebrow pill outline (v7.44):** every eyebrow pill on the site (the small pill above a title: "Our Courts", "Why Smash Corner", "Gallery", "Courts", "Facilities & Amenities", "Programs", "The Venue", …, and the eyebrows in the admin console) has a **thin 2 px near-black (`#050505`) outline** around its lavender fill. It replaces the old lavender border, so the pill keeps its exact size. The Gallery court name pills already had it (v7.41).
- **Home scroll reveals (v5.23; GSAP `sectionReveal`)**, on Home below the hero, each playing once as it **just starts to come into view** (its top reaches about 88% down the screen):
  - **Section headings** ("Three courts. One corner.", "Why choose us", "Take a look around", "Players say"): the eyebrow and title **slide in from the left** and fade in (1 s, `expo.out`, 0.12 s apart), followed by the button if there is one (Court details, Full gallery); the **intro court block under the title drops in from above** (50 px, fading in, from 0.2 s; v7.02; it slid in from the right in v5.28–v7.01, and came from the left with the title before that).
  - **The lime line under each section title draws out left to right** (0.7 s, starting 0.35 s into the heading).
  - **Cards** (court cards, Why choose us features, gallery teasers) **rise in one at a time, left card first** (0.15 s apart, 0.8 s each). On phones, where the cards stack, each one plays as it reaches the screen.
  - The "Ready to play?" band slides in from the left like the headings.
  - With reduced motion (or without JavaScript) everything is simply there.
  - **Loading partway down the page** (refresh with the scroll position restored, or jumping via a link) works: anything already scrolled past plays straight away, and nothing errors (fixed v5.24: the first version crashed with "Cannot read properties of undefined (reading 'end')" in that case).
- **Same motion on every other public page (v5.26; GSAP `pageIntro` + `sectionReveal`, mounted through `PageTop`)**: Courts, Gallery, Programs & Events, Contact, Book, Cart, Booking request, Pay, Policy, Privacy, Terms.
  - **Page entrance**, right after the splash (straight away when arriving from another page, e.g. through the navigation): like the section headings, the eyebrow and the page title **slide in from the left** and fade in (1 s, `expo.out`, 0.12 s apart; v5.33, the title rose out from behind its own baseline before), and the intro court block **drops in from above** (50 px, from 0.2 s; v7.02; from the right in v5.28–v7.01).
  - **Sub tabs appear one by one, left first** (v5.33), right after the title (from 0.4 s, 0.1 s apart, 0.8 s each, sliding in a little from the left): the Programs / Upcoming events jump buttons on Programs & Events, the Court booking / Class tabs on Book, and the section tabs on Gallery (the Book and Gallery sliding highlights fade in with their tab).
  - **Scroll reveals**, exactly as on Home: section headings (and the Gallery's section titles) slide in from the left, the lime line under each section title draws out, and cards rise in one at a time, left to right: court cards, amenities, programs, event cards, FAQ items, gallery photos, and the Contact page's two blocks. Things already on screen when the splash leaves play straight away.
  - **Gallery photos (v6.53):** every photo in the masonry starts hidden 40 px low and **rises in from the bottom** (0.8 s, `expo.out`) as it comes into view near the bottom of the screen, so scrolling down keeps bringing photos up. Photos that come into view together rise one after another in reading order on screen (row by row, left to right; not the masonry's column-by-column page order), 0.15 s apart. Since v6.56 the Gallery runs its own rise-in (not the shared ScrollTrigger reveal): photo positions are read live on every scroll, resize and photo load, so photos that move as others load never get stuck hidden. Each photo remembers on the page whether it has already risen in, so the rise-in also plays when arriving from another page, where the page can be set up twice in quick succession (v6.57). A big batch (e.g. jumping far down) is squeezed into 0.6 s instead of 0.15 s per photo. **On arrival** (first visit or coming from another page) every photo you can see anywhere on the screen, right down to the bottom edge, rises in as one batch (v6.62; before, only photos above the 88% line did, and the layout was still shifting as photos loaded); every photo below stays hidden until you scroll to it, then rises in as it passes 88% of the way down the screen. The Gallery waits until the page has been laid out and scrolled back to the top before it first looks (v6.58). Photos already scrolled past (e.g. jumping to the bottom of the page) simply appear instead of queueing up, on every page. Off with reduced motion. Not in the mockup (the mockup has no scroll reveals).
  - Booking-flow content (court/date/time steps, cart items, forms) isn't animated beyond the page top, so nothing gets in the way of booking. Reduced motion: everything is simply there.
- **(Removed v6.52: the Gallery has no tabs now.)** **Gallery tabs (v5.56; `GalleryView.tsx`)**: (type, v5.63: same as the Programs & Events tabs, Lexend Deca regular at .8rem, was semi-bold .88rem) clicking a tab glides the page to its section (GSAP ScrollToPlugin, 0.8 s, `power3.inOut`; it lands with the section top just under the tab bar; touching the screen, the mouse wheel or a scroll key mid-glide stops it so the visitor takes over). Fix v5.59: on iPhones the glide used to move a little and stop (GSAP's autoKill misreads iOS Safari's scrolling as the visitor taking over), so it no longer uses autoKill. One violet highlight slides from tab to tab (0.45 s, `power3.out`) whenever the section on screen changes, in one smooth move with no double bounce (fixed v5.57). Fix v5.60: on iPhones (Safari) the highlight was hidden behind the grey tab backgrounds; those are now drawn as separate shapes under the highlight. Fix v5.61: the actual cause on iPhones was the row resizing during the page entrance (toolbars settling, fonts loading), which cancelled the highlight's fade-in and left it invisible; resizes now only move it. It follows the scroll, so during a glide it passes over the tabs in between rather than jumping straight to the clicked one. Reduced motion: the jump is instant and the highlight just moves.
- **Programs & Events tabs (v5.58; `PeTabs.tsx`, shared `tabMotion.ts` with the Gallery)**: the Programs / Upcoming events tabs (Coaches removed in v7.59) now behave like the Gallery tabs. The row **sticks under the site header** while you scroll the page. On phones it stays one row, side by side, every label on **one line** ("Upcoming events" included) and **centered** in its tab. Clicking a tab glides the page to its section (0.8 s), landing just under the tab row. One highlight, the same design as the Gallery tabs' (dark violet with a 2 px lavender outline, white text; v5.64, was plain lavender with dark text), slides from tab to tab (0.45 s) as the section on screen changes, also during a glide (passing the tabs in between). Built the same way as the Gallery tabs, so the page-entrance animation is identical: the tabs slide in one by one while the highlight and the grey tab backgrounds fade in in place (v5.65; before, the first tab showed grey/white for about a second before its highlight appeared). Still plain `#` links underneath, so they work without JavaScript. Reduced motion: instant jump, highlight just moves.
- **Sticky tab row has no background (v6.54; v6.51 gave it one while pinned)**: the Programs & Events tab row has no background of its own at any time, at rest or pinned under the site header, so there is no black bar across the row; only the tab buttons themselves (grey, with the violet highlight) show, and page content scrolls past visibly in the gaps around them.
- **Sticky bars stay on top while gliding (v5.62)**: the site header and the Gallery / Programs & Events tab rows each get their own compositing layer (`translateZ(0)`; the header only while the phone menu is closed, so the full-screen menu isn't squashed). Without it iOS Safari could flash page content over them for a split second during a long tab glide.
- **Tapped tab doesn't stay highlighted (v5.58; Gallery and Programs & Events)**: only the tab of the section on screen is highlighted. On touch screens the tapped tab no longer keeps its hover look (lime text / outline) after the page has moved on, because hover looks on these tabs are for mouse pointers only.
- **Header hover & press motion (v5.49, v5.51; `navHover.ts`)**: on desktop (mouse, wider than 1100 px) a single grey hover pill glides smoothly from tab to tab under the pointer, stretching to each tab's width (0.35 s, `power3.out`); it grows in when the pointer enters the nav and fades out when it leaves. The tab's text color fades instead of snapping. Pressing any nav tab (desktop or phone menu) dips it slightly (to 95 %), then it settles back with just a small overshoot (0.3 s), subtle rather than bouncy (v5.51). Shopping-bag button (header and phone menu): on hover the bag lifts and swings on its handle (0.7 s); pressing squashes it a little, then it settles back with a small overshoot (0.3 s) and the cart-count badge pops slightly (v5.51). Off with reduced motion.
- **Instant page switches (v7.23; `RoutePreload.tsx`, `(site)/loading.tsx`)**: on the first public page a visitor opens, once that page has fully loaded and the browser is idle, the **code for every other customer page is fetched in the background** (Home, Courts, Gallery, Programs & Events, Contact, Book, Cart, Request, My account, Sign in, Sign up, Policy, Privacy, Terms; not Request sent or Pay, which need a reference). Moving between pages then switches at once (address, header highlight, scroll to top) with no wait, and the page plays its usual entrance (and the Book page its skeleton) as soon as its content is there. **Data is not preloaded**: each page still loads its own data when opened, exactly as before (pages with no data, Gallery, Contact, Policy, Privacy, Terms, come whole). Until a page's data arrives its space is held empty so the footer doesn't jump; no extra loading animation is added. **Text first, then data on Home, Courts and Programs & Events (v7.50)**, as on the Book page (v6.04): these pages no longer wait for the database before showing anything (that wait left the screen empty for about a second before the entrance played). The page (title, lead, headings, fixed sections, the Home hero) appears and plays its entrance at once; only the parts that read the database stream in after it: the **court cards** (Home, Courts) and the **program cards and event rows** (Programs & Events). Until they arrive a **skeleton** holds their place with the same shimmer as the Book page skeleton: three court-card shaped placeholders (grey photo box, grey lines, grey button), and for Events two rows (date block and two lines). When the data arrives the cards replace the skeleton and **rise in one by one** like any other cards (the page's scroll reveals are re-measured, since the content below has moved). The "No … open right now" message shows in the same place when nothing is open. Runs once per visit; skipped when the browser asks to save data. **Admin pages are never preloaded for customers.**
- **Request-sent page entrance (v5.47, v5.48; `DoneIntro.tsx`)**: after the splash (straight away on client navigation), the whole page comes in at once, with no top-to-bottom stagger: the header ("Submitted" eyebrow and "Request sent" title) slides in from the left while the content below it (reference numbers, status text, booking list, the cancel/reschedule note, Back to home) slides in from the right, all together (0.9 s, `expo.out`). No background confetti on this page any more, and the "To cancel or reschedule…" note has no violet left edge (v5.47). Off with reduced motion.
- **FAQ accordion (v5.27, v5.46; Contact page, `FaqList.tsx`)**: opening a question slides its answer down from nothing to full height (0.3 s, `power3.out`) while the answer's text appears line by line, each line wiping in from left to right (GSAP SplitText; lines follow one another quickly, whole reveal ≈0.45 s however long the answer). The chevron on the right flips from ▾ to ▴ with a small overshoot (0.3 s). Closing slides the answer back up and fades it (0.25 s) while the chevron flips back. Clicking again mid-animation reverses it from where it is. Still a plain `<details>`/`<summary>` underneath, so it works by keyboard (Enter/Space), without JavaScript and with screen readers; with reduced motion it opens and closes instantly.
- **Button border trace (v5.09; site-wide since v5.11; `BorderTrace.tsx`)**: hovering (or keyboard-focusing) any lime or lavender-outlined ("ghost" / "lav") button on the public site (Book Now, Book a Court, See the Courts, See open times, Continue, Add to cart, Back, and so on; lavender-outline "lav" buttons added v5.19) draws a 2 px line in the button's text color around the button, 4 px inside its edge. It follows the button's real shape (cut top-left corner, rounded others), starting at the cut corner and running clockwise (0.7 s), and retracts faster (0.35 s) when the pointer leaves. Buttons that appear later (booking steps, forms) get it too. Not on disabled buttons, and not in the admin console. Hover only on devices with a mouse; with reduced motion the line appears instantly. It's a CSS transition exempted from the site-wide "no animations" switch.
- **Loading spinners (v5.91; sign-in added v5.92)**: every loading spinner spins: the Export to Excel preview spinner, the sign-in page's "Signing you in…" spinner, the "Loading the admin console…" spinner, and the sign-in form's own (Clerk) spinner on its buttons while it checks the email or code. Exempted from the site-wide "no animations" switch; ours spin slower with reduced motion.
  - **Admin console (v5.72):** the same hover border trace is on the **View**, **Approve / Confirm payment** and **Reject** buttons everywhere they appear in the admin: the Dashboard and Court Bookings tables, the booking card / page (Approve request, Confirm payment, Reject), Classes & Events registration tables and registration page, and the Waitlist's Approve. Other admin buttons don't have it. On **Reject** the outline is the only hover change (its text and red background stay as they are; before v5.73 the link version's text turned purple) and the line is drawn in the **Approve button's lime** instead of the text color (v5.73).
- **No hover underline on buttons (v5.11):** link-styled buttons no longer pick up the underline that plain links get on hover (text-style buttons keep theirs).
- **No violet bottom edge on any button (v5.71; site-wide, public site and admin console)**: lime and OK buttons (e.g. Book Now, Approve request, Confirm payment) are flat with no violet edge underneath. Before v5.71 only some buttons had it removed: Book Now / Book a Court (v5.10), on the booking flow's Continue (Step 3) and Add to cart (Step 4) (v5.40), on the Cart page's Continue to request (v5.41), on the Booking request page's Send booking request (v5.43), on the empty Cart page's Book a court and the request-sent page's Back to home (v5.44), and on the Contact page's Send message (v5.50):** these lime buttons don't have the 4 px violet inset shadow along their bottom (other lime buttons keep it). The keyboard focus ring still shows.
- **No purple edge on notes (v5.71; site-wide)**: info notes (e.g. "Nothing paid yet. The customer pays after the request is approved.", "No payment needed for this booking.", the booking flow's time hint, the admin's result banners, the Payment Methods pop-up messages) are plain grey boxes with no purple left edge. Error notes keep their red left edge so they still stand out.
- **Confetti on Send booking request (v5.43; was on the Cart page's Continue to request in v5.42; GSAP `confettiBurst` with Physics2DPlugin):** clicking **Send booking request** on the Booking request page, with the policy box ticked, fires 30 small confetti pieces (brand lime, chartreuse, lavender and white; squares, strips and dots) upward out of the button; they spin, arc and fall under gravity, fading out over about 1.5–2 s, and keep falling over the confirmation page as it opens. No confetti when the policy box isn't ticked (that click only shows the error). With reduced motion there's no confetti. Continue to request on the Cart page is a plain link again.
- **Contact form "paper plane" send (v5.45; GSAP `paperPlane` with MotionPathPlugin; our own take on the idea of Aceternity's Pro "Paper Plane Send", whose code isn't public):** once the server has accepted the message, a paper sheet appears over the Message field and the message prints onto it from the top down (~0.7 s); the sheet folds into a paper plane (its outline morphs, a crease shows); the plane pulls back a little, then flies in an arc into the Send button (~1 s), which takes the hit; the button then **opens into a receipt** filling the card: "Message sent", Sent to · Smash Corner front desk, "We read every message and reply by email, usually within a day", and the subject, reply-to email and time sent, with a **Write another** button that brings back an empty form. About 3.5 s in all. Only after a successful send (errors show as before); the button reads "Sending…" throughout. Reduced motion: straight to the receipt.
- **Phone menu open/close (v5.12; full-screen since v5.15; GSAP `navMenu`)**: below 1100 px the ☰ menu opens as a **full-screen panel** that comes down from the top of the screen (0.45 s), followed by the links fading in one after another (0.05 s apart), **0.8 s for the whole animation**; the ☰ morphs into ✕. The header bar (logo and ✕) stays on top of the panel, and the page behind can't scroll while it's open (it keeps its scroll position). Links are large condensed caps. Closing (✕, Esc, or tapping a link) rolls it back up (about 0.35 s) and the panel is gone the moment it finishes, with no flash of the open menu (fixed v5.20). Reopening mid-close is handled. With reduced motion it just appears and disappears.
- **Admin Dashboard entrance (v5.70; GSAP `dashIntro`, `DashIntro.tsx`)**: after the splash (straight away on client navigation), the **"Dashboard" title slides in from the right**; the **4 stat cards** (To review, Bookings today, On waitlist, Approved · next 7 days / Class registrations to review) **come in from the top left one at a time, row by row, left to right** (one row on desktop; two rows of two on phones). Then each section, **Requests to review**, **Payments to verify** and **Today on court**: its **header slides in from the right**, then its **table (or the "nothing here" box) comes in from the top left**. Sections below the fold play as they scroll into view. The admin ☰ menu on phones uses the same open/close animation as the public site's (v5.69). Off with reduced motion.
- **Dashboard booking card opening (v5.75; GSAP `cardIn`)**: clicking **View** on a Dashboard row fades the dark backdrop in (0.25 s), the card rises 40 px and grows from 96% to full size into place (0.55 s), then its parts (title, details, the Approve / Reject / Edit / Cancel sections) fade up one after another. Off with reduced motion.
- **Export to Excel (v5.77; Court Bookings and Classes & Events)**: the **Export to Excel** button has the hover border trace; clicking it opens the export window with the **same opening animation as the booking card** (backdrop fades in, window rises and grows into place, its parts fade up one by one). In the window, **Download .xlsx** and **Cancel** have the hover border trace, and while the pointer is on Download (or it has keyboard focus) its **⤓ arrow dips down and back over and over** (GSAP `arrowDip`), settling back when the pointer leaves. **Closing** (v5.79): however it's closed (×, Cancel, Esc or clicking outside), the window plays the reverse, quicker than opening (about 0.3 s): its contents fade, it sinks and shrinks slightly as it fades out, and the backdrop fades away. Closing while it's still opening works too. Off with reduced motion; a disabled Download (nothing to export) doesn't move.
- **Court Bookings tab contents (v5.78; GSAP `tabIntro`)**: each time a tab is opened (Requests, Awaiting payment, Verify payment, Approved, Rejected, Cancelled, Unpaid), the **tab's note slides in from the left**, then the **table (or the "nothing here" box) comes in from the top left** like the Dashboard's tables, and the **rows on show fade up one after another**. About 0.8 s. Starts after the splash on a fresh load; off with reduced motion.
- **Classes & Events tab contents (v5.88; same `tabIntro` as Court Bookings)**: each time a tab is opened (Registration Controls, Pending, Awaiting payment, Verify payment, Approved, Rejected, Cancelled, …), the note slides in from the left, then the blocks (on Registration Controls: the intro row with + Open registration, the open/closed banner, Upcoming, and Past & cancelled) come in from the top left **one after another**, and the table rows on show fade up one by one. Starts after the splash on a fresh load. **Only the tab's own contents animate** (v5.89): the page title ("Classes & Events" / "Court Bookings"), the tabs, Export to Excel and any message banner stay still when switching tabs (before v5.89 the Classes & Events request tabs also replayed the title, tabs and Export).
- **Management (v5.98; same motion as Court Bookings)**: Closures, Payment Methods and Equipment Inventory get Court Bookings' animations and effects. **Tab entrance** (`tabIntro`): each time a tab is opened, the note slides in from the left, the blocks (intro row with its button, tables, the payment method list) come in from the top left one after another, and the table rows (and payment method cards) fade up one by one; starts after the splash, off with reduced motion. **Hover border trace** on every button: + Close courts, Reopen, Close courts / Back (close courts window); + Add payment method, Edit, Hide / Show, Delete, Upload / Replace image, Save / Add payment method, Cancel; Save inventory. **Windows** (Close courts, Add / Edit payment method) open and close with the booking card's animations (v5.77 / v5.79).
- **Page notes slide in from the left (v5.99)**: on every admin tab with an intro note, the note slides in from the left when the tab opens. Where the note shares a row with a button (Closures with + Close courts, Payment Methods with + Add payment method) the note now slides in on its own from the left and the button comes in from the top left (before v5.99 the whole row came in from the top left). **Waitlist** and **Admin Accounts** get just the note slide-in (their tables stay still). Starts after the splash; off with reduced motion.
- **Admin Calendar (v6.00; GSAP `calMotion`)**: **First display (removed in v6.08)**: the court filters and legend slide in from the left, the calendar comes in from the top left, and the note under it slides in from the left (about 0.9 s; after the splash on a fresh load). **Month / Week / Day / List**: the calendar body rises in and fades up, and the title fades in. **◀ ▶ arrows and Today**: the body (and the date title) slides in from the left going back, from the right going forward (about 0.55 s). **Court filter**: the body rises in quickly (about 0.45 s). **Bookings (fade-up removed in v6.09: they just appear)**: every time they load (first display, a new date range, a new filter) they stay hidden until ready, then fade up one after another (the whole set within about 0.6 s). **Loading spinner (v6.03; removed in v6.09)**: while bookings load, a small pill in the middle of the calendar shows a **spinning** lime ring and "Loading bookings…"; it disappears as soon as they've loaded (spins slower with reduced motion). **Loading shade (v6.07; removed in v6.09)**: while bookings load, the **whole calendar** (toolbar, grid and bookings) is dimmed under a dark, slightly blurred shade (fades in 0.2 s, out 0.3 s), with a larger card in the middle of the screen holding a bigger spinning lime ring and "Loading bookings…". The card stays in the middle of the screen even when the tall Week grid is scrolled. The buttons can still be clicked through the shade. **Booking hover (v6.07)**: hovering a booking (mouse) lifts it slightly, grows it a little and gives it a soft glow in its court color, above the bookings next to it (0.25 s); it settles back when the pointer leaves. In List view the row's text nudges right instead. **Booking click (v6.07)**: pressing a booking dips it (to 95 %); on release it springs back with a small overshoot and a lime ring flashes outward around it, then the booking opens. Holds and closures (not clickable) don't move. Hover and click motion are off with reduced motion; the shade then appears and disappears without fading. Off with reduced motion (everything shows at once).
- **Calendar: opens at once with a skeleton (v6.08)**: clicking the Calendar tab opens it straight away, without waiting for the courts or the calendar's code (a large download). Until they arrive, a **skeleton of the whole calendar** shows in its place with the same shimmer as the other admin skeletons: grey pill-shaped court filters, the real colour legend, the toolbar (arrow, Today and view buttons, date title) as grey bars, a week grid (day headers, hour labels, grid lines) with a few grey booking blocks, and the real note under it. Then the calendar replaces it **without an entrance animation** (the v6.00 first-display entrance is dropped, as with the other admin tabs in v6.02); View changes, arrows, Today and court filters animate as before. **Booking details card (v6.12, like Google Calendar)**: bookings have **no hover or press motion** (the v6.07 lift/glow and dip-and-spring are removed). **Clicking a booking or class opens a larger details card beside it**: to its right when there's room, otherwise to its left (or below it if neither side fits); on phones it opens full width just below the booking. The card keeps clear of the screen edges and the header. It shows a colour square for the court, the customer's name (or class title), the reference and status (e.g. "BK-1042 · Confirmed", "Pending approval", "Awaiting payment"), the date and full time range, then Court, Players, Equipment, Total, Phone and Email (classes: Court, Capacity, Fee, Rentals, and whether registration is open), and an **Open booking** / **Open class** button that opens the full booking or class page (where it can be approved, edited or cancelled). It pops in quickly (slight scale and fade, 0.14 s; instant with reduced motion). It closes with ×, Esc, clicking the same booking again, clicking anywhere outside it, or changing the dates, view or court filter; clicking another booking moves the card to that one. Holds and closures don't open a card. **Skeleton is the only loading state (v6.09)**: the skeleton stays until the calendar's first bookings have loaded too, then the calendar appears **with its bookings already in place**, all at once. The "Loading bookings…" spinner (v6.03), the dark loading shade (v6.07) and the bookings' fade-up (v6.00) are **removed**: when the bookings change later (arrows, Today, views, court filters) they simply appear. Booking hover and click motion (v6.07) stay (removed in v6.12, replaced by the details card).
- **Tab switching: text first, then data (v6.01)**: on every admin tab (Court Bookings tabs incl. Waitlist, Classes & Events tabs incl. Registration Controls, Management: Closures / Payment Methods / Equipment Inventory, Admin: Activity Log / Admin Accounts) the tab's text (title, tabs, note, and buttons that need no data such as + Add payment method) shows **at once**, without waiting for the database. The data (tables, payment method cards, the open/closed banner, buttons whose form needs data such as + Close courts / + Open registration) loads after it. While it loads, a **skeleton** shows in its place: grey bars shaped like the table (header, search row, rows) or cards, with a soft **shimmer** sweeping across (exempt from the "no animations" switch; still with reduced motion). **Smooth shimmer loop (v6.11, all skeletons: admin tabs, Calendar, Book page)**: a narrow soft highlight sweeps left to right across each grey bar at a steady speed (1.6 s per sweep); it starts and ends fully outside the bar, so each new sweep begins without a visible jump back. When the data arrives it simply **appears** in place of the skeleton, with **no entrance animation** (v6.02; v6.01 played the tab entrance on it). The skeleton itself also appears without sliding in. The tab entrance now moves only the text (the note) and buttons that need no data (+ Add payment method).
- **Past & cancelled (v5.88; Registration Controls, GSAP `expand`)**: still a plain expandable section, now with its own **arrow** (instead of the browser's triangle). **Opening**: the section grows from nothing to its full height while fading in, the arrow flips up with a small overshoot, then the table comes in from the top left and its rows fade up one after another (about 0.8 s). **Closing**: the section fades and shrinks away and the arrow flips back (about 0.3 s). Clicking again mid-animation turns it around from where it is. Off with reduced motion (opens and closes instantly; the arrow still flips).
- **Booking and class cards closing (v5.87)**: the cards opened by **View** (Dashboard, Court Bookings) and by **Registrations (n) / Cancel class** (Registration Controls) now also animate when they close, the same way as the Export window (contents fade, card sinks and shrinks as it fades, backdrop fades out; about 0.3 s), however they're closed: ×, Esc, clicking outside, the browser's Back button, or the automatic close after an action. **Reopening** plays the opening animation again every time, even if the card is reopened (e.g. browser Forward) while it's still closing. Off with reduced motion.
- **Registration Controls (v5.86; Classes & Events)**: hover border trace on **+ Open registration**, and on each class's **Registrations (n)**, **Close / Reopen registration** and **Cancel class**. The **Open registration** window opens and closes with the booking card / Export animation; inside it, **Open registration** and **Cancel** have the hover border trace. **Rentals switch**: the option picked (Offer paddle/racket rental, No rentals) gives a small springy pop; choosing No rentals makes the rental fee and quantity fields fade and shrink away (about 0.3 s), choosing Offer again makes them grow back open and fade in (about 0.4 s). The Registrations / Cancel class card plays the booking card's opening animation (backdrop fades in, card rises into place, its parts fade up one by one). Off with reduced motion.
- Respect `prefers-reduced-motion` (animations disabled/reduced).

---

### Home hero (v5.29; date calendar v5.30; steady size + animations v5.31)
Laid out from the client's sample, centred:
- **Split layout (v6.40; positions v6.41–v6.43; screens 700 px and wider):** the headline sits **15% of the hero's height down from its top** (v6.42; 30% in v6.41) and the lead line, search bar and facts row sit **5% of the hero's height up from its bottom** (v6.43; 10% in v6.41–v6.42), with a clear gap (at least 15% of the screen height, 60–140 px) between them so the wall mural in the background photo (the logo and "SMASH CORNER") isn't covered. On phones the hero stays one centred block. **In-between widths (v7.09), e.g. an iPad mini held upright (744 px):** the one-row search bar (about 800 px) doesn't fit, so it wraps: the sport toggle and the date share the first row (the date stretches to fill it) and **Check availability** takes a full-width second row; the card fills the width. Wider screens keep the single row. (Before v7.09 the bar ran off the right edge at these widths and pushed the headline off with it, cutting off "BALL.")
- **Background (v6.28):** the hero has no background of its own; the site-wide parallax court photo (§4, "Parallax background") shows through it. (v6.27 had the photo on the hero band only, under a 72% black overlay.)
1. Headline "It all begins with a ball. / Life's a court. / Play it." (unchanged; **black outline around the letters** since v6.73, 0.08em stroke drawn under the fill so about 0.04em shows outside each letter), then the line **"Tennis and pickleball courts in Quezon City. Book in under a minute."** — **v6.84: this line, the search bar and the facts row now share one booking card** (the search bar's old rounded box, `.hero-book`): the line is a small muted note at the top of the card (0.9rem, centred, no outline), the search bar sits in the middle (no box of its own any more), and the facts row is a footnote under a thin divider at the bottom (0.84rem, 0.8rem on phones). On phones the card is full width (max 420 px). In the entrance animation the whole card glides up as one (the line no longer slides in from the right on its own); the facts still appear one by one. (Before v6.84 the line sat above the bar as outlined text, and the facts row below it.)
2. **Search bar**: one rounded bar holding, left to right (stacked full-width on phones, below 700 px):
   - **Sport toggle**: Tennis (ball icon) / Pickleball (paddle icon); the chosen one is lavender. Real radio buttons (arrow keys work). Switching slides the lavender highlight across to the other option (0.45 s, `power3.out`) while the label colours swap as it arrives (v5.31). The highlight always matches the chosen option's exact size and position (fixed v5.32: it came out taller than the option and hung below it).
   - **Date**: a button reading "Date **Today, Tue Nov 3**" (then "Tomorrow, Wed Nov 4", "Thu Nov 5", …; this short form is used here only, everywhere else dates stay mm/dd/yyyy). Clicking it opens a **month calendar** (v5.30; was a dropdown list in v5.29): Monday-first, today outlined, the picked day lavender, days outside today → 1 month ahead greyed out, ‹ › to switch months within the window. Picking a day closes it; Esc or a click outside closes it too. It opens upward when there isn't room below it on screen. **On phones (700 px and narrower, v7.50) it always opens below the date, as wide as the bar**, and the page scrolls just enough to show the whole calendar; opening upward there covered the lead line and the sport toggle, leaving cut-off ends of the toggle showing (it looked like the bar had suddenly shrunk). **The date button is always the same width** (as wide as its longest possible label), so the bar never changes size when the date changes, and the new date **rolls up into place** (0.4 s) (v5.31).
   - **Check availability →** (lime): goes to the Book page with the sport and date (`/book?sport=tennis&date=…`). Works without JavaScript (the date is then today).
   - Reduced motion: the highlight and the date change without animating.
3. **Facts row** under the bar, small and muted with lavender icons: 📍 Quezon City · 🕖 Open 7 AM daily · 📦 Rackets and balls for rent.
- Replaces the "Book a Court" / "See the Courts" buttons and the Court + Date + "See open times" quick form. The ticker band below stays.
- **Book page with `?sport=`**: a sport with one court (Tennis) opens straight at that court's **Time** step for the chosen date; a sport with several courts (Pickleball) opens at **Choose a court** with the date kept, and picking a court goes straight to its Time step.

## 5. SEO

- Unique `<title>` and meta description per page
- Open Graph + Twitter card tags (shareable previews). **Link preview image (v7.52):** a 1200 × 630 screenshot of the home page hero (`src/app/opengraph-image.png`), used for every page; retake it if the hero design changes
- `sitemap.xml` and `robots.txt` (admin + cart routes excluded / `noindex`)
- Structured data (JSON-LD): `SportsActivityLocation` / `LocalBusiness`, `FAQPage`
- Semantic HTML, one `<h1>` per page, alt text on all images
- Canonical URLs
- Performance: optimized/lazy-loaded images, good Core Web Vitals
- Mobile-first responsive layout

---

## 6. Customer Booking Flow

```
Landing Page
  → Book
  → Step 1: Select Court
  → Step 2: Select Date (month calendar, up to 1 month ahead)
  → Step 3: Select Time (start/end time slots)
  → Step 4: Customer Details & Equipment
  → Add to Cart
  → Pay (upload proof of payment)
  → Submit
  → Admins notified by email
  → Admin approves/rejects after checking proof of payment
  → Customer notified by email
```

> Step order follows the §11 recommendation (court first), as built in the mockup. A progress bar at the top shows the 4 steps; customers can jump back to any completed step. A booking summary with the running price stays beside the steps. **Moving between steps is animated** (v5.33): the new step slides in and fades in (0.6 s, `expo.out`), from the right when going forward and from the left when going back (via the progress bar or Back). Off with reduced motion. **The booking summary animates too** (v5.34; Court booking and Class registration): a row that's added (the court price line, each rented item, the class rental) unfolds and fades in from the left, a row that's removed fades out to the right and folds shut, and a value that changes (court, date, time, a price, the total) drops into place. Nothing animates when the summary first appears. Off with reduced motion. **Switching between the Court booking and Class / event tabs is animated** (v5.35): a violet highlight slides from the old tab to the new one (0.45 s), and the new tab's panel slides in and fades in, from the right when moving to the later tab and from the left when going back. Without JavaScript the active tab is simply violet; with reduced motion the highlight jumps and the panel just appears. **Every step brings the tabs back into view** (v7.12): on the Book page, each step change (picking a court, date or coach, Continue to details, jumping via the progress bar, a slot being taken, switching tabs, choosing a class, submitting a class registration or registering another) scrolls the page so the Court booking / Class / event tabs sit at the top of the screen, just under the header. The page glides there (jumps with reduced motion). Choosing a time slot within step 3 does not move the page. (Specced and in the mockup since v7.12, but only built in v7.50: until then the build left the page where it was, so a new step could open scrolled far down.)

### Step 1 — Select Court
- Tennis Court 1
- Pickleball Court 1
- Pickleball Court 2
- **Each court shows its photo carousel (v7.13)**: the same 3 photos per court as the Courts page cards (`public/images/courts/photos/<court id>-<1-3>`), with the same ‹ › arrows, dots, swipe and photo-change animation. Clicking or tapping anywhere on a court except the arrows picks it; the arrows only change the photo. Slots without a photo show the placeholder art. (Was the court layout image, v6.64–v7.12.)
- **Cart thumbnails (v7.13)** show the court's first photo, cropped to fill the square (placeholder art if it has none).

### Step 2 — Select Date
- Month calendar view (Mon–Sun), with previous/next month arrows
- **Bookable up to 1 month in advance** (e.g. on 10/10/2026, up to 11/10/2026). Dates before today or beyond 1 month are greyed out.
- **Each date shows only its number** (v5.13; before, it also showed how many hours were open, "Full" or "Closed"). Status is told by shade alone, explained in the legend under the calendar; screen readers still hear it (e.g. "Tuesday, 11/10/2026, Full, waitlist available"). Today is outlined.
- Fully booked dates have a **dark red shade** and can still be opened to **Join Waitlist** (see §9)
- Days an admin has fully closed (see §7 Closures) are **greyed out with a dashed outline**, the same as dates outside the booking window
- Legend: Selected · Today · Full (waitlist available) · Closed / not bookable

### Step 3 — Select Time
Section title: **"Choose time slot"**. Customers pick straight from the grid of hours (no dropdowns):
1. **Click a start time.** Open hours show "Start here"; a hint above the grid says "Click your start time".
2. **The start time is highlighted and the grid stays put** (changed v4.12). Every chip keeps its own time and position; nothing is relabelled. The start chip shows "Your start", hours before it are dimmed, and the hours after it become end-time choices showing the duration (e.g. after picking 8:00 AM: 9:00 AM · End here · 1 hr, 10:00 AM · End here · 2 hrs). End choices only go up to the next booked hour, so a time slot is always one unbroken block; that booked hour itself (or **10:00 PM closing**, added as the last chip) can be the end time. Hovering an end time highlights the range. A **Change start time** link resets the start.
3. **Click the time you finish at** (e.g. 9:00 AM for 8–9 AM) and the time slot is added (e.g. Time slot 1 · 7:00 AM – 10:00 AM · 3 hrs) as a card with an **✕ button in its top-right corner** to remove it (v5.16; was a "Remove" link; screen-reader label "Remove time slot 1, 7:00 AM – 10:00 AM"). **The card animates** (v5.33): a new time slot card drops in and fades in (0.55 s), and so does a card that grows when a new pick joins it; removing one with ✕ fades it out sliding right, then folds it shut so the cards below close the gap. Cards already there when Step 3 opens just come in with the step. Off with reduced motion. **The hint card above the grid animates when its message changes** (v5.36; "1 Click your start time" → "2 Start: … Now click your end time" → "Your time is added…", and back with Change start time): the card stays in place, the new message slides in from the left and fades in, the step number pops in, and the card's height eases to fit if the message wraps differently. Not when the step first opens; off with reduced motion. **The buttons under the grid animate when they become available** (v5.38): when **Continue** becomes clickable (a time slot is added and no end time is pending) it settles from slightly smaller with a short brightness flash as it turns lime; when **+ Add time slot** becomes clickable it lights up the same way, and when **Cancel** takes its place while adding another slot (or it comes back) the button slides in from the left and fades in. **Becoming unavailable is animated too** (v5.39): when Continue or + Add time slot stops being clickable (e.g. the last time slot is removed) its colours fade to the shaded look while it settles back slightly, instead of switching at once. Not when the step first opens; off with reduced motion. **Step 4: choosing Yes for "Rent equipment?" reveals the equipment list animated** (v5.37): the list unfolds (0.45 s) and the items rise in and fade in one by one, top first (0.09 s apart). Coming back to Step 4 with Yes already chosen just shows the list with the step. Off with reduced motion.
4. To book more time on the same court and date, click **+ Add time slot**, then click a start time and an end time again (e.g. 1:00 PM – 4:00 PM). **Cancel** stops adding. **+ Add time slot is always shown** next to Continue (v5.39): shaded and not clickable, like Continue, until the first time slot is added (and when the day has no open times left); while adding another slot, Cancel takes its place.
- Booked hours stay in the grid with a **Join waitlist** link; hours in the cart and hours that have passed are shown but can't be picked
- Hours closed by an admin (see §7 Closures) show as **"Closed"** and cannot be picked or waitlisted
- **Continue** is enabled once at least one time slot is added and no end time is still pending
- Slots that are Pending or Approved are unavailable

### Step 4 — Customer Details & Equipment
| Field | Type | Validation |
|---|---|---|
| Name | Text | Required |
| Number | Phone | Required, valid PH mobile format |
| Email | Email | Required, valid format |
| Number of Players | Number | Required, Tennis 1–4, Pickleball 2–4 |
| Rent Equipment? | Yes / No | Required |
| ↳ Equipment for the chosen court | Quantity (+/−) | Shown only if **Yes**. Tennis: rackets, balls. Pickleball: paddles, balls. Each item shows how many are free for the chosen hours. |

### Cart
- Customer can add multiple bookings (different courts/dates/times) before paying
- Selected slots are **held for 15 minutes** while in the cart to prevent double-booking; hold expires automatically
- Cart shows line items: court, date, time, players, equipment, subtotal, total

### Pay
- Customer picks a payment method (BDO, BPI, GCash, Maya; see §16) and sees its account details + QR code
- Customer uploads **proof of payment** (image/PDF) and enters the payment reference number
- Customer must tick "I agree to the House Rules" (§17) before submitting
- On submit: booking status → **Pending**; slot stays blocked until admin decides
- Confirmation page shows a booking reference number and a **Back to home** button (v4.13)

### Customer Accounts
- **Customers cannot sign in or create accounts.** Booking is guest-only (name, number, email).
- Customers **cannot cancel or reschedule** online. Emails and the confirmation page say: "To cancel or reschedule, contact us" with a link to the Contact page. An admin then makes the change in the Admin Console.

### Class / Event Registration
The Book page has two tabs at the top: **Court booking** (the flow above) and **Class / event**. The Class / event tab shows how many classes are open. Both tabs share the same page heading ("Book a court or class"), so the switch stays in the same place when moving between them. **Switching tabs only swaps the content below the tabs** (v4.93): the page, heading and header do not reload, scroll position is kept, and anything half-filled in the other tab is still there when you switch back. The URL updates (`/book` or `/book?mode=class`) so links, refresh and the browser Back button land on the right tab. The future **Coach** tab (Phase 2) is added to the same switch and behaves the same way. **Tab data loading** (v4.94): only the tab the Book page opens on comes with its data. Normally that is Court booking: every court’s date and time availability for the whole booking window (today to 1 month ahead) arrives with the page, so the Date and Time steps open instantly with no loading. Every other tab (Class / event, and later Coach session) loads nothing until the customer first clicks it; its dates and times load then, once, and stay loaded when switching back and forth. (Opening `/book?mode=class` directly flips this: the class list comes with the page and Court booking loads on first click.) The "N open" count on the Class / event tab is still shown from the start. **Text first, then data (v6.04)**: opening the Book page (e.g. from the header's Book Now) shows the page text at once (eyebrow, title, lead and the tabs), without waiting for the database. The open tab's data (courts, equipment, date/time availability, or the class list) and the "N open" count load right after it. While it loads, a **skeleton** shows in its place, with the same soft shimmer as the admin skeletons (v6.01): for Court booking, the step bar (step names shown, the line under each a grey bar), a "Choose a court" panel with three court cards (grey picture box and bars) and the Booking summary box with grey lines; for Class / event, a "Choose a class" panel with three class rows (date block, title, fee) and the Registration summary box. The same Class / event skeleton shows while that tab's classes load on first click (replacing the old "Loading classes…" text). The "N open" badge appears on the tab when its count arrives. When the data arrives it simply appears in place of the skeleton. Availability shown from the page is refreshed quietly in the background when the customer reaches the Date or Time step, so it stays current without a loading state; the server still re-checks every slot when it is added to the cart.

- **Closed by default.** Classes appear only after an admin opens registration for them (see §7, "Classes & Events"). When none are open, the tab shows **"Class registration is closed"**, with buttons to book a court instead or see Programs.
- **Choosing a class:** open classes are listed as cards showing title, court, date and time, registration deadline, fee, and slots left. Full classes are shown but cannot be picked. If only one class is open, it is selected automatically.
- **Registration form (one participant per registration):**
  - Full name
  - Nickname
  - Age
  - Email
  - Contact number
  - **Rent a paddle or a tennis racket?** (Yes / No). The item depends on the class court: pickleball courts rent a **paddle**, the tennis court rents a **racket**. The question only appears if the admin offered rentals for that class, and Yes is disabled when none are left.
  - Payment method (the same admin-managed list as the Pay page, §16, with details, QR and "Copy details")
  - Payment reference number
  - Upload proof of payment (JPG, PNG or PDF, max 5 MB)
  - Agree to the House Rules
- **No cart and no 15-minute hold.** Classes are paid and submitted in one step. A summary beside the form shows class fee + rental = total.
- **On submit:** registration status is **Pending** and gets a reference like **CL-2001**. The participant gets a "received" email, and all 5 admins get a "new class registration" email. An admin then approves or rejects it (see §7).
- **Checks:** every field is required. Age must be a whole number from 1 to 100. Registration is refused if the deadline has passed or the class filled up while the form was open. The same name + email can't register twice for the same class.
- Pending and approved registrations both count toward capacity and rentals. A rejected or cancelled registration frees its slot (and its rental).

---

## 7. Admin Console

Route: `/admin` (hidden from navigation, `noindex`, excluded from sitemap).

### Access
- **Only admins can sign in** (Phase 1). There is no public sign-up page and no customer login. Phase 2 adds optional customer accounts (§21.1); they never give console access, which is still only for emails on the admin list.
- **Admin shortcut address (v7.51):** `admin.smashcorner-qc.com` sends admins to the console at `smashcorner-qc.com/admin` (deeper `/admin/…` links keep their page). It is a redirect only: sign-in and access rules are unchanged, and the address bar shows the main domain. Set in `next.config.ts`.
- **No admin sign-up (v7.18).** There is only **/admin/sign-in**; the admin sign-up page is removed. Nobody can make themselves an admin: the only way to sign up is as a customer on the website (**/sign-up**, §21.1), and that account gets the "No admin access" screen at /admin. Admin logins are only created by an existing admin (see Adding admins below).
- **Sign-in hand-off** (v5.66): as soon as the sign-in (and any email code) is accepted, the sign-in form is replaced by a "Signing you in…" screen with a spinner, and a "Loading the admin console…" screen shows while the console loads. All of these spinners animate (v5.92), including the sign-in form's own button spinner. The admin is taken straight to the console; if that hasn't happened after 6 seconds the page reloads into `/admin`, so the admin is never left on a blank page with only "Back to website". Opening the sign-in page while already signed in also goes straight to the console.
- **Admin accounts (v7.56)**, in two roles, set by `supabase/migrations/0013_admin_accounts.sql`. More are added on Admin → Admin Accounts.
  - **Super-admins:** `varj.smashcorner@gmail.com`, `var.smashcorner@gmail.com`, `mvr.smashcorner@gmail.com`, plus the developer account `smashcorner.dev@gmail.com` (seeded).
  - **Admins:** `ecato.smashcorner@gmail.com`, `jferwelo.smashcorner@gmail.com`, `hvaldez.smashcorner@gmail.com`.

  | Role | Accounts | Can see and use |
  |---|---|---|
  | **Super-admin** | 3 + developer | Everything: Dashboard, **Reports**, Court Bookings, Classes & Events, **Management**, Calendar, **Activity Log**, **Admin Accounts** |
  | **Admin** | 3 | Everything **except Reports** (v7.57): Dashboard, Court Bookings, Classes & Events, Management, Calendar, Activity Log, Admin Accounts, Customer Accounts |

  - **Only super-admins** see **Reports (analytics)** and get the monthly report email (v7.57), and see the Dashboard revenue card (v7.58). Everything else is open to both roles.
  - For admins, Reports is **hidden from the sidebar**, and the server refuses it too (role checked on every request, not just hidden in the page).
  - **Only super-admins can add or remove a super-admin** (v7.57), so an admin can't give themselves Reports. Admins can add and remove other admins.
  - Only super-admins see the Dashboard's "Approved · next 7 days" ₱ card; admins see "Class registrations to review" in its place (v7.58).
  - Admins' actions are still recorded in the Activity Log, which both roles can read (v7.57).
  - The sidebar shows the signed-in person's role under their name.
- **Adding admins (v7.17): admins never create their own account.** A super-admin or admin adds them on **Admin → Admin Accounts** with **+ Add admin** (name, email, role: Admin, or Super-admin when a super-admin is adding). Saving puts the email on the admin list **and creates their login** straight away (Clerk; the email counts as verified).
  - The Admin Accounts table shows each admin's name, email, role, **Login** (Ready, or Not set up with a **Create login** button for admins added before this) and notification emails, with **Remove**. Nobody can remove themselves or the last super-admin. Removing an admin takes away console access on their next request; their login itself is kept (they may also have a customer account).
  - Adding, removing and creating a login are recorded in the Activity Log.
  - After switching to a new Clerk app or instance, `npm run clerk:admins` creates the login for every email already on the admin list. This replaces the Phase 1 invitation emails (`clerk:invite`).
- Login (v7.17): at **/admin/sign-in** the admin enters their email and then the **6-digit code** emailed to them (Clerk's email-code sign-in must be on). No password to set; an admin can add one later in Clerk's account settings. The admin sign-in page has no "Sign up" link. Sessions expire after inactivity (e.g. 8 hours).
- Login is rate-limited (lock for 15 minutes after 5 failed attempts).
- **Every admin on the list receives every admin notification email.**
- **Activity log:** every approve, reject, cancel and edit records which admin did it and when.

### Admin Flows

All flows start: **Log-in → Admin Console**

| Action | Path | Result | Customer Email |
|---|---|---|---|
| Approve | Pending → Approve | Status → Approved; slot confirmed | ✅ Booking approved |
| Reject | Pending → Reject (reason **optional**) | Status → Rejected; slot released → waitlist triggered | ✅ Booking rejected + reason (if given) |
| Cancel | Approved → Cancel (reason required) | Status → Cancelled; slot released → waitlist triggered | ✅ Booking cancelled + reason + refund info |
| Edit / Reschedule | Approved → Edit → Finish | Changes saved (court/date/time/players/equipment); old slot released if changed → waitlist triggered | ✅ Booking updated (shows old vs new) |

Cancel and reschedule are **admin-only** (customers request them via Contact).

### Console Sections
The sidebar lists **sections only** and **always stays in view**: it doesn't scroll away with the page. Clicking a section opens it, with its first tab showing. Sections with several pages have a **mini nav bar (tabs) at the top of the screen** to move between them. Tab counts show how many items each one has, and the sidebar badge shows items waiting for review.

| Sidebar section | Tabs at the top of the screen (first one opens by default) |
|---|---|
| Dashboard | (none) |
| Reports | (none) |
| **Court Bookings** | **Pending** · Approved · Rejected · Cancelled · Waitlist |
| **Classes & Events** | **Registration Controls** · Pending · Approved · Rejected · Cancelled |
| **Management** | **Closures** · Payment Methods · Equipment Inventory · Blacklist (v6.13) · Promo Codes (v7.22) |
| Calendar | (none) |
| **Admin** | **Activity Log** · Admin Accounts |

Admins (not super-admins) see every section except Reports (see Access above).

On phones (see §14 "Mobile navigation"), the sidebar becomes a sticky top bar with only the logo and a **☰ hamburger button** (v5.69), the **same design and animation as the public site's phone menu**: the three-line icon turns into ✕, and the full-screen menu rolls down from the top with the sections (big uppercase rows, current one in lavender with a chartreuse bar) fading in one after another, then the signed-in admin, View site and Sign out. It closes on ✕, Escape or choosing a section. The ☰ shows the number waiting for review as a small lime badge. Each section's tabs (e.g. Court Bookings: Requests, Awaiting payment, …) also become a dropdown: since v5.80 a **small button on the right** showing only the **current tab's name and a ▾ arrow** (no ☰ icon or count); tapping it opens the list of tabs, with their counts, right-aligned under it. **Court Bookings** (v5.82; a 4 × 2 grid of tab buttons in v5.81) **Classes & Events** (same design since v5.95) and **Management** (since v5.97): the dropdown sits on the **left**, and the button has the **page's black background with a lavender outline** (current tab's name + ▾); the list of tabs (Court Bookings: Requests, Awaiting payment, Verify payment, Approved, Rejected, Cancelled, Unpaid, Waitlist; Classes & Events: Registration Controls and its registration tabs; Management: its tabs) with counts opens left-aligned under it. **The tab list animates** in every section's dropdown (v5.82, GSAP `dropMenu`): opening, it unrolls downward from the button and the tabs fade in one after another (about 0.45 s); closing, the tabs fade and the list rolls back up (about 0.25 s). The ▾ flips as soon as it's tapped. Off with reduced motion. On phones the **Export to Excel** button (Court Bookings, Classes & Events) is **just a ⤓ download icon** (v5.81) that opens the same export window. Where it sits on phones: on **Court Bookings** (v5.85; above the table's top-right corner in v5.84) and **Classes & Events** (v5.95; was beside the tab dropdown, v5.83), at the **right end of the table's search row**, after the search box and row count, on every tab (Court Bookings including Waitlist); on Classes & Events' **Registration Controls** it sits instead **right beside + Open registration, on its right** (v5.96); when a tab has no search box (5 rows or fewer) or is empty, the icon sits alone at the right directly above the table. On wider screens it stays at the top right beside the title.

| Section | What it does |
|---|---|
| **Dashboard** | Today's bookings, pending count, quick links. The stat cards (To review, Bookings today, On waitlist, Approved · next 7 days) are plain cards with a thin grey outline: no colored top edge or lavender outline (v5.69). **View** on any Dashboard row (Requests to review, Payments to verify, Today on court) opens that booking as a **card over the Dashboard** (v5.70) instead of going to Court Bookings: the same details, proof of payment and actions as the booking page (Approve / Confirm payment, Reject, Edit / Reschedule, Cancel), with the booking reference and status as its title. **Opens instantly** (v5.74): the card for every booking listed on the Dashboard is loaded with the page, so clicking View shows it straight away with no loading or trip to the server. It **opens with an animation** (v5.75): the dark backdrop fades in, the card rises and grows slightly into place, then its parts (title, details, actions) fade up one after another (about 0.7 s; off with reduced motion). The address becomes `/admin?view=<id>` (so refresh keeps it open); ×, Esc, clicking outside or the browser's Back button closes it and keeps the scroll position. After an action the card closes and the Dashboard shows the result banner. The rows' **Reject** button still opens the booking page at the reject form. |
| **Reports** | Analytics dashboard with 8 KPIs, charts and a per-court table (see §19) |
| **Pending** | New bookings awaiting review; view/download proof of payment |
| **Approved** | Upcoming confirmed bookings; cancel or edit/reschedule |
| **Rejected / Cancelled** | History |
| **Classes & Events → Registration Controls** (v5.86) | Every class's registrations are loaded with the page, so **Registrations (n)** and **Cancel class** open that class's card **instantly** over the page (same card and opening animation as the booking cards): the class's court, date, time and slots taken, its registrations table, and the Cancel class section. **Cancel class** opens the same card scrolled to its cancel section. The address becomes `/admin/classes?view=<class id>`; ×, Esc, clicking outside or Back closes it. The separate class page still exists for direct links. |
| **View on Court Bookings tabs** (v5.76) | On every Court Bookings tab (Requests, Awaiting payment, Verify payment, Approved, Rejected, Cancelled, Unpaid), the card for every booking in the list is loaded with the tab, so **View opens that booking's card instantly** over the list, the same card and opening animation as the Dashboard's (details, proof of payment, and the actions for its stage), instead of going to a separate booking page. The address becomes `/admin/bookings/<tab>?view=<id>`; ×, Esc, clicking outside or Back closes it. The proof-of-payment image is the one part fetched when the card opens (receipt links expire after 10 minutes, so it can't be made in advance); "Loading proof of payment…" shows meanwhile. After an action the card closes and the tab shows the result banner. The rows' **Reject** button still opens the booking page at its reject form. Switching between tabs still loads each tab when it's opened. |
| **Waitlist** | All waitlist entries and their status; manually notify or remove |
| **Calendar** | **FullCalendar** view of all 3 courts: Month, Week, Day and List views. **Day view has one column per court** (Tennis Court 1, Pickleball Court 1, Pickleball Court 2) side by side. Bookings are colour-coded by court, pending bookings outlined, filter by court. Click a booking to view, approve, edit or cancel it. Classes show as striped blocks with slots taken (e.g. 3/12); click one to see its registrations. Opens on **Week** view on desktop and on **Day** view on phones (below 700 px), where the three court columns fit the screen; admins can still switch views. On narrow screens the toolbar (date range, Today, view buttons) always fits the screen; only the Week and Month grids scroll sideways. |
| **Classes & events → Registration controls** | Open, close, reopen and cancel class registration, and see each class's registrations; see "Classes & Events" below |
| **Classes & events → Pending / Approved / Rejected / Cancelled** | Class registrations across all classes, by status (Pending oldest first). Each row shows the class, participant, contact, rental, payment and total. View shows full details and proof of payment. Pending rows can be approved or rejected right from the list |
| **Closures** | Close courts for dates or hours; see "Closures" below |
| **Payment Methods** | Add, edit, hide/show, drag to reorder, and delete the payment options customers see (name, details, QR image); see §16 |
| **Equipment Inventory** | Admin adds and deletes rental items, sets each item's name, price and whether it is charged **per hour** or **per session** (v6.05), and enters and updates stock for each item (starting set: Tennis Rackets, Pickleball Paddles, Tennis Balls, Pickleball Balls). The booking form only offers what is available for that hour. |
| **Blacklist** (v6.13) | Admins list people who shouldn't book: **Full name, Phone number and Email** (at least one), plus an optional reason only admins see. A court booking request that matches **any** of a person's details goes to its own **Blacklisted** group on Court Bookings → Requests (see Blacklist Rules). |
| **Promo Codes** (v7.22) | Admins create, edit, pause / resume and delete discount codes customers type at checkout: % off with an optional maximum discount, or a fixed ₱ amount; court bookings and/or classes & events; Everyone or only customers with an account; which days of the week; valid dates; total uses and uses per customer; optional minimum spend. Each code's **Uses** button lists every use (when, reference, customer, discount). See §21.4. |
| **Loyalty Rewards** (v7.24) | Admins create, edit, pause / resume and delete rewards customers with an account earn by completed court bookings: completed bookings needed, free court hours, % off (optional maximum), fixed ₱ off or free equipment rental, earned once or again every N bookings. Each reward's **Uses** button lists every use. See §21.3. |
| **Activity Log** | Who did what, when |

Search & filter everywhere by name, email, reference number, court, date.

### Closures (closing dates / courts)
- **Closures** tab: admins close one or more courts for a whole day, a date range, or specific hours (e.g. Pickleball Court 2, 11/01/2026, 7 AM – 12 PM).
- Form fields: courts (checkboxes); **dates picked on a month calendar** (like the booking page): click one date to close that single day, or click a second, later date to close the whole range in between (clicking again starts over). Each day shows how many bookings it has for the chosen courts, and fully closed days show "Closed". Then **Hours**: Whole day (7 AM – 10 PM) or Specific hours (from/to time). Reason (Maintenance, Weather, Private event, Holiday, Other) and an optional note shown to customers.
- **Live preview before confirming:** how many court-hours close, which bookings will be cancelled (approved and pending, listed), and how many waitlist entries are removed.
- On confirm:
  - Closed hours show as **"Closed"** on the booking page (a fully closed day is greyed out in the date calendar) and cannot be booked or waitlisted.
  - Bookings already on those hours are **cancelled with a 100% refund** (per §17: "If Smash Corner cancels, you get a full refund") and each customer is emailed with a "Book another time" link.
  - Waitlist entries on those hours are removed and notified.
  - Logged in the Activity Log.
- The list shows upcoming and active closures (with a "closed now" tag) and a collapsible list of past closures. **Reopen** removes a closure; bookings it cancelled stay cancelled.
- Closed hours appear in the admin **Calendar** as red striped blocks (in their court column in Day view).
- Reports subtract closed hours from available court-hours.

### Export to Excel (customer records)
An **Export to Excel** button sits at the top right of the **Court Bookings** and **Classes & Events** sections. It opens an export window where the admin chooses exactly what to export:

- **Records:** Court bookings, or Classes & events (class registrations).
- **Status:** Pending, Approved, Rejected, Cancelled. Any mix; Approved, Rejected and Cancelled are on by default.
- **Courts** (court bookings only): any of the 3 courts.
- **Dates:** quick picks (This month, Last month, Last 30 days, Next 30 days, This year, All dates) or a custom **From / To** range. "Date means" switches between the **booking date** (the day they play; the class date for classes) and the **date submitted**.
- **Classes / events** (classes only): a checklist of the classes in the date range, with Select all / Clear, so the admin can export **one specific event, a few, or all**.
- **Live preview** before downloading: how many records match, their total, and the first 5 rows. The download button is disabled when nothing matches. Every time a filter changes, the preview table shows a loading state (rows dim, spinner with "Loading records…"; placeholder rows if there was nothing to show yet) until the new results arrive. The spinner animates (it is an exception to the site-wide "no animations" rule in §4; it spins slower when the device asks for reduced motion).

**The file** is a real Excel workbook (`.xlsx`), named after the filters (e.g. `smashcorner_court-bookings_2026-10-01_to_2026-10-31.xlsx`):
- **Sheet 1, one row per record.** Header filters are on. Dates are real Excel dates formatted mm/dd/yyyy, and money is formatted in ₱.
  - **Court bookings:** reference, status, customer, email, contact number, court, booking date, time, hours, players, equipment, court fee, entry fee, equipment fee, total, payment method, payment reference, submitted, reason, refund %, refund amount, edited by admin.
  - **Classes & events:** reference, status, class/event, court, class date, time, full name, nickname, age, email, contact number, rental, class fee, rental fee, total, payment method, payment reference, submitted, reason, refund %, refund amount.
- **Summary sheet:** when and by which admin it was exported, the filters used, and the count, total and refunded amount for each status.
- Every export is recorded in the Activity Log (what was exported, filters and number of records).
- Build note: generate the file with SheetJS (`xlsx`) on the server, from a Next.js route that only signed-in admins can call. Customer personal data never goes to a public URL.

### Google Sheets Sync (confirmed customer records, v6.18, v6.20)
Confirmed customer records are recorded to the **Smash Corner Records** Google Sheet by the **`record-to-sheets` Supabase Edge Function**. The website calls it **at the moment a record changes** (v6.20), not on a schedule:
- **Approved** (court booking, including free ones, or class registration): its row is written.
- **Edited** (admin reschedules or changes a confirmed booking): its row is rewritten in place.
- **Cancelled** (by an admin, by a court closure, or because the class was cancelled): its row is removed. Any notes on that row go with it.

- **Tabs:** `Court Bookings` and `Class Registrations`, using the same columns as Export to Excel (court bookings A to V, classes A to U). Row 1 is the header.
- **What is recorded:** approved records only. Rows are found by reference number (column A), so recording the same record again updates its row instead of adding a duplicate.
- **One-way:** the website is the official record. Corrections are made in the Admin Console; a manual change in those columns is overwritten the next time that record is recorded.
- **Staff notes:** columns to the right of the record columns are never written (from W on Court Bookings, V on Class Registrations). A sheet from before v7.53 gets its Entry fee column inserted automatically, which moves the notes one column right, and rows may be sorted freely. Rows whose column A isn't a booking or registration reference (`SC-…` / `CL-…`) are left alone.
- **Failures:** a Google problem never fails the admin's action: the booking is already saved and the customer already emailed. The error is logged (website logs and Edge Function logs) with the reference numbers affected. There is no automatic retry, so a missed row is fixed by recording that record again or adding it by hand.
- **Setup:** a Google service account, shared on the spreadsheet as an Editor. Its JSON key (`SERVICE_ACCOUNT_KEY`), `GOOGLE_SHEETS_ID` and `SHEETS_SECRET` are **Supabase Edge Function secrets**; the website only holds the same `SHEETS_SECRET`, and the function only answers calls carrying it. Recording is off when `SHEETS_SECRET` isn't set on the website.
- **Same columns as Export to Excel:** both use one shared definition of the record columns, so the sheet and the Excel file can't drift apart. Access to the sheet stays Restricted because it holds customer personal data.

### Classes & Events (class registration)
- **Class registration is closed by default.** Nothing appears on the Book page until an admin opens registration.
- **Registration Controls layout (v5.96):** the "closed by default" note sits at the top, with the **+ Open registration** button under it; on phones the Export to Excel ⤓ icon sits right beside it, on its right (on wider screens Export stays beside the page title).
- **Open registration** form:
  - **Type** (v6.55): **Class** or **Event** (two-option switch, Class selected to start). Classes are listed under Programs, events under Events on the Programs & Events page (§2). Stored as `classes.kind` (migration `0008_class_kind.sql`; existing rows are classes).
  - Title
  - **Description** (v6.55, optional, up to 300 characters): one or two sentences shown on the Programs & Events page. Stored as `classes.description`.
  - Court
  - Date (picked on a month calendar; each day shows bookings on the chosen court)
  - Start time and End time
  - Registration deadline (date + time)
  - Capacity (participants)
  - Fee per participant (₱)
  - Rentals: offer paddle (pickleball court) or racket (tennis court) rental, or no rentals. If offered: rental fee per item for the whole class, and how many to rent out (defaults to the item's rate and available stock).
- **Checks when opening:**
  - The class time can't have started yet.
  - The deadline must be in the future and before the class starts.
  - Capacity is at least 1, and the fee is 0 or more (0 = free class).
  - The court can't be closed at that time (§7 Closures) or already used by another class.
  - It can't already have court bookings at that time. The form lists their reference numbers so the admin can move them first.
  - If a check fails, the form stays open with the error shown at the top and everything the admin typed kept, so they can fix it and try again.
- **The class court is blocked** for court bookings during the class. The booking page shows those hours as "Class".
- **Status:**
  - **Open**: on the Book page.
  - **Full**: on the Book page but can't be picked.
  - **Closed**: closed by the admin, or the deadline passed. Shown with the reason.
  - **Finished**: the class has started.
  - **Cancelled**

  Registration closes on its own at the deadline or when every slot is taken. It reopens on its own if a slot frees up before the deadline.
- **Actions per class:**
  - **Registrations (n)**: a list with participant, nickname, age, contact, rental, payment and status. Each row has View (full details + proof of payment), **Approve** and **Reject** (reason optional, full refund).
  - **Close registration**: removes the class from the Book page; the class still happens and the court stays blocked.
  - **Reopen registration**: only before the deadline.
  - **Cancel class**: every pending/approved registration is cancelled with a **100% refund**, and each participant is emailed. The court becomes bookable again.
- The class list shows each one's type under its title ("Class · Pickleball Court 1" / "Event · …", v6.55); the Activity Log says "Event registration opened" for events.
- The tab badge counts registrations waiting for review. A banner says whether registration is open (and for how many classes) or closed.
- Upcoming classes are listed first. Past and cancelled classes are in a collapsible list.
- Every open, close, reopen, cancel, approve and reject is recorded in the Activity Log.

### Blacklist Rules (v6.13)
- **Management → Blacklist**: **+ Add to blacklist** opens a form with Full name, Phone number, Email (at least one is required) and an optional Reason (only admins see it). The list shows every person with the date and who added them, can be searched, and each row has **Remove** (asks to confirm). Adding and removing are recorded in the Activity Log.
- **Matching**: a booking request matches a person when **any one** of the details filled in for that person equals the request's: full name (ignoring capital letters, extra spaces, punctuation and accents), phone number (digits only; +63 / 63 is treated as 0, so +63 917 123 4567 = 0917-123-4567) or email (ignoring capital letters).
- **Court Bookings → Requests**: matching requests are taken out of the normal list and shown below it in a separate red-outlined **Blacklisted** group with its own count. Each one shows the customer's phone, a **Blacklisted · <which details matched>** tag (e.g. "Blacklisted · phone, email") and the reason. They can still be viewed, approved or rejected as usual.
- Matching happens whenever the Requests tab is shown, so adding someone also moves their requests that are already waiting, and removing them puts those requests back in the normal list.
- Customers never see the blacklist and can still send requests; nothing changes for them. (Class registrations aren't checked.)

### Equipment Inventory Rules
- Admin sets the total quantity owned for each item (e.g. 10 rackets).
- Availability is counted **per hour**: quantity owned minus quantity in Pending/Approved bookings for that hour.
- If an item is out of stock for the chosen hour, it is greyed out ("Not available for this time").
- Availability is loaded as soon as the details step opens. Until it arrives, items say "Checking availability…" (never "Not available" by mistake).
- Admin can mark items as damaged/out of service to reduce stock.
- **Add / delete items, per hour or per session (v6.05)**: **+ Add item** (top right of the tab) opens a form: name, sport (Tennis or Pickleball), price per item (whole pesos), **Charged: Per hour or Per session**, and how many are owned. In the table every item's name, price, Charged (per hour / per session), owned and out of service can be edited, then saved with one **Save inventory**. **Per hour**: price × quantity × hours booked. **Per session**: price × quantity, charged once per booking however many hours it is. Customers see "₱X per item, per hour" or "₱X per item, per session" on the Details step, and the Booking summary shows per-session items without the hours (e.g. "2 × Ball Hopper (per session)"). Each row has a **Delete** button (asks to confirm): the item is no longer offered to customers or shown in the table, but past bookings, carts, receipts and exports still show its name. The class rental items (Tennis Racket, Pickleball Paddle) show "Can't delete: rented in class registrations" instead of Delete (v6.06; was "Used for classes"), since class registrations rent them; set their owned count to 0 to stop offering them. If a sport has no rental items left, the Details step skips the "Rent equipment?" question. Item names must be unique. Adding and deleting items are recorded in the Activity Log.

---

## 8. Booking Status Lifecycle

```
            (cart hold, 15 min)
  In Cart ───────────────────────► Expired
     │
     │ submit + proof of payment
     ▼
  Pending ──── reject ───► Rejected ──► slot released → Waitlist
     │
     │ approve
     ▼
  Approved ── cancel ───► Cancelled ──► slot released → Waitlist
     │
     └── edit ──► Approved (updated)
```

**Class registrations** use the same statuses without the cart: Submitted → **Pending** → **Approved** or **Rejected** (full refund). Pending/Approved → **Cancelled** (100% refund) if the admin cancels the class.

---

## 9. Waitlist (Recommended Approach)

**Summary:** if a time slot is already taken, the customer can join a first-come, first-served waitlist for it. When that slot frees up (because a booking was rejected, cancelled or moved), the first person in line gets an email with a link that's valid for 2 hours. The link takes them straight into booking with the slot already picked and held for them. If they don't use it in time, the next person gets the email. If nobody takes it, the slot goes back on public sale. This runs on its own, so admins don't have to do anything.  

**When:** a customer wants a date/time slot that is already Pending or Approved.

**Flow:**
1. On a full slot, customer clicks **Join Waitlist** and enters Name, Email, Number, Number of Players.
2. Customer receives a "You're on the waitlist (position #N)" email.
3. When the slot is released (Rejected, Cancelled, or Edited away), the system emails the **first person in line** a **claim link valid for 2 hours**.
4. Claim link drops them straight into the booking flow with the slot pre-filled and held → they pay and submit as normal (status → Pending).
5. If not claimed within 2 hours, the link expires and the **next person** is notified.
6. If nobody claims, the slot returns to normal public availability.

**Rules:**
- First-come, first-served (FIFO) per court + date + time slot
- One waitlist entry per email per slot
- Waitlist entries auto-expire once the slot's start time passes
- Admin can view, manually notify, or remove waitlist entries

**Why this approach:** fair, fully automatic (no admin work), and the time-limited claim prevents a slot sitting empty while waiting on an unresponsive customer.

---

## 10. Email Notifications

| Trigger | Recipient | Content |
|---|---|---|
| Booking submitted | All 5 admins | New pending booking + link to console |
| Booking submitted | Customer | "Received, awaiting approval" + reference # |
| Approved | Customer | Confirmation, details, venue info |
| Rejected | Customer | Reason (if the admin gave one) + full-refund note |
| Cancelled | Customer | Reason + refund note (per §17) |
| Edited | Customer | Old vs new details |
| Joined waitlist | Customer | Position in line |
| Slot available | Waitlisted customer | Claim link (2 hr expiry) |
| Reminder (optional) | Customer | 24 hrs before booking |
| Booking cancelled because a court was closed | Customer | Closure reason, 100% refund, "Book another time" button |
| Waitlisted slot closed | Waitlisted customer | Removed from the waitlist because the court is closed; "Find another time" button |
| Class registration submitted | All 5 admins | New pending class registration + participant details + link to console |
| Class registration submitted | Participant | "Received, awaiting approval" + CL reference # |
| Class registration approved | Participant | "You're in!" + class details |
| Class registration rejected | Participant | Reason (if given) + full-refund note |
| Class cancelled | Each registered participant | Class cancelled + 100% refund |

All emails are sent from **noreply@smashcorner-qc.com**. Every customer email includes "To cancel or reschedule, contact us" and the contact details.

---

## 11. Recommendations / Notes on Current Flow

1. **Order of steps (adopted, see §6):** **Court → Date → Time → Details & Equipment → Cart → Pay**. Choosing court first lets us filter equipment and validate player count.
2. **Player limits:** suggest Tennis 1–4, Pickleball 2–4 (to confirm).
3. **Equipment stock:** managed by admins in the Admin Console (see §7).
4. **Pending blocks the slot:** prevents two customers paying for the same slot.
5. **Reasons:** a reason is **optional when rejecting** and **required when cancelling**. When given, it is included in the customer email.

---

## 12. Decisions & Open Questions

### Decided
- [x] Opening hours: **7:00 AM**; slot length **1 hour** (see §15)
- [x] Rates: dummy court rates per hour + equipment rates per item (see §15)
- [x] Payment methods: BDO, BPI, GCash, Maya, with dummy details (see §16)
- [x] Policy: dummy booking & refund policy (see §17)
- [x] Cancel/reschedule: **admin only**
- [x] Admin accounts: **6** plus the developer account (v7.56), all receive notification emails: **3 super-admins** (everything) + **3 admins** (everything except Reports, v7.57)
- [x] Equipment inventory: entered and managed by admins in the Admin Console
- [x] Customer accounts: **none**, only admins can sign in
- [x] Waitlist claim window: **2 hours**
- [x] Domain: **smashcorner-qc.com**; email sender: **noreply@smashcorner-qc.com**
- [x] Stack: **Next.js** on **Hostinger**, **Supabase** database (see §18)
- [x] Class / event registration: **closed by default**, opened per class by an admin; registrations are paid up front with proof of payment and approved by an admin (see §6, §7)

### Still Open
- [ ] Closing time (dummy: 10:00 PM, last slot 9–10 PM)?
- [ ] Player limits per court (suggested: Tennis 1–4, Pickleball 2–4)?
- [ ] Real rates, real payment account details and final policy wording (replace the dummy values)
- [x] The admins' email addresses and roles (v7.56, §7 Access)
- [ ] The admins' full names (the Admin Accounts list uses the first part of each email for now)
- [x] Admin role details: admins see and use everything except Reports, including Management and Export to Excel (v7.57)
- [ ] Hostinger plan: Node.js web-app hosting (recommended) or VPS (see §18)?
- [ ] Class rentals: in the mockup each class has its own rental count. Should class rentals also come out of the shared Equipment Inventory for those hours?
- [ ] Should class fees count in Reports (§19)? The mockup only reports court bookings. (The monthly report email shows classes in a separate section, v6.21; the Reports page and its KPIs are still court bookings only.)
- [ ] Should admins be able to edit a class after opening registration (e.g. change time or capacity)? The mockup supports close, reopen and cancel only.
- [ ] Is age only for information, or should classes have an age range (e.g. Junior Clinic 7–15) that the form enforces?

---

## 13. Revision Rounds

- **Round 1:** after first full build (design, pages, booking flow) is delivered
- **Round 2:** after Round 1 feedback is applied
- Changes outside agreed scope (new pages, new features) are handled separately

---

## 14. Design & Color Theme

### Brand Palette (v4.19: black dark theme)

All colors are CSS custom properties on `:root` in the mockup (Tailwind theme tokens in the build), so a hex changes in one place.

**Brand colors**

| Token | Hex | Name | Role |
|---|---|---|---|
| `brand-violet` | `#330c65` | Indian Wells Blue Violet | Feature bands (ticker, CTA band, footer), selected states, active tabs. **Never as text on dark.** |
| `brand-lime` | `#bdf86c` | Pickleball Green | Main call to action only (**Book Now**, **Book a Court**, Pay); focus rings; selected-state border |
| `brand-chartreuse` | `#d4d62a` | Smash Corner Yellow Green | Primary-button hover; sparing accent (rating stars, Waitlist/Full badges, Tennis court color) |
| `brand-lavender` | `#b483d2` | Smash Corner Purple | Links, eyebrows, highlighted heading words, secondary buttons, pending states, prices |
| `brand-olive` | `#60744f` | Indian Wells Green | Borders, dividers, icons, large text only (slot borders, stepper progress) |

**Brand color integrity:** brand colors are only ever used at 100% of their exact hex. No opacity/alpha variants, no tints, no darken/lighten or `color-mix()`, no filters or blend modes, and no gradients involving a brand color. Anything that should look darker or subtler uses a neutral token instead.

**Dark neutrals (no color tint)**

| Token | Hex | Role |
|---|---|---|
| `bg` | `#000000` | Page background |
| `surface` | `#121212` | Cards, inputs, calendar cells |
| `surface-raised` | `#1e1e1e` | Modals, drawers, dropdowns, hover states, toasts |
| `border` | `#2e2e2e` | Default subtle borders |
| `text` | `#f5f5f5` | Headings and body text |
| `text-muted` | `#a3a3a3` | Captions, helper text, timestamps |
| `text-disabled` | `#666666` | Unavailable items |
| `error` | `#ff6b6b` | Errors and validation (not a brand color) |

Text on lime, chartreuse and lavender fills is black (`#000`); the primary lime/chartreuse button uses violet text.

Previous themes: `#5800FF` / `#E900FF` / `#FFC600` (v0.2); black / lime / lavender (v0.5 – v4.13); dark violet, olive background (v4.14 – v4.16); light off-white (v4.17); violet-tinted near-black with tinted accents (v4.18).

### Layout & Balance
- **About 70% black, 20% violet and dark neutral surfaces, 10% bright accents.**
- Navbar: `bg` with a 1px `border` bottom line. Hero: plain black; brand color appears only as solid elements (highlighted words, the primary button).
- Violet bands: the ticker strip under the hero and the "Ready to play?" CTA band. Footer: violet.
- Cards and panels: `surface` with `border` borders (court cards keep the lavender badge outline).
- **Never** lime, chartreuse or lavender as large backgrounds. Photo placeholders use `surface-raised` (or solid violet) with solid accent line art.
- **Court images (v6.64; retired v7.13, the layout image files were removed and the Book court picker and cart now use the court photos, see below):** Tennis Court 1, Pickleball Court 1 and Pickleball Court 2 show the client's court layout images (`public/images/courts/t1.png`, `p1.png`, `p2.png`, picked by court id) instead of placeholder art, on the Book page's court picker and the cart (and on the court cards until v7.10, see "Court photos" below). Each image is shown **whole** (never cropped), centred in a box with the **tennis image's shape** (462 × 482; v6.67, was 2:3 portrait in v6.65–v6.66 and the 4:3 placeholder box before; the cart thumbnails use the same shape), so **all three images are the same height**: the tennis image fills its box exactly, and the taller pickleball images are scaled to that height, narrower, with **blank** space at their sides (v6.66: the card's own dark background shows through; v6.64–v6.65 filled it with the images' green `#4acc5f`). The two pickleball images are uniform: same size (380 × 700) and the same layout in the same position, only the "Court 1" / "Court 2" label differs. A court with no image (e.g. one added later in the admin) keeps the placeholder art.
- **Court photos (v7.10):** each court card (Home "Our Courts" and the Courts page) has a **photo carousel of 3 photos per court** in place of the layout image: one 4:3 photo at a time, filling the frame (cropped), with round **‹ / ›** arrow buttons on its left and right edges (dark translucent, lavender on hover; they wrap round from the last photo to the first), three **dots** at the bottom centre showing which photo is up, and **swipe** left/right on touch screens; the photos change with the "Court photo change" animation (§4, v7.11; a plain 0.35 s sideways slide in v7.10). **Photo files:** put them in `public/images/courts/photos/`, named `<court id>-<1, 2 or 3>.<jpg, jpeg, png, webp or avif>`, e.g. `t1-1.jpg`, `t1-2.jpg`, `t1-3.jpg`, `p1-1.jpg` … `p2-3.jpg` (court ids: `t1` Tennis Court 1, `p1` Pickleball Court 1, `p2` Pickleball Court 2). No code change is needed: the server checks which files exist, and any slot without a file shows the court's **"Photo placeholder"** art (the tag moves to the top left so it doesn't clash with the dots). For now all 9 slots are placeholders. In development a new file shows on the next page load; on the live site after the next deploy. The mockup shows the same carousel with placeholders only.
- **Phone held sideways (landscape, v7.06):** on screens 540 px tall or less in landscape, the header slims to 56 px; the home hero drops its fill-the-first-screen spacing (headline smaller, capped at 8.5% of the screen height, with a 14 px gap to the booking card) so the headline and booking card fit on one screen; page titles are capped at 12% of the screen height and page tops use less padding; the ticker uses smaller text; court cards (and other 3-up grids) go 3 across from 600 px wide so a court map isn't taller than the screen; gallery sections may shrink to 300 px tall. Portrait phones and desktops are unchanged.
- **Lime discipline:** at most one or two lime elements per viewport. Per-card "Book this court" buttons are secondary (lavender outline); active tabs/nav use violet, not lime.

### Text Colors
- Headings and body: `text`. Captions/helper: `text-muted`.
- Highlighted heading words, eyebrows, small callouts: lavender (lime is kept for actions).
- On violet bands: `text` for body, lavender or lime for highlights.

### Buttons
- **Primary:** lime background, violet text; hover chartreuse.
- **Secondary (`.btn-ghost`):** transparent, lavender border and text; hover solid lavender with black text. **Section-title buttons** ("Court details", "Full gallery", i.e. `.btn-ghost` in a section heading, which sit on the background photo; v6.86): no fill, a 2 px black (`#050505`) outline and black text; on hover they fill solid lavender with black text and the border trace draws in black. **On phones (below 700 px, v6.97)** they keep the normal lavender outline and lavender text instead. (v6.85 briefly made every secondary button solid black with white text.)
- **Disabled:** `surface-raised` background, `text-disabled` text (no opacity).
- **Ghost/tertiary** (`.btn-text`): text color, underlined; hover `surface-raised`.
- **Focus:** 2px lime outline with offset. Clipped-corner buttons use an inset 2px lime ring + `bg` gap ring instead, because `clip-path` cuts off an outer outline.

### Booking Calendar / Time Slots
| State | Look |
|---|---|
| Available | `surface`, olive border, `text` |
| Hover (available) | `surface-raised`, lavender border |
| Selected (day, start, range) | violet background, 2px lime border, `text` (lime sub-label) |
| Pending / in cart / held | `surface`, lavender border and text |
| Booked / unavailable / past | `surface`, dashed `border` border, `text-disabled`, struck-through, not clickable (no opacity) |
| Full (waitlist) | `surface` with dashed olive border; count in error red |
| Errors | error red for text, borders, icons |

Admin calendar court colors (`surface-raised` event + solid colored left bar + colored text): Tennis 1 chartreuse, Pickleball 1 lime, Pickleball 2 lavender.

### Other Components
- **Tags/badges:** solid accent with black text, solid violet with `text`, or outlined (transparent, accent border and text).
- **Inputs:** `surface`, `border` border, `text`; on focus lavender border + lime focus ring.
- **Dividers/icons:** `border` or olive; feature icons alternate lavender / olive.
- **Links:** lavender, underlined on hover.
- **Charts:** single series in lavender; hover `text`.
- **Arrows:** every arrow is the same thick arrowhead (a chevron with no shaft, heavy stroke, square ends) in the current text color, rotated for left/right/up/down. Used for link and caption arrows, Back/Next/Previous buttons, month and day navigation, dropdown carets, KPI up/down trend markers and the Demo bar tab. No arrow characters (→ ← ‹ › ▾ ▲ ▼).
- **Email previews** stay on white "paper" (they mimic a real email).

### Accessibility: Contrast Rules (WCAG AA)

| Combination | Ratio | Use |
|---|---|---|
| `text` on `bg` | ~19:1 | ✅ |
| Lime on `bg` | ~17:1 | ✅ |
| Black on lime / chartreuse / lavender | ~17 / 13 / 7:1 | ✅ Badges, secondary hover |
| Violet on chartreuse | ~10:1 | ✅ Primary button hover |
| White on olive | ~5:1 | ✅ |
| Chartreuse on `bg` | ~13:1 | ✅ |
| `text-muted` on `bg`/`surface` | ~7–8:1 | ✅ |
| Error red on `bg` | ~7.5:1 | ✅ |
| Lavender on `bg` | ~7:1 | ✅ |
| Off-white on violet | ~15:1 | ✅ |
| Lime on violet / violet on lime | ~12:1 | ✅ |
| Lavender on violet | ~5:1 | ✅ |
| Violet text on `bg`/`surface` | ~1.4:1 | ❌ Never |
| Olive for body/small text on black | ~4:1 | ❌ Borders, icons, large text only |
| White text on lime / chartreuse / lavender | — | ❌ Never |
| Tinted, transparent or gradient brand colors | — | ❌ Never |
| Lime and chartreuse as large adjacent blocks | — | ❌ Never |

### Usage Guidelines
- **Tab icon and navbar logo (v6.68):** the browser tab icon (favicon) is the Smash Corner badge, white on black (`src/app/icon.png`, 512 px; `src/app/apple-icon.png`, 180 px, for phone home screens), on every page including the admin. The public site's header logo beside "SMASH CORNER" is the same badge (`public/images/smash-corner-webtablogo.svg`, drawn in the header's text colour, 38 × 34 px) instead of the old lavender/lime square mark. The footer and admin sidebar still use the old mark.
- **Logo-inspired styling:** lavender outer borders on featured cards (like the logo badge) and **one clipped corner** on cards and buttons.
- **Animations:** *(paused for now, see §4)* lavender glow/outline on hover, CTA micro-bounce, ball-bounce loader on booking steps.
- The logo itself keeps its own colors (`#BB9AD0`, `#050505`, `#E0DE29`).

### Admin Console Status Colors
| Status | Color |
|---|---|
| Pending | Solid lavender, black text |
| Approved / Claimed | Solid lime, black text |
| Open | Lime outline + lime text |
| Waitlist | Solid chartreuse, black text |
| Full | Chartreuse outline + chartreuse text |
| Rejected / Cancelled | Error-red outline + error text |
| Notified | Violet with lavender outline and text |
| Edited | Outline badge |

### Logo Reference

The badge logo is used in the **splash screen** (§4), animated. The header and footer still use a text wordmark placeholder ("SMASH CORNER" in the heading font, lime on black).

**What the logo shows:**
- **Shape language:** a rounded badge with one cut corner (the "corner" in SmashCorner), thick black outline, lavender outer border, a bold check/swoosh and a ball.
- **Colors:** lime yellow, soft lavender and black. The site palette is now the designer palette above; the logo keeps its own colors.

### Mobile navigation
**Rule: no navigation bar ever scrolls sideways on a phone.** Any nav that would not fit collapses into a **hamburger menu** instead: a full-width ☰ button showing the current page or tab (plus its count, if any) that opens a dropdown list. Tapping an item, tapping outside or pressing Escape closes it.

| Navigation | Desktop | Phone |
|---|---|---|
| Public site header | Links in the header | ☰ hamburger icon button (three lines, no "Menu" text; screen-reader label "Menu") below 1100 px. It turns into an ✕ while open, and the links open in a full-screen panel under the header bar (v5.15), starting at the top, just below the bar (vertical centering tried in v5.52, reverted v5.53). **Cart and Book Now are inside the menu** (v5.17; v5.14–v5.16 kept a shortened "Book" button and the cart icon in the header bar): the bar shows only the logo and ☰. In the menu, after the page links, comes one row: the lime **Book Now** button filling the row, and a square **shopping-bag cart button** on its **right** (v5.21; it was on the left in v5.19–v5.20; no "Cart" text since v5.19; item-count badge when not empty; screen-reader label "Cart, 2 items"). While the menu is closed, the ☰ shows a small lime badge with the cart count when the cart isn't empty (screen-reader label "Menu, cart has 2 items"). |
| Admin sidebar (sections) | Left sidebar, always in view (stays put while the page scrolls) | Logo + ☰ hamburger in a sticky top bar (below 860 px), opening a full-screen menu with the same design and animation as the public site's phone menu (v5.69); the menu also holds signed-in admin, View site, Sign out |
| Admin section tabs (e.g. Pending / Approved / …) | Tab bar on one line, sized so every tab fits at common desktop widths; if a narrow window can't fit them, only a thin sideways scrollbar appears (never a vertical one) | Dropdown (below 700 px): a small right-aligned button with the current tab's name and ▾ (v5.80; was a full-width "☰ Tab (count) ▾" button); the list of tabs with counts opens under it. Court Bookings', Classes & Events' and Management's dropdowns are on the left, with a black button and lavender outline (Court Bookings v5.82, was a 4 × 2 grid of tab buttons in v5.81; Classes & Events v5.95; Management v5.97); the tab list unrolls open and rolls shut (v5.82) |
| Gallery section tabs | — | Removed in v6.52 (the Gallery has no sections); photos are 2 columns below 640 px |

Small sets of buttons that already fit, like the Book page's Court booking / Class switch, stay as they are.

### Typography

| Use | Font | Notes |
|---|---|---|
| Headings / display | **Monument Extended**: Ultrabold for H1/hero, Bold for H2–H3. ALL CAPS | Matches the extra-wide "SMASH CORNER" lettering |
| Body text, forms, UI | **Lexend Deca**: Regular (400) for body, Medium/SemiBold (500–600) for labels, buttons, nav, badges | Clean and very readable; used for everything that isn't a heading |

**Font loading:**
- **Lexend Deca:** free on Google Fonts.
- **Monument Extended:** by Pangram Pangram, **not on Google Fonts**. Self-host the font files (`.woff2`) with the site. Its free version is for personal use only, so a **commercial license is needed** for the live business site.
- Fallback stack for headings while it loads: `"Monument Extended", "Lexend Deca", sans-serif`.
- **Current build:** the licensed `.woff2` files are not in the project yet, so the site does not request them (no 404s) and headings use **Unbounded** (Google Fonts) as the stand-in. When the licence is bought: add `MonumentExtended-Ultrabold.woff2` and `MonumentExtended-Bold.woff2` to `public/fonts`, restore the `@font-face` rules in `globals.css` and put "Monument Extended" first in `--display`.

**Usage notes:**
- Monument Extended is very wide. Keep headings short and reduce sizes on mobile so words don't overflow.
- Don't use Monument Extended for paragraphs, form fields or small text.

### Open Design Questions
- [x] Brand colors: resolved in v4.14. The site now uses the designer palette (§14); the logo SVG keeps its own colors (`#E0DE29`, `#BB9AD0`, `#050505`).
- [ ] Monument Extended commercial license: purchased, or does the client already own one?
- [ ] FullCalendar Scheduler commercial license (needed for the per-court Day view): purchase, or build a custom per-court day grid instead?
- [ ] Dark-only site, or a light mode too?

---

## 15. Opening Hours & Rates (Dummy)

> All values below are **placeholders** for development. Replace them with real values before launch.

### Hours
- **Opens:** 7:00 AM daily
- **Closes:** 10:00 PM (dummy, to confirm)
- **Slot length:** 1 hour, so 15 slots per court per day (7–8 AM … 9–10 PM)
- Timezone: **Asia/Manila (PHT)**
- **Date format: mm/dd/yyyy everywhere** (booking pages, cart, emails, admin console, reports, calendar titles), e.g. 10/31/2026. Long form adds the weekday: Saturday, 10/31/2026. Timestamps: 10/31/2026 3:05 PM. Chart axis labels use mm/dd to save space.
- Native date pickers (the browser's built-in date fields in forms) display in the visitor's own browser/OS format. If they must also show mm/dd/yyyy for every visitor, replace them with a custom date picker in the build.

### Court Rates (per hour)
| Court | Rate |
|---|---|
| Tennis Court 1 | ₱1,100 / hour |
| Pickleball Court 1 | ₱700 / hour |
| Pickleball Court 2 | ₱700 / hour |

### Entry Fee (v7.53)
- **₱100 for each player, once per court booking**, however many hours it is. Two bookings in one cart each have their own entry fees. Classes and events have no entry fee.
- It has its own line in the booking summary (₱100 × players) and updates as the number of players changes. **Number of players starts blank (v7.54)** in step 4, so the customer enters it; until then the line reads "Entry fee: ₱100 per player" with no amount, and Add to cart asks for the number. A waitlist claim keeps the number given when applying. It is also shown on the court cards, in the cart, on the admin booking card and in the booking emails, and has its own column in the Excel export, monthly report and Google Sheet.
- Editing a confirmed booking recalculates it from the new number of players. Free-hour loyalty rewards take off the court fee only; promo codes and % / fixed rewards apply to the whole total.
- **Build:** `ENTRY_FEE` in `supabase/functions/_shared/site.ts`; the amount charged is saved as `entry_fee` on the hold and booking. Migration `0012_entry_fee.sql` adds it and sets the court rates; run it before deploying the website. Bookings made before it keep their price unless edited.

### Equipment Rental (per item, per hour or per session; starting set, admin-editable v6.05)
| Item | Rate | Available for |
|---|---|---|
| Tennis Racket | ₱150 / item / hour | Tennis |
| Pickleball Paddle | ₱100 / item / hour | Pickleball |
| Tennis Balls (can of 3) | ₱80 / item / hour | Tennis |
| Pickleball Ball | ₱30 / item / hour | Pickleball |

**Price example:** Pickleball Court 1, 2 hours, 4 players, 4 paddles, 2 balls
= (₱700 × 2) + (₱100 × 4 players) + (₱100 × 4 × 2) + (₱30 × 2 × 2) = ₱1,400 + ₱400 + ₱800 + ₱120 = **₱2,720**

If an item is set to **per session** (v6.05), its price is charged once per booking: e.g. a ₱50 per-session item × 2 on a 3-hour booking = ₱100.

---

## 16. Payment Methods (Dummy starting set, admin-editable)

> Account names and numbers below are **fake placeholders**.

| Method | Account Name | Account Number | Extra |
|---|---|---|---|
| BDO | Smash Corner QC (dummy) | 0000-0000-0000 | Bank transfer / InstaPay |
| BPI | Smash Corner QC (dummy) | 0000-0000-00 | Bank transfer / InstaPay |
| GCash | Smash Corner QC (dummy) | 0917-000-0000 | QR code (placeholder image) |
| Maya | Smash Corner QC (dummy) | 0918-000-0000 | QR code (placeholder image) |

**Managed by admins:** the methods above are only the starting set. In the Admin Console → **Payment Methods**, admins can:
- **Add** or **Edit** a method: **Name** (e.g. GCash), **Details** (free text shown to customers, e.g. account name, account number, instructions; line breaks kept) and an optional **QR code image** upload (PNG/JPG/WebP, max 5 MB; replace or remove anytime)
- **Show / Hide** a method on the Pay page without deleting it
- **Reorder** methods by **dragging** a payment method card up or down (on phones, drag the ⠿ handle; keyboard users focus the handle and press ↑ / ↓). Customers see them in this order. Each reorder is logged with the old and new order.
- **Delete** a method, after confirming ("Delete GCash? …"). Customers stop seeing it; past bookings paid with it still show its name
- Every change is recorded in the Activity Log

**Customer steps on the Pay page:**
1. Choose a method; its details and QR code (if uploaded) are shown, with a "Copy details" button.
2. Pay the exact total shown in the cart.
3. Upload a screenshot/photo of the receipt (JPG, PNG or PDF, max 5 MB) and enter the payment reference number.
4. Submit → status becomes **Pending** until an admin checks the payment.

---

## 17. House Rules + Booking & Refund Rules

### House Rules (the `/policy` page, v7.55)
> Supplied by the client; replaces the draft booking & refund policy on the page. Must be accepted at checkout and class registration; linked from the footer, Contact and Terms. The document's signature fields are left out, so section 12 drops "By signing below," and says a parent or guardian must also "agree". The rules sit on one black card so they read clearly over the background photo.

**1.0 General Rules**
- Reserve courts in advance. Walk-In play is allowed only on unreserved courts.
- Play ends promptly at the scheduled time so the next group can start on time.
- Be courteous, respect other players, and use polite language at all times.
- Smoking, vaping, alcohol, and illegal substances are not permitted on or near the courts.
- Pets are not allowed in the court area, except service animals.

**2.0 Court Reservations and Time Limits**
- A court play is limited to 1 hour.
- Players must check in before using a reserved court.
- Repeated no-shows may result in loss of booking privileges.
- Court time must not be sold or sublet. Lessons and clinics require prior approval from management.

**3.0 Attire and Equipment**
- Wear non-marking tennis or court shoes. Running shoes with heavy treads, cleats, and street shoes are not allowed.
- Appropriate sports attire is required. Shirts must be worn at all times.
- Use only tennis balls on tennis courts and pickleballs on pickleball courts.
- Keep bags, bottles, and equipment off the playing surface and behind the baseline or fence.
- Only water or sports drinks are allowed on court. Glass containers are prohibited.

**4.0 Tennis Court Rules**
- Allow play to finish before crossing behind or between courts. Wait until the point ends.
- Return stray balls promptly and politely. Call "ball on court" to stop play if needed.
- Make line calls honestly: if the ball is in doubt, it is good for your opponent.
- Keep noise to a reasonable level during points.
- Do not hit tennis balls against fences, walls, or nets.
- Do not drag or lean on nets. Report damage to staff.

**5.0 Pickleball Court Rules**
- Use only approved pickleball paddles and outdoor or indoor balls suited to the surface.
- Call the score before each serve and stay out of the non-volley zone unless the ball has bounced.
- Keep play and conversations at a considerate volume, especially during peak hours.
- Do not set up or move portable nets without permission.

**6.0 Safety**
- Warm up and stay hydrated. Stop play if you feel unwell.
- Stop play when the surface is wet or slippery.
- Report injuries, hazards, or damaged equipment to staff immediately.
- Keep walkways, gates, and emergency exits clear.
- Children under 12 who will play must be supervised by an adult at all times. Children who are not playing should stay out of the courts.

**7.0 Care of Facilities**
- Put trash and used balls in the proper bins.
- Close gates after entering or leaving.
- Turn off lights if you are the last to leave, when applicable.
- Players are responsible for any damage they cause.

**8.0 Equipment Rentals**
- Rackets, paddles, and balls are available for rent at the front desk, subject to availability.
- Renters must present a valid ID, which will be held until the equipment is returned.
- Rental fees are payable before use. Rates are posted at the website and front desk.
- Equipment must be returned immediately after play, in the same condition it was issued.
- Renters are responsible for lost, damaged, or broken equipment and will be charged the replacement or repair cost.
- Rented equipment may be used only on the courts and may not be taken out of the facility.

**9.0 Private Events, Tournaments and Other Celebrations**
- Courts may be reserved for private events, tournaments, and celebrations only with prior written approval from management.
- Requests must be submitted at least 7 days before the event, stating the date, time, number of guests, and the courts needed.
- An event deposit and applicable fees must be paid to confirm the booking. Rates are available from management.
- The organizer is responsible for the conduct of all participants and guests and must ensure that these House Rules are followed.
- Decorations, banners, sound systems, and food and beverage setups require advance approval and must not damage the courts, nets, or fences.
- Events must end at the approved time. The organizer must leave the area clean and clear of trash and decorations.
- Management may cancel, reschedule, or limit an event in the event of bad weather or unsafe conditions, or if these rules are violated.

**10.0 Liability**
- All players, guests, and spectators use the courts and facilities at their own risk.
- Tennis and pickleball involve a risk of injury. By playing, participants accept this risk and confirm that they are physically fit to play.
- The facility, its management, and its staff are not liable for any injury, accident, illness, or death arising from the use of the courts, except where required by law.
- The facility is not responsible for lost, stolen, or damaged personal belongings. Please keep valuables with you.
- Players are liable for any damage to property or injury to others caused by their negligence or misconduct.
- Parents or guardians are responsible for their children and for any liability arising from their actions.
- Organizers of private events and tournaments are responsible for the safety and conduct of their participants and guests.

**11.0 Enforcement**
Staff may ask any player who breaks these rules to leave the court. Repeated or serious violations may lead to a warning, suspension of court privileges, or removal of membership.
Please direct questions or concerns to the facility staff. Management reserves the right to modify, reschedule or cancel reservations in the event of bad weather, calamity or any conditions deemed unsafe to play.

**12.0 Player Waiver and Acknowledgment**
I confirm that I have read, understood, and agree to follow the House Rules of Smash Corner QC. I further acknowledge and agree that:
- I am physically fit to play tennis or pickleball and voluntarily participate at my own risk.
- I understand that these sports carry a risk of injury, and I accept full responsibility for any injury, loss, or damage that I may suffer while using the facility, except where the law provides otherwise.
- I release the facility, its management, and its staff from liability arising from my use of the courts, equipment, and premises.
- I will be responsible for any damage or injury caused by my negligence or misconduct, including that of any minor under my care.
- I understand that violation of the House Rules may result in a warning, suspension of court privileges, or removal from the premises.

For players under 18 years old, a parent or legal guardian must also agree.

### Booking & refund rules (still followed by the system)
> No longer on the policy page (v7.55). The refund percentages are in the FAQ.

**Bookings**
1. A booking is only confirmed once an admin approves it. You will receive a confirmation email.
2. Items in the cart are held for 15 minutes. Unpaid holds are released automatically.
3. Pay the exact amount shown and upload a clear proof of payment. Bookings with invalid or unclear proof may be rejected.
4. Admins review bookings within 24 hours (usually much sooner).

**Cancellations & Rescheduling**
5. Customers cannot cancel or reschedule online. Please contact us; an admin will make the change.
6. Rescheduling is free once per booking if requested **at least 24 hours** before the start time, subject to availability.
7. Refunds for cancellations requested by the customer:
   - **48 hours or more** before start: 100% refund
   - **24–48 hours** before start: 50% refund
   - **Less than 24 hours** or no-show: no refund
8. If Smash Corner cancels (maintenance, weather, emergencies), you get a full refund or a free reschedule.
9. Rejected bookings are refunded in full within 3–5 business days, to the original payment method.

---

## 18. Tech Stack & Hosting

**Decided:** **Next.js** on **Hostinger**, **Supabase** for the database. Domain **smashcorner-qc.com**.

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js** (App Router) + **TypeScript** | Decided; SEO-friendly server rendering, pages + API in one project |
| Styling | **Tailwind CSS** | Fast to build the custom dark theme (brand tokens in the Tailwind config) |
| Animations | **Framer Motion** | Scroll-reveal, page transitions, stepper animations; supports reduced motion. *Not needed while animations are paused (§4); the splash has no dependencies* |
| Database | **Supabase (PostgreSQL)**, accessed with `@supabase/supabase-js` / `@supabase/ssr` | Decided; bookings, slots, waitlist, inventory, admins, activity log |
| Auth (admins and, from Phase 2, customers) | **Clerk**, Core 3 SDK (`@clerk/nextjs` 7, `@clerk/ui` for the dark theme, `@clerk/backend` for scripts; v7.19). Admins sign in at /admin/sign-in with an emailed code; there is no admin sign-up, an existing admin adds admins (Admin Accounts), which creates their login. Customers sign up on the website (/sign-up, §21.1). Console access and role (`super_admin` or `admin`) come from the `admins` table in Supabase (verified email → role), checked on every request | One login system for both; a customer account can never open the console |
| Data security | **Row Level Security (RLS)** on every table | Public visitors can only see availability and create bookings; only signed-in admins can read customer data |
| File uploads (proof of payment) | **Supabase Storage**, **private** bucket; admins view receipts through short-lived signed links | Payment receipts contain personal data and are never public |
| Classes & registrations | **Supabase Postgres** | `classes` table (title, court, date, start, end, deadline, capacity, fee, rental_fee, rental_qty, status) and `class_registrations` table (class_id, ref, full_name, nickname, age, email, phone, rent, method, pay_ref, proof_path, total, status, reason). Proofs go in the same private receipts bucket. Capacity is checked inside a transaction so two people can't take the last slot |
| Payment method QR codes | **Supabase Storage**, separate **public** bucket (QR codes are meant to be shown to customers); uploaded by admins in Payment Methods | Name and details are stored in a `payment_methods` table (name, details, qr_url, active, sort_order, deleted) |
| Double-booking protection | Database unique constraint on court + date + time for active bookings | Two customers can never hold the same slot, even if they click at the same moment |
| Scheduled jobs | **Supabase `pg_cron`** + **Supabase Edge Functions** (v6.22) | **Every minute:** calls the `tick` **Edge Function**: expires 15-minute cart holds and 2-hour waitlist claims (and waitlist entries whose slot has started), sends the next waitlist email, expires court requests and class registrations not paid within 24 hours (customer emailed, hours released), sends the 24-hour reminders. Each job runs on its own, so one failing doesn't stop the others. Nothing scheduled runs in the website app. **1st of the month, 8:00 AM Manila:** calls the `monthly-report` **Supabase Edge Function**, which emails super-admins last month's report (§19). (Google Sheets is not a scheduled job: the `record-to-sheets` Edge Function is called when a record changes, §7) |
| Admin calendar | **FullCalendar** via `@fullcalendar/react` with the daygrid, timegrid, list and interaction plugins, **plus FullCalendar Scheduler** (`@fullcalendar/resource-timegrid`) for the per-court Day view | Month/week/list views of all bookings; Day view uses courts as resources (one column each). **Scheduler is a premium add-on: a paid commercial licence key is required for the live site.** The mockup uses the free non-commercial evaluation key. |
| Forms & validation | **React Hook Form** + **Zod** | Same validation rules in the browser and on the server |
| Email | **Nodemailer** via Hostinger SMTP from `noreply@smashcorner-qc.com` + **React Email** templates. Supabase Auth's password-reset emails also use this SMTP. | One sender address for everything; set up SPF, DKIM and DMARC so emails don't land in spam |
| Fonts | Lexend Deca (Google Fonts via `next/font`), Monument Extended (self-hosted via `next/font/local`) | See §14 |
| SEO | Next.js Metadata API, `sitemap.ts`, `robots.ts`, JSON-LD | See §5 |

### Supabase Setup Notes
- **Region:** Southeast Asia (Singapore), the closest to Quezon City, for faster loading.
- **Plan:** the Free plan is fine for development. **Use the Pro plan for the live site**: free projects pause after a period of inactivity and have limited backups.
- **Keys:** the `service_role` key stays on the server only (environment variables), never in the browser.
- **Projects:** a separate Supabase project for staging and for production.

### Hosting: Hostinger
Supabase now handles the database, file storage, login and scheduled jobs, so Hostinger only needs to **run the Next.js app**. That makes both options workable:

| Option | Pros | Cons |
|---|---|---|
| **Hostinger Node.js web-app hosting** (Business/Cloud plans), recommended | Simpler: deploy from GitHub, SSL and domain managed for you | Less control; verify Next.js support on the chosen plan at purchase |
| **Hostinger VPS** (e.g. KVM 2) | Full control (Node.js + PM2 + Nginx + Let's Encrypt) | You manage server updates and security yourself |

**Recommendation:** start with **Node.js web-app hosting**; move to a VPS only if you hit its limits.

### Environments
- **Local** (development) → **Staging** (e.g. `staging.smashcorner-qc.com`, for client revisions) → **Production** (`smashcorner-qc.com`)
- Each environment has its own Supabase project.

### Testing
- `npm run test:db`: booking SQL in PGlite. `npm run test:e2e`: booking, payment, waitlist and class flows against the Supabase project, no browser. It pays with the first payment method currently shown to customers (not a fixed name such as GCash), and stops with a clear message if every method is hidden or deleted.
- **Phone testing over VS Code port forwarding** (v5.67): in development only, `next.config.ts` trusts `*.devtunnels.ms` (`allowedDevOrigins`) and lets server actions through when the tunnel's address and `localhost:3000` disagree (server actions `allowedOrigins`: `localhost:3000`, `*.devtunnels.ms`; fixed v5.68 — the tunnel rewrites the browser's Origin to `localhost:3000` while forwarding the tunnel address as the host). Without it, server actions from the phone (e.g. admin **Sign out**) fail with "Invalid Server Actions request". Production builds don't trust any extra origins.
- **Browser testing: Playwright CLI** (`@playwright/cli`, installed globally). Claude Code drives a real browser against `npm run dev` using the project skill in `.claude/skills/playwright-cli`. Test runs cover the public pages, court booking (cart → request → done), class registration, admin approval → customer payment → verify, and edge cases (bad pay links, empty cart, signed-out admin).
- Browser test bookings use `e2e.ui.*@example.com` emails. `npm run test:cleanup` deletes them. Admin sign-in for tests is done by hand once and saved as a local storage state, never committed.

---

## 19. Reports (Admin Analytics)

A **Reports** tab in the Admin Console, **visible to super-admins only** (§7 Access). Super-admins pick a date range (Last 7 days, Last 30 days, Month to date, Next 14 days, or **Custom**) and a court (All or one court). Every KPI shows the change versus the previous period of the same length.

**Custom range (v6.14, v6.15):** the **Custom** chip opens From and To date boxes **instantly, without loading anything**, pre-filled with the dates currently shown. The report keeps showing its current data until **Apply** is clicked, and then the whole page updates. Picking a preset instead closes the boxes. Past and future dates are both allowed, and a single day works. If From is after To, the two dates are swapped. A custom range covers at most **366 days** (the chart draws one bar per day); a longer range is shortened from the From date and a note says so. The chosen dates and court stay in the page link, so a custom view can be bookmarked or shared with another super-admin.

**Custom opening animation (v6.17, GSAP):** clicking **Custom** slides the date row open, pushing the report down smoothly, while From, To and Apply fade up one after another (about 0.5 s). It plays only when Custom is clicked, not when a page opens on a custom range or after Apply. Reduced motion shows the row straight away.

**Filter loading (v6.16):** clicking a date range or court highlights it instantly. The data then loads, with a shimmering **skeleton** shaped like the report (date line, KPI cards, daily chart, utilization and busiest-hours bars, per-court table) in its place until the new figures arrive. **Custom** loads nothing until **Apply** is clicked, then shows the same skeleton. Clicking the filter that is already showing does nothing.

**Card look (v5.94):** KPI cards are plain, like the Dashboard stat cards: a thin border all round, no colored (olive-green) top edge.

### KPIs

| KPI | Formula |
|---|---|
| **Total Revenue** | Sum of payments for **approved + cancelled** bookings, before refunds. Pending and rejected are excluded. |
| **Net Revenue** | Total Revenue − refunds paid on cancellations |
| **Total Bookings** | Approved + cancelled + pending bookings (rejected excluded) |
| **Court Utilization %** | Booked court-hours (approved) ÷ available court-hours × 100 |
| **Cancellation Rate** | Cancelled ÷ (approved + cancelled) × 100 |
| **Average Booking Value** | Total Revenue ÷ (approved + cancelled bookings) |
| **Revenue per Available Court-Hour** | Net Revenue ÷ available court-hours |
| **Revenue per Occupied Court-Hour** | Net Revenue ÷ booked (approved) court-hours |

**KPI number animation (GSAP):** when the cards come into view, money and percentages count up from 0 to their value (`countUp`, 2 s, eases out; money with thousands separators at any size, e.g. ₱0 → ₱12,345,678; percentages to one decimal). **Total Bookings** rolls like an odometer instead: each digit's 0–9 strip slides to its place (`digitRoll`, 1.5 s). Changing the date range or court counts or rolls on from the previous numbers. The final value is what screen readers hear and it reserves the card width, so nothing shifts while counting; the number shrinks with a narrow card so 7–8 digit amounts stay on one line. Reduced motion shows the final numbers straight away.

**Definitions**
- Bookings count toward the period by **play date** (not the date they were submitted).
- **Available court-hours** = number of courts × 15 open hours (7 AM–10 PM) × days, **minus hours closed in Closures** (see §7).
- Revenue includes court fees, entry fees **and** equipment rental.

### Charts
- **Net revenue by day:** column chart, with a tooltip per day showing net, total, refunds, bookings and court-hours. Date labels stay small text however wide the chart is, and the first and last labels are kept inside the chart edges. When the chart scrolls into view, all bars grow up from the baseline together (GSAP `barChartGrow`, 2 s, no stagger, `power2.inOut` easing: starts slow, speeds up, then settles); with reduced motion they appear at full height straight away. **Click a bar** (or focus it and press Enter) to open that day's details under the chart: net revenue, total revenue, refunds, bookings, court-hours used and utilization, then every booking that day (ref linking to the booking, court, time, customer, total, status). The chosen bar is highlighted; click it again, press Esc or × to close. **Click animation (GSAP):** the clicked bar springs (a quick squash and bounce from its base); the panel slides open while the figure cards and booking rows fade up one after another, and slides shut when closed. Picking another day while the panel is open only replays the fade-up. Reduced motion turns these off
- **Utilization by court:** horizontal bars per court
- **Busiest hours:** utilization % for each hour of the day, with the peak hour called out (or "No confirmed bookings in this range." when there are none)
- **By court:** table with every KPI per court plus an all-courts total (this also serves as the accessible table view of the charts)

### Monthly report email (v6.21)
On the **1st of every month at 8:00 AM** (Manila time), every **super-admin** is emailed the report for the **previous calendar month** (e.g. on December 1, the November report).

- **Recipients:** every account in Admin Accounts with the super-admin role, one email each. Admins without the super-admin role don't get it. Adding or removing a super-admin changes who gets the next one automatically.
- **Court bookings:** the 8 KPIs above for the whole month, all courts, each compared with the **month before** (▲/▼ and the % change; "new" when the month before was zero; "—" when both are zero). Same rules and numbers as the Reports page for that month (by play date, closures subtracted).
- **Classes & events (separate section):** confirmed registrations, class revenue (approved + cancelled with a refund, before refunds), refunds and net class revenue, for classes held that month, each compared with the month before. These are **not** added to the court KPIs.
- **Link:** an "Open Reports for <month>" button opens the Reports page already set to that month (Custom range).
- **Excel attachment:** one workbook, `smashcorner_monthly-report_YYYY-MM.xlsx`, with that month's **confirmed (approved) records only**: a Court bookings sheet (by booking date), a Class registrations sheet (by class date) and a Summary sheet. Same columns and formats as Export to Excel. The email reminds super-admins it holds customer personal data.
- **Empty month:** the email is still sent, showing zeros, with no attachment (the email says so).
- **Activity Log:** each send is logged as "Monthly report sent" (System), with the month as the reference and the recipients in the note. A month already in the log is not sent again, so a repeated or retried call can't email twice.
- **How it runs:** the `monthly-report` **Supabase Edge Function**, called by its own `pg_cron` job (`0 0 1 * *` UTC = 8:00 AM Manila). The KPI maths is one shared file used by both the Reports page and the function, so the email can't drift from the page. The function can also be called by hand for a given month (`{"month": "2026-10"}`), and with `"force": true` to send a month again.

### Implementation notes
- Computed in Supabase with SQL views or RPC functions, so the numbers come from one source of truth.
- Charts are a single series in brand lavender. The brand colors don't pass the colorblind-safety check as a three-color set, so courts are identified by labels, not colors.
- Optional later: CSV export of the table.

---

## 20. Mockup Demo

- **File:** `mockup/index.html` (single static HTML page, no build step)
- **Live preview:** https://claude.ai/artifact/B12bUVmSg1uH2ErZJs8dEJ (private until shared from the page's Share menu)
- **Demo admin login:** admin1@ to admin5@smashcorner-qc.com · password `demo1234`. **admin1@ and admin2@ are super-admins**; admin3@ to admin5@ are admins (everything except Reports)
- A "Demo" bar shows the emails the system would send and can reset the sample data. It is **collapsible** (v4.10): click "Demo ‹" to collapse it into just a small › arrow tab attached to the left edge of the screen (v4.11), click the arrow to open it again; the browser remembers which way you left it.
- **Sample classes / events (demo only).** On the live site, class registration still starts closed (§7). Dates are relative to today, and each class is placed in a free time on its court so it never clashes with sample bookings:
  | Class | Court | When | Capacity / fee | Rentals | Status |
  |---|---|---|---|---|---|
  | Pickleball 101: Beginners Clinic | Pickleball Court 1 | +4 days, 2 hrs | 12 · ₱500 | Paddle ₱100 (8) | Open: 5 approved, 2 pending, 1 rejected |
  | Junior Tennis Clinic (Ages 7–15) | Tennis Court 1 | +6 days, 2 hrs | 8 · ₱800 | Racket ₱150 (6) | Open: 3 approved, 1 pending |
  | Pickleball Social Night: Doubles Mixer | Pickleball Court 2 | +9 days, 3 hrs (evening) | 8 · ₱350 | Paddle ₱100 (6) | Full: 6 approved, 2 pending |
  | Adult Tennis Drills (Intermediate) | Tennis Court 1 | +12 days, 2 hrs | 6 · ₱600 | None | Closed by admin: 2 approved |
  | Friday Pickleball Open Play | Pickleball Court 1 | 5 days ago, 3 hrs | 10 · ₱300 | Paddle ₱100 (6) | Finished: 7 approved |
  | Rainy Day Footwork Clinic | Pickleball Court 2 | +7 days, 2 hrs | 10 · ₱400 | None | Cancelled: 2 registrations refunded |

---

## 21. Phase 2

Phase 1 is the launch site described in §1 to §20. Phase 2 adds the four features below on top of it; everything in Phase 1 stays as it is. The mockup shows Phase 2 when opened with `?phase=2` (the "Phase 2" button on the Demo bar; "Back to Phase 1" returns), and each phase keeps its own demo data.

**Not in Phase 2:** multiple branches and memberships. The site stays a single branch (Smash Corner QC), and there are no paid membership plans.

### 21.1 Customer Accounts
**Built (v7.15).**
- Customers can **sign up, sign in and verify their email** with **Clerk** (the same Clerk account as the admin sign-in). **Sign in** is at `/sign-in` and **Create an account** at `/sign-up`, with Clerk's dark theme and a note under the form: "No account needed to book. Book as a guest". The Sign in page has just its eyebrow and title above the form (no lead text, v7.16). Clerk's own headings say "Sign in to Smash Corner" / "Continue to Smash Corner" (v7.16), set in the site's code, because the Clerk application is still named "Smash Corner Admin" from Phase 1 and customers use the same forms. After signing in (or signing up) the customer goes back to the page they came from, otherwise to My account. **An admin who signs in on the website's Sign in page is taken straight to the admin console** (v7.20), the same as signing in at /admin/sign-in. Only a path on this site is ever used as the "go back" page.
- **Verify your email step (v7.21).** After the sign-up form, the page says "Check your email" with the address the verification link went to, a **Resend verification email** button and a "Use a different email" link. The link is emailed **once**, when this step first opens; **refreshing the page does not send another one**, only the Resend button does. The page checks by itself every few seconds and opens the account as soon as the link is clicked (on this device or another). An expired link shows "This verification link has expired. Send a new one." Build note: this step is the site's own (`/sign-up/verify-email-address`), because Clerk's ready-made email-link step sends a new link on every page load.
- A customer counts as signed in only with a **verified email**. A new account adds its **name and mobile number** on My account; the form there stays open until both are saved.
- **Booking as a guest still works.** Signing in is optional; it pre-fills name, number and email on the court booking **Your details** step, the **Apply for the waitlist** dialog and the **class / event registration** form (the account first, else the last guest details used on this device), and links the booking, registration or waitlist application to the account.
- **Header account button** (person icon) beside the cart: **Sign in** when signed out, **My account** when signed in. Signed out it is just the icon (no background); signed in the icon sits in a **frosted-glass square with soft corners** (translucent white, blurred, thin light border). Clicking it plays a short squash-and-bounce on the icon (none with reduced motion). On phones it moves into the menu row with Book Now and the cart.
- Booking forms show "Booking as *Name*. It will show in My account" when signed in, or "Have an account? Sign in to fill in your details. Booking as a guest works too." when not.
- **My account** (`/account`; signed-out visitors are sent to Sign in):
  - **Account card:** name (no profile photo or initials circle), member since, email and mobile number; **Edit profile** (name and mobile; the email is the verified Clerk email), **Email & password** (Clerk's account settings, including changing the email with a new code) and **Sign out**.
  - **Entrance animation (v7.49):** when the page opens, the account card drops in from the top; on the right, each section name slides in from the left and the section's contents (tables, notes, the **Book a court** button) slide in from the right, section by section, top first. Off with reduced motion.
  - **Upcoming bookings**, **Class & event registrations**, **Waitlist** (applied, in line, or offered with a claim link; upcoming hours only) and **Past & cancelled bookings**, each with reference, court or class, date and time, total and status (with the reason for rejected or cancelled bookings). Requests awaiting payment show the pay-by time and a **Pay now** button that opens the payment page.
  - Banner: "To cancel or reschedule, contact us. Online cancellation is not available."
  - **Loyalty rewards** (v7.24): completed court bookings, rewards ready to use and progress to each reward (§21.3).
- **Past guest bookings, registrations and waitlist applications made with the account's verified email** appear in the account too.
- Customers still **cannot cancel or reschedule online** (§6); they contact the venue as in Phase 1.
- **Admin → Customer Accounts** (tab under Admin with the number of accounts): totals (customer accounts, new in the last 30 days) and a searchable table of every account: name and email, mobile, member since, bookings (and how many are upcoming), classes, last booking, and amount paid (approved), with **View**. A customer's numbers include their guest bookings made with the same email. **View** opens the customer's page: email, mobile, paid (approved) and the same four lists as My account, with references linking to the booking and registration pages. Guests who booked without an account are not listed.
- **Build notes:**
  - Clerk's sign-up mode must be **Public** (it was Restricted to invited admins in Phase 1). Being signed in never gives console access: admin access is still checked against the admin list on every request (§7 Access).
  - Database (migration `0009_customer_accounts.sql`): a `customers` table (Clerk user id, verified email, name, mobile, member since) and a `user_id` on orders, class registrations and waitlist entries made while signed in. Apply it before deploying.

### 21.2 Coach Booking
- The Book page gets a third tab, **Coach session**, next to Court booking and Class / event. It behaves like the other tabs (§6: content-only switch, data loaded on first click). The page heading becomes "Book a court, class or coach".
- A coach session books **a coach and a court together** for the same hours. Price = court fee + coach fee per hour + entry fee per player; it is paid, approved, rejected and emailed like any court booking.
- **Flow:** choose a coach → court (only courts for the coach's sport) → date → time → details → payment. Only hours inside the coach's weekly hours, outside their time off, and not already booked (by another session or in the cart) can be picked.
- **Choose a coach** cards show name, sport(s), short bio, coach fee per hour and weekly hours. No coach photos (v4.91). When no coach is taking bookings: "No coaches are taking bookings yet" with an **Ask us about coaching** link to Contact.
- **Admin → Management → Coaching**: add, edit and deactivate coaches. Each coach has a name, coach fee per hour, short bio, sport(s) (Tennis, Pickleball), weekly hours per weekday, and time off (date range + reason). The list shows each coach's fee, weekly hours, upcoming time off and number of upcoming sessions.
- Coaches are chosen on the Book page only; Programs & Events no longer has an "Our coaches" section (v7.59).

### 21.3 Loyalty Rewards
**Built (v7.24).** Replaces the earlier single "1 free hour every 10 bookings" program with a list of rewards, set up like Promo Codes.
- **Admins create rewards in Admin → Management → Loyalty Rewards** (tab after Promo Codes).
- **Each reward has:** a name customers see; **completed bookings needed** (1 to 500); the **reward**: **Free court hours** (1 to 15), **Percent off** (with an optional maximum discount in ₱), **Fixed amount off** (₱), or **Free equipment rental** (added suggestion: all equipment rental fees on the booking, no value needed); **Earn it again every time** (on: earned again every N completed bookings; off: earned once); and an **Active** switch.
- **Admin list** columns: Reward, Gives, Earned ("Every 10 completed bookings" / "After 10 completed bookings"), Uses (counted uses, opens a list of every use: when, booking references linking to the booking, customer linking to their Customer Accounts page, discount, and whether it still counts), Status (**Active / Paused**) and Actions (**Edit**, **Pause / Resume**, **Delete**). Pausing hides the reward from customers (earned ones can't be used while paused). Deleting keeps past uses; bookings that used it keep their discount. Changing the bookings needed recalculates who has earned it. Every change is in the Activity Log.
- **Who earns:** only customers **signed in to an account**. Only **completed court bookings** count: made while signed in (linked to the account), **approved**, and the booked time has ended. Guest bookings (even with the same email), pending, rejected, cancelled and unpaid bookings, and class / event registrations don't count. Each court booking (reference) counts once, so a checkout with two courts counts as two.
- **Using a reward (court bookings only):** on the Send your booking request page, below the promo code, a signed-in customer with earned rewards sees **Use a loyalty reward** with "Don't use a reward" and each reward ready to use (with "N available" when earned more than once). Choosing one shows a "Loyalty reward −₱X" line above the total. **One reward per checkout**; it can be combined with a promo code (the promo code's discount comes first, the reward applies to what is left). Signed-in customers with nothing earned yet see their progress ("4 completed bookings. 6 more to earn 1 free court hour."); guests see "Loyalty rewards: completed bookings earn free hours and discounts. **Sign in** to collect them." while any reward is active.
- **Discount:** free hours make the first hours of the checkout free (court fee only; entry fees and equipment are still charged; if the cart has fewer hours, only those are used); % and fixed rewards work like promo codes over the whole checkout; free equipment rental takes off the equipment fees (not offered when nothing is rented). It never exceeds what is left to pay, is spread over the bookings and taken off each booking's total, so approval, the payment amount, refunds, emails, reports and exports use the discounted price. ₱0 means no payment step. The reward is checked again when the request is sent; if it no longer applies, nothing is sent and the reason is shown under the reward list. Editing a confirmed booking keeps its reward discount (never more than its new price). Admins see the reward and the ₱ taken off on the booking card.
- **Giving it back:** a use counts from when the request is sent (the customer's row is locked, so the same reward can't be used twice at once) and is **given back automatically** once every booking it took money off is **rejected, unpaid or cancelled**.
- **My account → Loyalty rewards** (above the booking lists, when any reward is active): completed court bookings, a "Ready to use" banner, and a table of each reward (earned after / every N, available, progress).
- Not built from the earlier draft: the "You earned a free court hour!" email and manual hour adjustments per customer.
- **Database:** migration `0011_loyalty_rewards.sql` (tables `loyalty_rewards`, `reward_redemptions`, view `reward_uses`, functions `loyalty_completed` and `redeem_reward`; `reward_id` / `reward_label` / `reward_discount` on orders and `reward_discount` on bookings). Apply it before deploying.

### 21.4 Promo Codes
- **Admins create codes in Admin → Management → Promo Codes (v7.22); customers enter them at checkout** in a **Promo code** box with **Apply**: on the Send your booking request page (court bookings, in the Requesting summary) and on the Class / event registration form. Once accepted it shows "CODE applied" with **Remove**, and a "Promo CODE −₱X" line above the total.
- **Each code has:** code (3–20 uppercase letters, numbers or dashes; **Generate** makes a random one), description shown to customers, discount (**Percent off** with an optional **maximum discount** in ₱, or **Fixed amount** in ₱), can be used for (**Court bookings**, **Classes & events**, or both), who can use it (**Everyone** or **Customers with an account**, who must be signed in at checkout), **days it can be used** (Mon–Sun tick boxes with **Every day**, **Weekdays** and **Weekends** shortcuts; the day played: the booked court date, or the class / event date), **valid from** and optional **valid until** (the dates it can be entered), **total uses** (or **Unlimited**), **uses per customer** (counted by email, and by account when signed in), optional **minimum spend**, and an **Active** switch.
- **Admin list** columns: Code (+ description), Discount, For / who, Days, Valid, Uses (counted / limit, opens a list of every use: when, booking or registration reference, customer email, discount, and whether it still counts), Status (**Active, Scheduled, Paused, Expired, Used up**) and Actions (**Edit**, **Pause / Resume**, **Delete**). Deleting keeps past uses; bookings that used it keep their discount. Every change is in the Activity Log.
- **Checks at checkout,** each with a clear message: code not found or paused ("That promo code isn't valid."), expired, not started yet ("This promo code starts on …"), usage limit reached, wrong booking type, sign in required (account-only codes), already used by this customer, wrong day ("This code is only for bookings on weekends (Sat–Sun)."), minimum spend not met. The code is checked again when the request is sent; if it no longer applies, nothing is sent, the code is removed and the reason is shown under the promo box.
- **Discount:** % codes take that percent of the bookings on allowed days, up to the maximum; fixed codes take the amount once per checkout. It never exceeds what it applies to. In a cart with several days, only bookings on allowed days get the discount ("Only bookings on weekends (Sat–Sun) get the discount."). The order's discount is spread over its bookings in proportion to their price and taken off each booking's total, so approval, the payment amount, refunds, emails, reports and exports all use the discounted price. A ₱0 result means no payment step. Changing the class or rental choice removes an applied code (apply it again).
- Admins see the code and the ₱ taken off on the booking card, the class registration page and the registrations table. Editing a confirmed booking keeps its discount (never more than its new price).
- A use is counted when the request is sent (the code's row is locked so two customers can't take the last use) and stops counting toward the limits when everything it paid for is rejected or unpaid.
- **Database:** migration `0010_promo_codes.sql` (tables `promo_codes`, `promo_redemptions`, view `promo_uses`, function `redeem_promo`; `promo_code` / `discount` columns on orders, bookings and class registrations).

---

## Changelog

| Version | Change |
|---|---|
| v0.1 | Initial spec: scope, sitemap, booking and admin flows, waitlist recommendation |
| v0.2 | Color theme (first palette) |
| v0.3 | Waitlist summary; Gallery split into 4 sections; section total kept at 20 |
| v0.4 | Logo reference and typography notes |
| v0.5 | Palette switched to logo colors: black, lime #E1E12B, lavender #B894D8 |
| v0.6 | Fonts: Monument Extended (headings) + Lexend Deca (body) |
| v0.7 | Hours, dummy rates, payment methods, policy, admin-only console, domain, Next.js + Hostinger |
| v0.8 | Supabase for database, auth, storage and scheduled jobs |
| v0.9 | FullCalendar for the admin calendar |
| v1.0 | Reports tab (8 KPIs, charts, per-court table) |
| v1.1 | Time step: start/end time slots with "Book another time slot" |
| v1.2 | Date step: month calendar, bookable up to 1 month ahead |
| v1.3 | Start/end time pickers start blank; changing start clears end |
| v1.4 | §6 step order corrected to match the mockup (Court → Date → Time → Details); mockup section and changelog added |
| v1.5 | Landing page: removed the scrolling (carousel) effect from the highlight band under the hero; band is now static |
| v1.6 | Time step: start/end dropdowns replaced by click-to-pick grid titled "Choose time slot" (click start, then end; "+ Add time slot" for another) |
| v1.7 | Splash screen added (bouncing-ball logo animation, click/Escape to skip); logo now used in the splash only; open question on exact logo hex values |
| v1.8 | Splash screen replaced with the updated version: ball flies in along the swoosh (its flight path), bounces once and stops in the corner |
| v1.9 | Splash: corner spot where the ball lands is solid yellow before the ball arrives (was black); also added to SplashScreen.tsx |
| v2.0 | Splash: landing spot changed from yellow to a round black circle (ball-sized) before the ball arrives; also in SplashScreen.tsx |
| v2.1 | Splash: black landing circle now has a smooth round edge (moved above the yellow swoosh covers, which were cutting a straight line into it); also in SplashScreen.tsx |
| v2.2 | Splash: updated to the latest SplashScreen.tsx / .module.css / logo SVG from the designer (round pocket and swoosh band built into the component; reshaped swoosh edges near the corner) |
| v2.3 | Splash screen removed from the site (component files kept in the project folder, unused) |
| v2.4 | Admin calendar Day view: one column per court (FullCalendar Scheduler resource view); Scheduler licence added to open questions |
| v2.5 | Rejecting a booking: reason is now optional (cancel still requires one); email omits the reason line when none is given |
| v2.6 | Admin Console: Closures tab to close courts for dates or hours (preview, auto-cancel affected bookings with 100% refund, emails, calendar shading, reports adjust available hours) |
| v2.7 | Dates shown as mm/dd/yyyy everywhere (long form: weekday, mm/dd/yyyy; timestamps mm/dd/yyyy h:mm AM/PM); FullCalendar titles and headers match |
| v2.8 | Closures form: from/to date fields replaced by a click-to-select month calendar (one click = one day, second click = range); Whole day / Specific hours choice |
| v2.9 | Admin Console: Payment Methods tab (add/edit name, details, QR image upload; show/hide; reorder; delete). Pay page reads from it |
| v3.0 | Payment Methods: reorder by dragging the method card (⠿ handle on phones, arrow keys for keyboard); ↑/↓ buttons removed; reorders now logged |
| v3.1 | Class / event registration: Book page gets a Court booking / Class / event switch; class form (full name, nickname, age, email, contact number, paddle/racket rental, payment method, reference number, proof upload). Admin Console gets a Classes & Events tab: registration closed by default, "Open registration" form (title, court, date, start/end time, registration deadline, capacity, fee, rentals), approve/reject registrations, close/reopen/cancel class; class blocks its court; calendar shows classes; new emails |
| v3.2 | Book page: Court booking and Class / event share one heading so the switch no longer moves when changing tabs |
| v3.3 | Admin Console sidebar grouped: Court bookings (Pending, Approved, Rejected, Cancelled, Waitlist), Classes & events (Registration controls, Pending, Approved, Rejected, Cancelled), Management (Closures, Payment Methods, Equipment Inventory), Calendar, Admin (Activity Log, Admin Accounts); new class registration lists by status |
| v3.4 | Admin Console navigation simplified: the sidebar shows sections only (Dashboard, Reports, Court Bookings, Classes & Events, Management, Calendar, Admin); each section opens on its first tab, with a mini nav bar of tabs at the top of the screen for the rest |
| v3.5 | Mockup: 6 sample classes / events with sample registrations, one per status (open, full, closed, finished, cancelled), so every Classes & Events tab has data. Added for browsers that already have demo data too |
| v3.6 | Gallery: tabs show one section at a time (no scrolling between sections); the 6 photos are sized to fit the screen; Home teaser opens the matching tab |
| v3.7 | Gallery back on one page (all 4 sections stacked) with sticky tabs; each section is sized to exactly one screen, so a tab jump shows the whole section without scrolling; active tab follows scrolling |
| v3.8 | Gallery: removed the "1 of 4" style counters from section headings |
| v3.9 | Admin Console: Export to Excel for Court Bookings and Classes & Events. Filter by status, courts, date range (booking or submitted date) and specific classes/events; live preview; .xlsx with a records sheet + Summary sheet; exports logged |
| v4.0 | Mobile: navbars that would scroll sideways become hamburger (☰) dropdowns: admin sidebar, admin section tabs, gallery tabs; §14 Mobile navigation rule added |
| v4.1 | Public site header on phones: the "Menu" text button is now a ☰ hamburger icon that animates to ✕ when open |
| v4.2 | Splash screen restored with the designer's new SplashScreen.tsx: ball lobs in, bounces, flies into its socket while the swoosh paints in; once per session, click/Esc to skip, reduced-motion shows the final logo; added to the mockup |
| v4.3 | Splash logo made 70% smaller: width `min(96px, 19.2vw)` (was `min(320px, 64vw)`); in SplashScreen.tsx and the mockup |
| v4.4 | Splash now plays on every page load and refresh (was once per browser session); still not replayed on in-site page changes; mockup and SplashScreen.tsx usage updated |
| v4.5 | Mockup fix: `</svg>` inside JavaScript strings is now written `<\/svg>` so the page works under VS Code Live Server (its reload script was being injected into the scripts, breaking the splash and the app) |
| v4.6 | Landing page: removed the hero photo placeholder (tennis-court illustration) along with the bouncing ball and "Next open slot" chip on it; hero is now text and buttons only |
| v4.7 | All website animation paused for now: the splash screen is the only animation (scroll-reveal, entrance, hover lift/zoom, pop-ins, step transitions, cart bump and smooth scrolling off); §4 updated |
| v4.8 | Admin console (desktop): the page no longer scrolls when a section fits on screen (the browser's default 8px page margin was adding 16px of empty scroll; page margin is now 0). The sidebar only scrolls if its own content is taller than the window |
| v4.9 | Admin console: the sidebar (Dashboard, Reports, Court Bookings, Classes & Events, Management, Calendar, Admin) now stays in view while the page scrolls; it was scrolling away because the hamburger-menu style overrode its sticky position |
| v4.10 | Mockup: the bottom-left Demo bar (Emails, Admin Console, Reset) is collapsible via its "Demo" label; open/collapsed is remembered per browser |
| v4.11 | Mockup: collapsed Demo bar is now just a small › arrow tab attached to the left edge of the screen (no "Demo" text) |
| v4.12 | Book → time step: after clicking a start time the grid no longer relabels/shifts to end times; times stay in place, the start is highlighted, and you click the time you finish at (e.g. 9:00 AM for 8–9). 10:00 PM closing added as the last end choice when reachable |
| v4.13 | Booking received (confirmation) screen: added a "Back to home" button |
| v4.14 | Theme switched to the designer palette: Indian Wells Blue Violet `#330C65` base (background `#1A0733`), Smash Corner Yellow Green `#D4D62A` (primary), Smash Corner Purple `#B483D2` (secondary), Pickleball Green `#BDF86C` (success/approved), Indian Wells Green `#60744F` (reserved). Text on accents is deep violet; splash background now `#1A0733`; §14 updated |
| v4.15 | Page background changed to Indian Wells Green `#60744F` (sticky header and splash screen too); cards/panels stay Blue Violet; muted text lightened to `#E4DCEE`; §14 contrast rules updated for the green background |
| v4.16 | Exact brand hex codes from the designer replace the sampled ones: Indian Wells Green `#60744F`, Indian Wells Blue Violet `#330C65`, Smash Corner Purple `#B483D2`, Pickleball Green `#BDF86C`, Smash Corner Yellow Green `#D4D62A` |
| v4.17 | Light theme: off-white `#FAF9F6` page with violet header, footer, hero and CTA band; all colors moved to named `--brand-*` / semantic tokens on `:root`. Pickleball Green is now the primary CTA (hover Yellow Green); headings/links violet on light, lime on violet; captions olive. New slot states (available white/olive border, selected violet, pending lavender, booked gray). Status colors reassigned (Pending lavender, Waitlist/Full chartreuse). Error red `#C62828`. Splash background now violet. §14 rewritten |
| v4.18 | Dark theme: near-black `#0E0B12` page, `#17131D` surfaces, `#211B29` raised, off-white text, `#A8A3AF` muted, error `#FF6B6B`. Header is near-black with a border line; hero has a radial violet glow; ticker, CTA band and footer are violet. Lime reserved for main CTAs (court-card buttons now secondary; active tabs violet). Secondary buttons lavender outline; links lavender; badges and pending states are 15% accent tints; selected slots violet with lime border; booked `#1C1922`. Splash background `#0E0B12`. §14 rewritten |
| v4.19 | Black dark theme: `#000000` page, neutral grays (`#121212`, `#1e1e1e`, `#2e2e2e`, text `#f5f5f5`, muted `#a3a3a3`, disabled `#666666`). Brand-color integrity rule: brand colors only at their exact hex, no tints/alpha/gradients/filters. Removed the hero glow and all 15% tints; badges are solid (black text) or outlined; pending = lavender outline on surface; booked = dashed border + disabled text (no opacity); disabled buttons use neutrals; secondary hover is solid lavender with black text. Splash background `#000000` |
| v4.20 | All arrow symbols replaced with one thick arrowhead icon (chevron, no shaft), rotated per direction: links/captions, Back/Next/Previous, month/day nav, dropdown carets, KPI trend markers; Demo bar tab chevron thickened. §14 Other Components updated |
| v4.21 | Bug fix: mockup showed raw JavaScript as page text when opened with a dev server that injects a reload script (e.g. VS Code Live Server). Cause: the new arrowhead icon wrote an unescaped closing svg tag inside a script string; it is now escaped like the rest of the file. Rule: closing tags inside script strings are always written escaped |
| v4.22 | Admin roles: 2 **super-admins** (everything) + 3 **admins** (manage bookings: Dashboard, Court Bookings, Classes & Events, Calendar). Only super-admins see Reports (analytics) and the Activity Log; Management and Admin Accounts are also super-admin only. Hidden sections are blocked server-side too (role in an `admins` table, checked by RLS). Admins' dashboard hides revenue. Mockup: admin1@/admin2@ are super-admins; role shown in the sidebar and Admin Accounts |
| v4.91 | Coaches no longer have photos: removed the coach photo placeholder from the Programs & Events "Our coaches" cards and from the Phase 2 "Choose a coach" picker on Book; cards now show name, sport/experience (and in Phase 2 rate, hours and Book button) only. Unused coach illustration removed from the placeholder art (mockup and art.tsx) |
| v4.92 | Home: removed the thick colored top border from the "Why choose us" cards (lavender/olive) and the "Players say" testimonial cards (chartreuse); they are now plain surface cards with the thin line border. Admin stat/KPI cards keep theirs |
| v4.93 | Book page: switching between Court booking and Class / event (and the future Coach tab) no longer reloads the whole page; only the tab content swaps, scroll and half-filled forms are kept, and the URL (`?mode=class`) still updates for links/refresh/Back. "Book a court instead" on a closed Class tab switches tabs the same way. §6 updated |
| v4.94 | Book page tab data: the tab the page opens on (normally Court booking) gets its date/time data with the page, so Date and Time steps show instantly; other tabs (Class / event, future Coach session) load their data only on first click, once. Class / event "N open" count still shown up front. Court availability refreshes silently on the Date/Time steps. §6 updated |
| v4.95 | Browser testing with Playwright CLI: installed, Claude Code skill added to the project, `npm run test:cleanup` removes browser-test data (`e2e.ui.*@example.com`). §18 Testing added |
| v4.96 | Admin layout fixes found in browser testing: Calendar toolbar/date range no longer cut off on phones (only the grid scrolls sideways); Court Bookings / Classes tab bars fit on one line at desktop width with no stray vertical scrollbar; phone admin top bar no longer stretches into an empty band on short pages; Reports chart date labels no longer oversized or clipped, and Busiest hours no longer names a "peak" when nothing is booked. §7, §14 Mobile navigation, §19 updated |
| v4.97 | Admin Calendar opens on Day view (one column per court) on phones below 700 px instead of Week view; desktop still opens on Week. Day and List views no longer scroll sideways on phones. §7 updated |
| v4.98 | Booking form: equipment availability loads when the details step opens and shows "Checking availability…" until it arrives, instead of briefly saying "Not available". Payment Methods: Delete asks for confirmation. Open registration: a failed check keeps the form open with the error and the typed values. §7, §16 updated |
| v4.99 | Reports: Net revenue by day bars grow in one after another when the chart scrolls into view (GSAP `barChartGrow`; gsap added as a dependency); reduced motion skips the animation. §19 updated |
| v5.00 | Reports: click a Net revenue by day bar to open that day's details (figures plus every booking that day, linked); all bars now grow up together instead of one after another. §19 updated |
| v5.01 | Reports: Net revenue by day bar animation lengthened from 0.8 s to 2 s. §19 updated |
| v5.02 | Reports: Net revenue by day bars use `power2.inOut` easing (slow start, faster middle, gentle stop) so the motion fills the 2 s. §19 updated |
| v5.03 | Reports: clicking a Net revenue by day bar is animated (bar springs; details panel slides open with cards and rows fading up, slides shut on close; switching days replays the fade-up). Off with reduced motion. §19 updated |
| v5.04 | Reports KPI cards: money and percentages count up (GSAP `countUp`, works for millions), Total Bookings rolls like an odometer (GSAP `digitRoll`); range/court changes animate from the previous values; numbers shrink to stay on one line in narrow cards. §19 updated |
| v5.05 | Public site: scroll blur (GSAP `scrollBlur`): text blurs, fades and slides in as it enters from the bottom 15% of the screen and blurs out over the top 15%, following the scroll position; header, dialogs, forms, buttons and images unaffected; not in the Admin Console; off with reduced motion. §4 updated |
| v5.06 | Home: entrance animation right after the splash (GSAP `heroIntro`: eyebrow, masked headline lines, lead, buttons, quick-book form, ticker; ~2.6 s; off with reduced motion). Scroll blur (v5.05) removed from the whole site. §4 updated |
| v5.07 | Home entrance made restrained and professional: one long `expo.out` deceleration throughout, no springs or pops; header settles in first, eyebrow letters track in, slower masked headline rise, lead comes into focus, buttons and form glide up, ticker wipes in left to right (~2.7 s). §4 updated |
| v5.08 | "Play it." shine on Home: after the entrance finishes, a band of light sweeps across the words, repeating every 5 s (GSAP `textShine`, gradient clipped to the text). Off with reduced motion. §4 updated |
| v5.09 | "Play it." shine now plays once, slower (2 s) so it's noticeable. New hover border trace on Book Now, Book a Court and See the Courts: a line draws around the button's outline (`BorderTrace.tsx`, `.trace`). §4 updated |
| v5.10 | Removed the violet bottom shadow from the lime Book Now and Book a Court buttons. §4 updated |
| v5.11 | Hover border trace now on every lime and ghost button across the public site (auto-applied, incl. buttons that appear later; not disabled buttons or admin). Removed the hover underline on link-buttons. §4 updated |
| v5.12 | Phone menu animates: dropdown unrolls from the header with links dropping in one by one, ☰ morphs to ✕; rolls back up on close. §4 updated |
| v5.13 | Booking Date step: days show only the date number (no "N open" / "Full" / "Closed" text); full days get a dark red shade, closed days are greyed with a dashed outline; legend adds Closed; status still read out to screen readers. §6 updated |
| v5.14 | Phone header keeps the Book button (shortened to "Book" at 420 px and below; was hidden). §14 Mobile navigation updated |
| v5.15 | Phone menu is now a full-screen panel: comes down from the top, then the links fade in one by one (0.8 s total); header bar stays on top; page scroll locked while open. §4 and §14 updated |
| v5.16 | Booking Time step: each time slot card's "Remove" link replaced by an ✕ button in the card's top-right corner. §6 updated |
| v5.17 | Phone header (below 1100 px): Cart and Book Now moved from the header bar into the ☰ menu (Cart row with count + full-width Book Now); ☰ shows a cart-count badge while closed. §4 and §14 updated |
| v5.18 | Landing entrance no longer animates the header; only the page content below it animates after the splash. §4 updated |
| v5.19 | Hover border trace also on lavender-outline buttons (e.g. "See open times"). Phone menu: "Cart" row replaced by a shopping-bag button to the left of Book Now, on one row. §4 and §14 updated |
| v5.20 | Fix: closing the phone menu no longer flashes the fully open menu for a frame at the end of the close animation. §4 updated |
| v5.21 | Phone menu: shopping-bag cart button moved to the right of Book Now. §14 updated |
| v5.22 | Landing entrance: "Play it." now glides in from off the left edge of the screen (fading in) instead of rising; the shine still follows. §4 updated |
| v5.23 | Home scroll reveals: section headings slide in from the left as they start to come into view, the lime line under each title draws out left to right, cards rise in one at a time left to right; "Ready to play?" band slides in. §4 updated |
| v5.24 | Fix: Home scroll reveals crashed ("Cannot read properties of undefined (reading 'end')") when the page loaded already scrolled past a section; they now play straight away instead. §4 updated |
| v5.25 | Home hero: removed the "Tennis · Pickleball · Quezon City" eyebrow tag above the headline (and its entrance animation). §3 and §4 updated |
| v5.26 | Landing-page motion on every other public page: page-top entrance (eyebrow, masked title rise, lead into focus) after the splash, plus the same scroll reveals (headings from the left, title line draws out, cards one at a time left to right). Scroll reveals now also wait for the splash. §4 updated |
| v5.27 | Contact FAQ: answers slide open/closed with a fade, chevron turns (replaces the browser marker). §3 and §4 updated |
| v5.28 | Intro paragraphs (Home hero lead, page-top leads, section intros) now slide in from the right; titles and eyebrows still come from the left. §4 updated |
| v5.29 | Home hero relaid out from the client's sample: new lead line, search bar (Tennis/Pickleball toggle, date, Check availability →) and facts row (Quezon City · Open 7 AM daily · Rackets and balls for rent); replaces the two hero buttons and the old quick form. Book page accepts `?sport=`. Content area clips sideways overflow so right-sliding paragraphs can't be panned to on phones. §3, §4 updated, "Home hero" added |
| v5.30 | Home search bar: date picked on a pop-up month calendar instead of a dropdown (opens upward when there's no room below). "Home hero" updated |
| v5.31 | Home search bar: date button fixed width so the bar never resizes; new date rolls into place; Tennis/Pickleball highlight slides between options. "Home hero" updated |
| v5.32 | Fix: Home search bar sport highlight was taller than the chosen option and sat lower than it; it now matches the option exactly. "Home hero" updated |
| v5.33 | Page-top entrance on every public page except Home (Courts, Gallery, Programs & Events, Contact, Book, …): the eyebrow and title now slide in from the left like the section headings, instead of the title rising from its baseline; lead still from the right. Sub tabs (Programs & Events jump buttons, Book tabs, Gallery section tabs) then appear one by one from the left. Book › Court booking: moving between steps is animated (forward from the right, back from the left), and Step 3 time slot cards animate in when added and out when removed. §4 and §6 updated |
| v5.34 | Book: the booking summary (Court booking and Class registration) animates when rows are added or removed and when a value changes. §6 updated |
| v5.35 | Book: switching between the Court booking and Class / event tabs is animated (sliding highlight; panel slides in from the side you moved toward). §6 updated |
| v5.36 | Book › Court booking Step 3: the hint card ("1 Click your start time" etc.) animates its new message each time it changes. §6 updated |
| v5.37 | Book › Court booking Step 4: choosing Yes for Rent equipment? unfolds the equipment list with the items appearing one by one. §6 updated |
| v5.38 | Book › Court booking Step 3: Continue animates as it becomes clickable, and + Add time slot / Cancel slide in when they appear. §6 updated |
| v5.39 | Book › Court booking Step 3: + Add time slot is always shown (shaded until the first time slot is added); Continue and + Add time slot fade back to shaded, animated, when they stop being clickable (e.g. the last time slot is removed). §6 updated |
| v5.40 | Book › Court booking: removed the violet bottom shadow from the Continue (Step 3) and Add to cart (Step 4) buttons. §4 updated |
| v5.41 | Cart: removed the violet bottom shadow from the Continue to request button. §4 updated |
| v5.42 | Cart: clicking Continue to request fires a GSAP confetti burst (confettiBurst, Physics2DPlugin) from the button, then opens the Booking request page. §4 updated |
| v5.43 | Booking request: removed the violet bottom shadow from Send booking request, and the confetti burst moved here from the Cart page's Continue to request (fires when the request is sent with the policy box ticked). §4 updated |
| v5.44 | Removed the violet bottom shadow from Book a court on the empty Cart page and Back to home on the request-sent page. §4 updated |
| v5.45 | Contact: sending the form plays a paper-plane animation (message printed on a sheet, folded into a plane that flies into the Send button) and the button opens into a receipt with Write another. §4 updated |
| v5.46 | Contact FAQ: the chevron now actually animates (flips with a small overshoot; it was snapping because CSS transitions are switched off site-wide), and an opened answer's text appears line by line, each line wiping in left to right; open/close made faster (≈0.45 s / 0.25 s). §2 and §4 updated |
| v5.47 | Request-sent page: header (eyebrow + title) slides in from the left, then the content slides in from the right, block by block; background confetti removed; "To cancel or reschedule…" note loses its violet left edge. §4 updated |
| v5.48 | Request-sent page entrance: everything now comes in at once (header from the left, content from the right, same moment) instead of one block after another. §4 updated |
| v5.49 | Header: smooth gliding hover pill across the nav tabs, press squash-and-spring on tabs, shopping-bag button swings on hover and squashes/springs on click (badge pops). §4 updated |
| v5.50 | Contact: removed the violet bottom shadow from the Send message button. §4 updated |
| v5.51 | Header: click animation on the nav tabs and shopping-bag button toned down: smaller dip, short settle with a small overshoot instead of the elastic bounce; smaller badge pop. §4 updated |
| v5.52 | Phone menu: the links and the Book Now / cart row are now vertically centered in the open menu (below the header bar) instead of starting at the top; on short screens it still scrolls from the first link. §14 updated |
| v5.53 | Phone menu: reverted v5.52; the links and Book Now / cart row start from the top again, just below the header bar. §14 updated |
| v5.54 | Home entrance on phones: the ticker band (words wrapped onto several rows) now opens top to bottom and its words slide in from the left, left to right, row by row; desktop keeps the left-to-right wipe. §4 updated |
| v5.55 | Fix to v5.54: on phones the ticker band now wipes in left to right row by row (1st row, then 2nd, …) instead of opening top to bottom. §4 updated |
| v5.56 | Gallery: on phones the 4 section tabs are side by side in one row (no ☰ dropdown); clicking a tab glides smoothly to its section; the violet highlight slides between tabs as the section on screen changes (also while gliding, passing the tabs in between). §2, §4 and §14 updated |
| v5.57 | Fix: Gallery tab highlight no longer bounces twice when it moves to the next tab while scrolling (it was snapped to the end mid-slide, then pulled back). §4 updated |
| v5.58 | Programs & Events tabs get the Gallery tab behavior: sticky under the header, one row on phones with one-line centered labels, smooth glide to the section on click, sliding lavender highlight that follows the section on screen. Gallery and Programs & Events: a tapped tab no longer stays highlighted on touch screens. §4 updated |
| v5.59 | Fix: on iPhone (Safari), clicking a Gallery or Programs & Events tab only moved the page a little and stopped; the glide now runs all the way to the section (stopped only by a real touch, wheel or scroll key). §4 updated |
| v5.60 | Fix: on iPhone (Safari) the Gallery tabs' sliding highlight was invisible (the grey tab backgrounds were painted over it); the grey backgrounds are now separate shapes drawn under the highlight. §4 updated |
| v5.61 | Fix: Gallery tab highlight still invisible on iPhone. A resize of the tab row during the page entrance cancelled the highlight's fade-in, leaving it hidden; resizes now only reposition it (also applies to the Programs & Events tabs). §4 updated |
| v5.62 | Fix (iPhone/Safari): during a long tab glide on the Gallery (e.g. Amenities → Pickleball Courts), bits of the page flashed over the header and tab bar for a split second; the sticky header and tab rows now each get their own compositing layer so they stay on top (the header only while the phone menu is closed). §4 updated |
| v5.63 | Gallery tabs use the same type as the Programs & Events tabs: Lexend Deca, regular weight, .8rem (were semi-bold, .88rem; .78rem on phones). §4 updated |
| v5.64 | Programs & Events tabs: highlight now matches the Gallery tabs: dark violet with a lavender outline and white text (was a plain lavender pill with dark text). §4 updated |
| v5.65 | Programs & Events tabs: page-entrance animation now identical to the Gallery tabs (grey tab backgrounds are separate shapes under the highlight); fixes the first tab showing grey/white for a moment before being highlighted. §4 updated |
| v5.66 | Admin sign-in: after the code is accepted the page no longer looks frozen (only "Back to website" was left showing). It now shows "Signing you in…", then a console loading screen, and goes straight to the console (forced reload after 6 s as a fallback). §7 Access updated |
| v5.67 | Dev only: server actions (e.g. admin Sign out) now work when testing on a phone through VS Code port forwarding (`*.devtunnels.ms`); fixes "Invalid Server Actions request". §18 updated |
| v5.68 | Fix to v5.67: VS Code port forwarding rewrites the browser's Origin to `localhost:3000` (the tunnel address arrives as the forwarded host), so dev server actions now also trust `localhost:3000`. Admin Sign out on a phone works through the tunnel. §18 updated |
| v5.69 | Admin console: removed the "Admin Console" pill above each page title; Dashboard stat cards no longer have the colored (olive / lavender) top edge and lavender outline; on phones the top bar is just the logo + ☰ hamburger, opening a full-screen menu identical in design and animation to the public site's phone menu (was a "☰ Section ▾" dropdown). §7 Console Sections, §14 Mobile navigation updated |
| v5.70 | Admin Dashboard: entrance animation (title from the right; stat cards from the top left one by one, row by row, left to right; each section header from the right, then its table from the top left). "View" on a Dashboard row now opens the booking as a card over the Dashboard (`?view=<id>`) instead of going to Court Bookings; the booking page and the card share one component. §4, §7 Console Sections updated |
| v5.71 | Removed the violet bottom edge from every button and the purple left edge from every note/banner across the public site and admin (e.g. Approve request, "Nothing paid yet…"); error notes keep a red edge. §4 updated |
| v5.72 | Admin console: View, Approve / Confirm payment and Reject buttons get the landing page's hover border trace (bookings, booking card/page, class registrations, waitlist). §4 updated |
| v5.73 | Admin Reject button: hover now only draws the outline (text no longer turns purple), and the outline is lime like the Approve button's background. §4 updated |
| v5.74 | Dashboard: every listed booking's card is loaded with the page, so View opens it instantly (no server trip); browser Back also closes it. §7 Console Sections updated |
| v5.75 | Dashboard booking card: opening animation (backdrop fades in, card rises and grows into place, then its parts fade up one by one). §4, §7 updated |
| v5.76 | Court Bookings tabs: every booking's card is loaded with the tab, so View opens it instantly over the list (same card and animation as the Dashboard); the proof-of-payment image link is fetched when the card opens. §7 Console Sections updated |
| v5.77 | Export to Excel: hover border trace on the Export, Download .xlsx and Cancel buttons; the export window opens with the booking card's animation; the Download arrow dips while hovered. §4 updated |
| v5.78 | Court Bookings: each tab's contents animate in when opened (note from the left, table from the top left, rows fading up one by one). §4 updated |
| v5.79 | Export to Excel window: closing animation (contents fade, window sinks and shrinks as it fades, backdrop fades out; about 0.3 s) on ×, Cancel, Esc or clicking outside. §4 updated |
| v5.80 | Admin section tabs on phones (Court Bookings and the other sections with tabs): the dropdown button is now small and right-aligned, showing only the current tab's name and a ▾ arrow (was full width with ☰ and the count); the list opens right-aligned under it. §7, §14 Mobile navigation updated |
| v5.81 | Admin on phones: Export to Excel is just a ⤓ download icon at the top right beside the page title; Court Bookings tabs are buttons in a 4 × 2 grid instead of a dropdown. §7, §14 Mobile navigation updated |
| v5.82 | Court Bookings on phones: tabs back in a dropdown (replacing the 4 × 2 grid), on the left, with a black button and lavender outline; every admin section's tab dropdown now animates (unrolls open, rolls shut). §4, §7, §14 Mobile navigation updated |
| v5.83 | Admin on phones: the Export to Excel icon moved from beside the page title to the right of the section tab dropdown (same row). §7 updated |
| v5.84 | Court Bookings on phones: the Export to Excel icon now sits just above the top-right corner of the tab's table (every tab, including Waitlist) instead of in the page head. §7 updated |
| v5.85 | Court Bookings on phones: the Export to Excel icon moved into the table's search row (right end, after the search box and row count); alone at the right above the table when there's no search box. §7 updated |
| v5.86 | Classes & Events → Registration Controls: hover border trace on Open registration, Registrations (n), Close/Reopen registration, Cancel class and the Open registration window's buttons; the window opens/closes with animation; the Rentals switch animates (option pops, rental fields slide open/shut); every class's registrations load with the page so Registrations (n) and Cancel class open an animated card instantly (Cancel class scrolls to its cancel section). §4, §7 updated |
| v5.87 | Booking and class cards (View, Registrations, Cancel class): closing animation on ×, Esc, outside click, browser Back and after an action; reopening always replays the opening animation. §4 updated |
| v5.88 | Classes & Events: every tab's contents animate in when opened (note from the left, blocks from the top left one after another, rows fading up); Registration Controls' "Past & cancelled" expands and collapses with animation (grows/shrinks, arrow flips, table and rows come in). §4 updated |
| v5.89 | Classes & Events: switching tabs now animates only the tab's contents; the title, tabs and Export to Excel no longer replay their entrance. §4 updated |
| v5.90 | Export to Excel: the preview table shows a loading state (dimmed rows + spinner, or placeholder rows) on every filter change until the new results load. §7 Export to Excel updated |
| v5.91 | Export to Excel: the preview loading spinner now spins (exception to the "no animations" rule; slower with reduced motion). §4 and §7 Export to Excel updated |
| v5.92 | Admin sign-in: the loading spinners now spin ("Signing you in…", "Loading the admin console…", and the sign-in form's own button spinner). All loading spinners are now exempt from the "no animations" switch. §4 and §7 Access updated |
| v5.93 | Fix: v5.92 accidentally switched off the exempted hover/transition effects (button border trace, ☰ menu morph, FAQ arrow, header nav and Programs & Events tab color fades). Restored; loading spinners still spin. §4 unchanged |
| v5.94 | Reports: removed the olive-green top edge from the KPI cards; they now match the plain Dashboard stat cards. §19 updated |
| v5.95 | Classes & Events on phones now matches Court Bookings: the tab dropdown sits on the left with a black button and lavender outline (list opens left-aligned), and the Export to Excel icon moved from beside the dropdown to the right end of the table's search row (Upcoming table on Registration Controls). §7, §14 Mobile navigation updated |
| v5.96 | Classes & Events → Registration Controls: the note now sits above + Open registration (was beside/under it); on phones the Export to Excel ⤓ icon moved from the Upcoming table's search row to right beside + Open registration, on its right. §7, §14 Mobile navigation updated |
| v5.97 | Management on phones: the tab dropdown now matches Court Bookings and Classes & Events (on the left, black button with lavender outline, list opens left-aligned). §7, §14 Mobile navigation updated |
| v5.98 | Management (Closures, Payment Methods, Equipment Inventory) gets Court Bookings' animations and effects: tab contents animate in when opened, hover border trace on every button, and the Close courts / payment method windows open and close with the booking card's animations. §4 updated |
| v5.99 | Admin: every tab's intro note slides in from the left, including Closures and Payment Methods (note beside a button; was coming in from the top left with the button) and Waitlist / Admin Accounts (note only). §4 updated |
| v6.00 | Admin Calendar animations: entrance on first display; the calendar slides or rises in on Month / Week / Day / List, the ◀ ▶ arrows, Today and court filter changes; bookings fade up one after another each time they load. §4 updated |
| v6.01 | Admin tabs open instantly: the text (title, tabs, note) shows at once and the data loads after it, with a shimmering skeleton (table or card shapes) in its place until it arrives, then animates in. §4 updated |
| v6.02 | Admin tabs: tables, cards, banners and buttons that load data (anything with a skeleton) no longer animate in; the skeleton shows in place and the data just appears when ready. Only the text (notes) and buttons that need no data keep the slide-in. §4 updated |
| v6.03 | Admin Calendar: a spinning "Loading bookings…" indicator shows in the middle of the calendar while bookings load (first display, arrows, view and filter changes). §4 updated |
| v6.04 | Book page opens instantly: the title, lead and tabs show at once and the tab's data (courts, availability, classes, "N open" count) loads after it, with a shimmering skeleton shaped like the court picker or class list in its place until it arrives. The Class / event tab's first-click load uses the same skeleton. §6 updated |
| v6.05 | Management → Equipment Inventory: admins can add rental items (name, sport, price, owned) and delete them (kept for past bookings; class rental items can't be deleted), and choose for each item whether its price is charged per hour or per session (once per booking). Booking Details step, summary and cart totals follow. Needs `supabase/migrations/0005_rental_items.sql`. §7 and §15 updated |
| v6.06 | Equipment Inventory: the label on Tennis Racket and Pickleball Paddle (instead of Delete) now reads "Can't delete: rented in class registrations" (was "Used for classes"). §7 updated |
| v6.07 | Admin Calendar: while bookings load, the whole calendar dims under a dark shade with a larger spinner card that stays in the middle of the screen; bookings lift, grow slightly and glow on hover (List view: text nudges right) and dip, spring back and flash a lime ring when clicked. §4 updated |
| v6.08 | Admin Calendar opens instantly: a skeleton of the whole calendar (filters, real legend, toolbar, week grid with booking blocks, real note) shows while the courts and the calendar's code load, then the calendar replaces it without an entrance animation. §4 updated |
| v6.09 | Admin Calendar: the skeleton is the only loading state; it stays until the first bookings have loaded, then the calendar appears with its bookings at once. Removed the "Loading bookings…" spinner, the dark loading shade and the bookings' fade-up (bookings just appear on every load). §4 updated |
| v6.10 | Fix: Admin Calendar bookings now show the instant the skeleton goes away (before, the grid could sit empty for about a second). The skeleton now waits for the latest bookings request, not just the first one to finish (an earlier, discarded request could finish first: on phones the Week is fetched before the switch to Day, and in development the calendar is built twice). The calendar also no longer drops and re-fetches its bookings on every re-render. §4 unchanged |
| v6.11 | All loading skeletons (admin tabs, Admin Calendar, Book page): the shimmer now loops smoothly, as a narrow highlight that sweeps fully across each bar at a steady speed and restarts out of sight (before, it jumped back to the start and slowed at each end). §4 updated |
| v6.12 | Admin Calendar: no hover or press animation on bookings. Clicking a booking or class now opens a larger details card beside it, like Google Calendar (name, reference, status, date and time, court, players, equipment, total, phone, email; classes: capacity, fee, rentals), with an Open booking / Open class button for the full page. Closes with ×, Esc, a click outside or the same booking again. §4 and §7 updated |
| v6.13 | New Management → Blacklist tab: add people by full name, phone and/or email (plus an optional reason) and remove them. Court booking requests matching any of those details (ignoring case, spacing and phone format) are moved into their own Blacklisted group on Court Bookings → Requests, tagged with which details matched. Needs `supabase/migrations/0006_blacklist.sql`. §7 updated |
| v6.14 | Reports: new Custom date range with From and To boxes and an Apply button (up to 366 days; swapped dates are put in order). Reports now read every booking in the range, so long ranges are not cut off. "vs previous day" wording for one-day ranges. §19 updated |
| v6.15 | Reports: the Custom chip now shows the From, To and Apply controls instantly with no page load; report data only reloads after Apply, which reads "Loading…" meanwhile. §19 updated |
| v6.16 | Reports: clicking a date range, court or Custom Apply highlights the filter instantly and shows a shimmering skeleton shaped like the report until the new data arrives. §19 updated |
| v6.17 | Reports: clicking Custom now animates the date row in: it slides open while From, To and Apply fade up one after another (GSAP `customRangeIn`, about 0.5 s). Off with reduced motion. §19 updated |
| v6.18 | Google Sheets sync: approved court bookings and class registrations are copied to the Smash Corner Records sheet every minute, one-way from the website; rows are removed when a record stops being approved. §7 and §18 updated |
| v6.19 | Google Sheets sync moved out of the website app into a Supabase Edge Function (`sheets-sync`) with its own every-minute `pg_cron` job; Google settings are now Supabase secrets. Record columns shared with Export to Excel from one definition. §7 and §18 updated |
| v6.20 | Google Sheets: instead of an every-minute job, the website calls the `record-to-sheets` Supabase Edge Function when a record is approved, edited or cancelled; it writes, rewrites or removes that record's row (found by reference). Google key is one `SERVICE_ACCOUNT_KEY` JSON secret; calls are protected by `SHEETS_SECRET`. §7 and §18 updated |
| v6.21 | Monthly report email: on the 1st at 8:00 AM Manila, every super-admin gets last month's 8 KPIs vs the month before, a separate classes & events section, a link to Reports for that month and an Excel file of the month's confirmed court bookings and class registrations; sent even when empty (no attachment), logged in the Activity Log, never sent twice. Runs as the `monthly-report` Supabase Edge Function on a monthly `pg_cron` job; KPI maths shared with the Reports page. §18 and §19 updated |
| v6.22 | Every-minute jobs moved from the website (`/api/cron/tick`) to the `tick` Supabase Edge Function on the same `pg_cron` schedule: cart holds, waitlist claims, unpaid requests and registrations, 24-hour reminders. Same rules, wording and email keys; a failing job no longer stops the others. Business rules, time helpers and slot states are now one shared copy used by the website and the Edge Functions. §18 updated |
| v6.23 | Deploy fix: the monthly-report Edge Function now uses a copy of SheetJS 0.20.3 (the same version as the website) stored with the functions, because Supabase's deploy bundler can't download from cdn.sheetjs.com. No change to the email or Excel file |
| v6.24 | Replaced all Lorem Ipsum and placeholder copy with draft Smash Corner wording: Home (courts lead, court card blurbs per court type, Why Choose Us, testimonials, final CTA), Courts (lead, amenity descriptions), Gallery and Contact leads, Programs & Events (lead, program and event descriptions; "Lorem Ipsum Open" is now "Smash Corner Tennis Open"; coaches are Coach Paolo, Bea and Miguel), FAQ answers, footer blurb, Booking Policy lead, and full draft Privacy Policy (Data Privacy Act of 2012) and Terms of Use. Site address now matches the seed branch address (98 Maria Clara St. corner Sto. Domingo Ave., Quezon City). Same changes in the mockup. §1 updated |
| v6.25 | Home: removed the Testimonials ("Players say") section; the Gallery teaser is now followed directly by the final "Ready to play?" banner. Same change in the mockup. §3 updated |
| v6.26 | Contact details: phone is now (02) 8332 1900 and email smash.corner2026@gmail.com (Contact page, footer and email footers, from the shared site details). Contact page: the map placeholder is replaced by a Google Maps embed pinned at 98 Maria Clara St., Sto. Domingo, Quezon City (14.627726, 121.005311); `NEXT_PUBLIC_MAP_EMBED_URL` can still override it. Same change in the mockup. §2 updated |
| v6.27 | Home hero: background is now the court photo (`public/images/scbgphoto3.jpg`) under a 72% black overlay. Site photos moved from `public/fonts/images/` to `public/images/`. Same change in the mockup. §3 and "Home hero" updated |
| v6.28 | Site-wide parallax background: the court photo now sits behind every page (fixed, 130% tall, 65% black scrim + bottom-up black gradient) and drifts up as the page scrolls (GSAP `quickTo`, 0.4 s `power2.out`); still with reduced motion. The Home hero band is now transparent instead of carrying its own copy of the photo. Same change in the mockup. §3, §4 and "Home hero" updated |
| v6.29 | Parallax background photo switched from `scbgphoto3.jpg` to `scbgphoto1.jpg`. Same change in the mockup. §4 updated |
| v6.30 | Parallax background framing: the photo now keeps its own proportions at full width (min 125% of the screen tall), starts at 20% of its height at the top of the page, and reaches its bottom edge at the bottom of the page. Reduced motion holds it at the 20% start. Same change in the mockup. §4 updated |
| v6.31 | Parallax background lighter: overlay darkness halved (scrim 65% → 33%; bottom gradient solid black → 50%, midpoint 40% → 20%). Same change in the mockup. §4 updated |
| v6.32 | Parallax background starts at 30% of the photo's height instead of 20% (minimum height raised from 125% to ~143% of the screen to match), so the player's upper body is in view when the site opens. Same change in the mockup. §4 updated |
| v6.33 | Parallax background photo switched back to `scbgphoto3.jpg` (landscape, 1676×931) and the start point back to 20% of the photo's height (minimum height 125% of the screen). Same change in the mockup. §4 updated |
| v6.34 | Fix: the parallax background didn't move with the landscape `scbgphoto3.jpg` (its 20%-to-bottom part was exactly one screen tall, leaving nothing to scroll through). Minimum photo height raised from 125% to 162.5% of the screen so that part is at least 1.3 screens tall; the photo's sides are trimmed a bit more as a result. Same change in the mockup. §4 updated |
| v6.35 | Parallax background shows the photo's full width: no more minimum height or side trimming; the photo sits at the top of the screen at its own proportions with its bottom third fading into black, starts with its top 20% above the screen, and drifts up a further 15% of its height by the bottom of the page (or until its bottom edge meets the screen's bottom, if it's tall enough). Same change in the mockup. §4 updated |
| v6.36 | Parallax background photo is now `scbgphoto3.png` (1676×769, replacing the 1676×931 JPG), and starts with only its top 8% above the screen (was 20%). Same change in the mockup. §4 updated |
| v6.37 | Parallax background starts from the top edge of the photo (nothing above the screen at the top of the page; was 8%). Same change in the mockup. §4 updated |
| v6.38 | Parallax background photo is now the new `scbgphoto3.jpg` (2048×1365, 405 KB) instead of `scbgphoto3.png`; still full width, starting at its top edge. Same change in the mockup. §4 updated |
| v6.39 | Parallax background a bit darker: black scrim 33% → 45% (bottom gradient unchanged). Start point now 30% of the photo's height (was its top edge). Same change in the mockup. §4 updated |
| v6.40 | Home hero split (700 px and wider): headline moved up near the top, lead + search bar + facts moved down near the bottom, leaving the middle clear so the background photo's wall mural shows. Phones unchanged. Same change in the mockup. "Home hero" updated |
| v6.41 | Home hero split positions: headline moved down to 30% of the hero's height from the top, search block up to 10% from the bottom; minimum gap between them now 15% of the screen height (60–140 px). Same change in the mockup. "Home hero" updated |
| v6.42 | Home hero: headline moved up to 15% of the hero's height from the top (was 30%). Same change in the mockup. "Home hero" updated |
| v6.43 | Home hero: search block (lead, search bar, facts) moved down to 5% of the hero's height from the bottom (was 10%). Same change in the mockup. "Home hero" updated |
| v6.44 | Parallax background on phones (below 700 px): photo zoomed to fill the screen and centred on the wall logo, which rises from 70% down the screen to about the middle as the page scrolls. Desktop unchanged. Same change in the mockup. §4 updated |
| v6.45 | Parallax background on phones now uses its own photo, `scbgphoto2.jpg` (pickleball on a paddle), zoomed to 1.4× the screen height and centred on the ball, which starts 40% down the screen. Desktop keeps `scbgphoto3.jpg`. Same change in the mockup. §4 updated |
| v6.46 | Parallax background on phones shows the whole `scbgphoto2.jpg`: fitted to the screen width without cropping, centred, top and bottom edges fading to black; drifts up 15% of its height through the centre while scrolling. Zoom/focus/start settings removed. Same change in the mockup. §4 updated |
| v6.47 | Parallax background on phones now uses `scbgphoto1.jpg` (a player serving) instead of `scbgphoto2.jpg`; same whole-photo framing. Same change in the mockup. §4 updated |
| v6.48 | Parallax background on phones fills the whole screen (photo at least 1.25 screens tall, sides trimmed) and pans from its top edge to its bottom edge as the page scrolls from top to bottom. Same change in the mockup. §4 updated |
| v6.49 | Parallax background on phones: new `start` setting for where the photo starts at the top of the page (fraction of its height above the screen; default 0 = its top edge, so no visible change). Same change in the mockup. §4 updated |
| v6.50 | Courts page: removed the Surface and Size rows from the court cards (now Players, Lights, Rate, Note) and removed Lockers and Drinks & Snacks from Facilities & Amenities (now Parking, Shower & Bathrooms, Free Wi-Fi, Waiting Lounge). Page lead and meta description no longer mention surfaces/sizes. Same change in the mockup. §2 updated |
| v6.51 | Fix: the Gallery and Programs & Events tab rows showed a black bar across the whole row over the parallax background photo. The rows are now transparent at rest and only get the black page background (and the Gallery's bottom line) while pinned under the site header, so content scrolling under them stays hidden. Same change in the mockup (Gallery). §4 updated |
| v6.52 | Gallery: sections (Pickleball Courts, Tennis Courts, Bathroom, Amenities) and their sticky tabs removed; the page now shows all 157 photos from the client's public Google Drive folder in one masonry layout where every photo is shown whole (no cropping; 4/3/2 columns), with the lightbox kept. Photo list lives in `src/data/gallery.json` (Drive file ids); images load from Google. Home gallery teaser now shows the first 4 photos and links to the Gallery. Same change in the mockup. §2, §4, §14 updated |
| v6.53 | Gallery photos rise in from the bottom as they scroll into view (site scroll reveal, `sectionReveal`), in on-screen reading order; reveal points re-measured as photos load. Fix on all pages: cards already scrolled past appear at once instead of being staggered (they were delaying the on-screen ones). Mockup unchanged (no scroll reveals there). §4 updated |
| v6.54 | Fix: Programs & Events tab row showed a black bar across the screen once it stuck under the header; the row now never has a background (only the tab buttons show, content scrolls past around them). The v6.51 pinned-background code is removed. Leftover v6.51 code removed from the mockup. §4 updated |
| v6.55 | Programs & Events now follows the admin: Programs lists the open classes and Events the open events (same ones as the Book page's Class / event tab), with date, time, court, fee, spots left, description and Register / Join (or Full); empty sections show "No classes/events open right now" with Book a court. Open registration form gets **Type** (Class / Event) and an optional **Description**; new migration `0008_class_kind.sql` adds `classes.kind` and `classes.description`. Admin class list shows the type. Same change in the mockup. §2, §7 updated |
| v6.56 | Fix (Gallery): coming back to the Gallery from another page, photos loaded slowly and showed stretched, and some stayed hidden after scrolling. Arriving from another page started all 157 downloads at once (the lazy-loading setting was applied after the photo address), so the on-screen ones were slow; now only photos near the screen load. Loading photos are cropped by their placeholder instead of stretched, and take their real shape as soon as their size is known. The rise-in reads photo positions live instead of saved trigger points that went stale as photos loaded. §2, §4 updated |
| v6.57 | Fix (Gallery): the photos' rise-in animation was lost when arriving from another page (the page is set up, torn down and set up again in quick succession, which snapped photos visible and left others hidden until later); whether a photo has risen in is now kept on the photo itself. Large batches rise within 0.6 s. §4 updated |
| v6.58 | Fix (Gallery): coming back from another page while scrolled down, every photo was marked shown at once (only a few visibly animated, none as you scrolled), because the Gallery looked before the new page was laid out and scrolled to the top. It now waits for that, so on arrival only the on-screen photos rise in and the rest rise in as you scroll. §4 updated |
| v6.59 | Admin console: the background photo is a bit darker (black overlay 65% instead of the public site's 45%). Same change in the mockup. §4 updated |
| v6.60 | Parallax background: the dark readability gradient now falls from the top of the screen instead of rising from the bottom (same 50% → 20% → clear). The fade where the desktop photo's bottom edge melts into the black page is unchanged. Same change in the mockup. §4 updated |
| v6.61 | Home: the "Play it." shine now repeats every 3 s (2 s sweep, then a 1 s pause) instead of playing once. Still off with reduced motion. Not in the mockup (it has no shine). §4 updated |
| v6.62 | Gallery: on arrival, the first screenful of photos (everything visible, down to the bottom edge) rises in together, then the rest rise in as you scroll. Each photo's size is now stored in `gallery.json`, so the masonry has its final layout from the first frame instead of reshuffling between columns as photos load (which used to make the first batch not match what was on screen). §3, §4 updated |
| v6.63 | Fix (Gallery): arriving from another page downloaded all 157 photos at once. The Gallery now starts each photo's download itself when it comes within 600 px of the screen (about 25 photos on arrival instead of 157), on first visits and when coming from another page alike. §3 updated |
| v6.64 | Courts: Tennis Court 1 and Pickleball Courts 1 and 2 now show the client's court layout images (court cards on Home and Courts, Book court picker, cart), shown whole on the images' green. The two pickleball images were cropped to the same size and position so they match. Not in the mockup. §14 updated |
| v6.65 | Courts: the court image boxes are now portrait (2:3) instead of landscape (4:3), so the tall pickleball layouts fill their cards with little space at the sides; applies to the court cards (Home, Courts), the Book court picker and the cart thumbnails. §14 updated |
| v6.66 | Courts: the space around the court images is now blank (the card's dark background) instead of green. §14 updated |
| v6.67 | Courts: the pickleball court images are now the same height as the tennis court image (every court image box has the tennis image's 462 × 482 shape; the pickleball images are narrower, with blank space at their sides). §14 updated |
| v6.68 | Brand: new browser tab icon (the Smash Corner badge, white on black) on every page, plus an Apple touch icon; the public header logo is now the same badge instead of the lavender/lime square mark (footer and admin sidebar unchanged). Not in the mockup. §14 updated |
| v6.69 | Gallery: the first 20 photos now download in the background on the first page a visitor opens, so opening the Gallery later shows them straight away and only the rise-in plays; the rest still rise in as you scroll. Fix: on arrival some on-screen photos could stay hidden until you scrolled (tiles were too short until their photo arrived); the tiles now carry each photo's shape. §3 updated |
| v6.70 | Parallax background photo (desktop/tablet) is now `scbgphoto4.jpg` (1600×1066) instead of `scbgphoto3.jpg`; same framing, scrim and drift. Phones keep `scbgphoto1.jpg`. Same change in the mockup. §4 updated |
| v6.71 | Parallax background (desktop/tablet) zoomed out: the photo is now 85% of the screen width (was full width), centred, its left and right edges fading into black. Adjustable via `SCALE` in `ParallaxBackground.tsx`. Phones unchanged. Same change in the mockup. §4 updated |
| v6.72 | Parallax background photo (desktop/tablet) is now `scbgphoto4.png`, a portrait photo (1066×1599), replacing the landscape `scbgphoto4.jpg`. Same 85% width and side fades, so on desktop it is much taller than the screen and appears zoomed in; scrolling pans down through it. Phones keep `scbgphoto1.jpg`. Same change in the mockup. §4 updated |
| v6.73 | Home hero: the headline ("It all begins with a ball. / Life's a court. / Play it.") now has a black outline around its letters (0.08em stroke under the fill), so it stands out against the background photo. Same change in the mockup. §3 "Home hero" updated |
| v6.74 | Fix: the black outline on the hero's shimmering "Play it." line was broken (the outline ate into the letters and the shimmer gradient bled into it). The line is now two layers: the black outline underneath and the shimmering letters on top, still swept by the same shine animation. Site only (the mockup's "Play it." has no shimmer). §3 "Home hero" unchanged |
| v6.75 | Parallax background photo (desktop/tablet) is now `scbgphoto5.png` (landscape 2560×1440) instead of the portrait `scbgphoto4.png`; same 85% width, side fades and drift. Phones keep `scbgphoto1.jpg`. Same change in the mockup. §4 updated |
| v6.76 | Parallax background (desktop/tablet) is full width again (`SCALE` = 1, was 0.85), with no side fades; the side fades come back automatically if `SCALE` is set below 1. Same change in the mockup. §4 updated |
| v6.77 | Readability over the background photo: black outlines (drawn under the letters) on the section titles ("Three courts. One corner.", "Why choose us", …; 0.08em, like the hero headline) and on the plain text with no background of its own: the hero lead line and facts row ("Quezon City · Open 7 AM daily · Rackets and balls for rent"), section intro lines and page-top intro lines (0.14em, so it shows at body size). The eyebrow pills above section titles ("Our Courts", "Why Smash Corner", …) no longer have the chartreuse dot; their padding is now even on both sides. Same change in the mockup. §4 updated |
| v6.78 | The eyebrow pills above section titles ("Our Courts", "Why Smash Corner", …) now have a solid lavender background with near-black (`#050505`) text, instead of a lavender outline with lavender text. Same change in the mockup. §4 updated |
| v6.79 | Home hero: the lead line "Tennis and pickleball courts in Quezon City. Book in under a minute." is now a frosted dark pill (55% near-black, 8 px backdrop blur, fully rounded) with light text (#f5f5f5, 1.125rem, weight 500) instead of black-outlined grey text; "Book in under a minute." is in the CTA lime, bold. Smaller (1rem) and wraps on screens below 640 px. Headline, search bar and facts row unchanged. Same change in the mockup. §3 "Home hero" and §4 updated |
| v6.80 | Home hero: reverted v6.79. The lead line "Tennis and pickleball courts in Quezon City. Book in under a minute." is back to plain muted text with the black outline (no frosted pill, no lime "Book in under a minute."). Same change in the mockup. §3 "Home hero" and §4 updated |
| v6.81 | Home hero: the lead line "Tennis and pickleball courts in Quezon City. Book in under a minute." restyled for easy reading: near-white, slightly larger (1.15rem; 1rem on small phones), medium weight, no outline, with a soft dark glow behind the letters. Same change in the mockup. §3 "Home hero" and §4 updated |
| v6.82 | Home hero: removed the soft dark glow (text-shadow) behind the lead line; it is now plain near-white text, 1.15rem, weight 500, with no outline or shadow. Same change in the mockup. §3 "Home hero" updated |
| v6.83 | Home hero: reverted v6.81–v6.82. The lead line is back to plain muted text with the black outline (as in v6.80). Same change in the mockup. §3 "Home hero" and §4 updated |
| v6.84 | Home hero: the lead line ("Tennis and pickleball courts in Quezon City. Book in under a minute.") and the facts row ("Quezon City · Open 7 AM daily · Rackets and balls for rent") moved inside the search bar's card, as a small note on top and a footnote under a thin divider; no outlines on them any more. The whole card glides up in the entrance animation. Site only (the mockup's hero still has the older layout without the search bar and facts row). §3 "Home hero" and §4 updated |
| v6.85 | Secondary buttons (`.btn-ghost`: "Court details", "Full gallery", Back, …) are now solid black with white text and a faint edge instead of lavender outlines; on hover the text turns lavender and the border trace draws a lavender line around the button (no more solid lavender fill). Applies everywhere the style is used, admin console included (admin ghost buttons without a trace just turn their text lavender). Same change in the mockup. §4 and §14 updated |
| v6.86 | Secondary buttons: v6.85's solid black reverted. The buttons beside section titles ("Court details", "Full gallery"), which sit on the background photo, are now just a black outline and black text with no fill, filling with lavender on hover (text stays black, the border trace draws in black). All other secondary buttons (on dark cards, panels, the booking flow, the gallery viewer, the admin) are back to the lavender outline, since black would be invisible there. Same change in the mockup. §14 updated |
| v6.87 | Section intro lines and page-top intro lines (e.g. "A full-size tennis court and two pickleball courts…", the Courts page's "One tennis court and two pickleball courts, all lit for evening play…") now sit in their own sporty block: dark translucent panel, chartreuse bar on the left, clipped bottom-right corner, light text, no outline. Same change in the mockup. §4 updated |
| v6.88 | Section and page intro blocks are now solid yellow-green (`brand-chartreuse`) with violet text instead of the dark see-through panel, with a violet bar down the left, violet "///" diagonal stripes at the right end and the clipped bottom-right corner. Same change in the mockup. §4 updated |
| v6.89 | Home "Our Courts": the intro line "A full-size tennis court and two pickleball courts, each bookable by the hour from 7 AM to 10 PM." is now a tennis-court block (green court with white lines, rounded bottom, dark slab shadow) with a crosshatched net and two yellow-capped posts across the top, from the client's design. Other intro blocks stay yellow. New `leadStyle="court"` option on `SecHead`. Same change in the mockup. §4 updated |
| v6.90 | Home "Our Courts" court block: the net now sits directly on the court (it was floating 2 px above it, leaving a gap). Same change in the mockup. §4 updated |
| v6.91 | Home "Our Courts" court block: the net now has a thick white band (5 px) along its top edge, like a real tennis net's headband, with a thin dark line under it separating it from the mesh. Same change in the mockup. §4 updated |
| v6.92 | Home "Our Courts" court block: the court is now yellow-green (`brand-chartreuse`) instead of green, with violet text (white text would not read on yellow); white court lines, net and posts unchanged. Same change in the mockup. §4 updated |
| v6.93 | Home "Our Courts" court block: the slab shadow under the court is now white instead of dark violet. Same change in the mockup. §4 updated |
| v6.94 | Home "Our Courts" court block: the slab shadow under the court is dark violet again (reverts v6.93's white). Same change in the mockup. §4 updated |
| v6.95 | Home "Our Courts" court block is 20% smaller overall (text, court, net and posts scaled to 80%). Same change in the mockup. §4 updated |
| v6.96 | Home "Our Courts" court block: removed the slab shadow under the court. Same change in the mockup. §4 updated |
| v6.97 | Phones (below 700 px): the section-title buttons ("Court details", "Full gallery", …) are lavender again (lavender outline and text), like the other secondary buttons; desktop keeps the black outline. Same change in the mockup. §14 updated |
| v6.98 | Home "Our Courts" court block: the line "A full-size tennis court and two pickleball courts…" is now in the brand's sport face (Barlow Condensed, used on buttons and eyebrows), bold italic capitals, instead of the body font. Same change in the mockup. §4 updated |
| v6.99 | Home "Our Courts" court block: the line is now in Fredoka, a soft rounded font (semi-bold, normal case), instead of Barlow Condensed italic capitals. Fredoka added to the site fonts (`--font-fredoka`) for this block. Same change in the mockup. §4 updated |
| v7.00 | Home "Our Courts" court block: the Fredoka line is no longer bold (regular weight 400 instead of semi-bold 600); only weight 400 of Fredoka is loaded now. Same change in the mockup. §4 updated |
| v7.01 | Every section intro and page-top intro (Courts "One tennis court and two pickleball courts…", Gallery "Where the game comes to life.", Programs "Clinics for new and returning players…", Contact, Home sections, …) now uses the tennis-court block from Home "Our Courts": yellow-green court with white lines, crosshatched net with a white headband and two posts, Fredoka text, 80% size. The yellow striped block and the `leadStyle="court"` option are gone. Same change in the mockup. §4 updated |
| v7.02 | Animations: the section and page intro court blocks ("A full-size tennis court and two pickleball courts…", etc.) now drop in from above (50 px, fading in) instead of sliding in from the right, both in the Home section reveals and in the page entrance. Titles and eyebrows still come from the left. Site only (the mockup has no reveal animations). §4 updated |
| v7.03 | Intro court blocks: the court is green (`#3b6e3b`) again instead of yellow-green, with white text (violet would not read on green); lines, net, posts and font unchanged. Same change in the mockup. §4 updated |
| v7.04 | Page titles on every public page ("Pick your surface", "On the court", "Train, play, compete", "Request sent", "Out of bounds", …) now have the same black outline as the hero headline and section titles. Not in the admin console. Same change in the mockup. §4 updated |
| v7.05 | Programs & Events: the empty-state lines ("No classes open right now. Check back soon.", "No events open right now. Check back soon.") are now in **Unbounded Regular** (weight 400, newly loaded) in white, instead of muted grey Lexend Deca, so they read clearly on the background photo. Applies to every public empty-state box; the admin console is unchanged. Same change in the mockup. §4 updated |
| v7.06 | Landscape phones (540 px tall or less, held sideways): slimmer 56 px header, home hero and booking card fit on one screen, page titles capped to the screen height, smaller ticker text, court cards 3 across (from 600 px wide) so a court map isn't taller than the screen, gallery sections can shrink to 300 px. Portrait phones and desktop unchanged. Same change in the mockup. §14 updated |
| v7.07 | Background on phones and portrait screens: new portrait image `scbgphoto6.png` (wavy court-colored stripes with tennis and pickleball balls) replaces the player photo `scbgphoto1.jpg`. iPads held upright (and any portrait screen) now use this full-screen portrait framing too, fixing the large black area at the bottom of the screen in iPad portrait. Landscape tablets and desktop unchanged. Same change in the mockup. §4 updated |
| v7.08 | Background on landscape iPads (and any landscape screen 700 px+ wide that is no wider than 16:9): the desktop photo now fills the screen height (1.1 screens tall, sides trimmed, no bottom fade) and pans up as the page scrolls, fixing the large dark area at the bottom of the screen. Wider desktop screens and phones unchanged. Same change in the mockup. §4 updated |
| v7.09 | Home hero on in-between widths (e.g. iPad mini portrait, 744 px): the search bar no longer runs off the right edge (and no longer drags the headline off-screen with it). When the single row doesn't fit, sport + date share the first row and Check availability takes a full-width second row. Wider screens and phones unchanged. Build only: the mockup's hero uses the older two-field form, which already fits. "Home hero" updated |
| v7.10 | Court cards (Home and Courts): a 3-photo carousel per court with ‹ › arrows, dots and swipe, replacing the court layout image on the cards (the Book court picker and cart keep the layout image). All slots are placeholders for now; photos are added by dropping files named `<court id>-<1-3>.jpg` (or png/webp/avif) into `public/images/courts/photos/`, no code change needed. Same change in the mockup (placeholders only). §14 updated |
| v7.11 | Court card photo carousel: changing photo now animates. The new photo pushes in from the side being moved toward with a slight zoom-settle while the old one drifts back and dims (0.6 s), the arrow nudges, and the active dot stretches into a pill. Reduced motion: a quick crossfade. Same change in the mockup. §4 and §14 updated |
| v7.12 | Book page: every step now scrolls the page so the Court booking / Class / event tabs are at the top of the screen (just under the header): court/date/coach picks, Continue to details, progress-bar jumps, switching tabs, choosing a class, submitting or starting another class registration. Replaces the old jumps to the class form and coach court list |
| v7.13 | Book page court picker: each court now has the same 3-photo carousel as the Courts page (same photo files, arrows, dots, swipe, animation); a click anywhere but the arrows picks the court. Cart thumbnails show the court's first photo. Replaces the court layout images, whose files (`public/images/courts/t1.png`, `p1.png`, `p2.png`) were removed in the v7.10–v7.11 photo update and were showing as broken images. Same change in the mockup (placeholders there). §6 and §14 updated |
| v7.14 | New §21 Phase 2: lists the Phase 2 features on top of the launch site (customer accounts, coach booking, loyalty rewards, promo codes) and their customer and admin behaviour. Multiple branches and memberships are not part of Phase 2 |
| v7.15 | §21.1 Customer Accounts built: Clerk sign in / sign up pages (`/sign-in`, `/sign-up`), header account button (in the phone menu row on phones), My account page (`/account`: account card with Edit profile, Email & password, Sign out; upcoming bookings, class registrations, waitlist, past bookings; Pay now on requests awaiting payment), pre-filled booking, waitlist and class forms with a "Booking as …" / "Sign in" note, bookings linked to the account (plus guest bookings with the same verified email), and Admin → Customer Accounts list and customer page. Clerk sign-ups become Public; console access is still the admin list. New migration 0009. §7 Access and §21.1 updated |
| v7.16 | Customer Sign in page: removed the lead text under the title. Clerk's sign-in headings and "to continue to …" lines now say "Smash Corner" instead of the Clerk application name ("Smash Corner Admin"), on both the customer and admin sign-in pages. §21.1 updated |
| v7.17 | Admins no longer create their own account: Admin → Admin Accounts gets **+ Add admin** (name, email, role), which adds them to the admin list and creates their login, plus a Login column (Ready / Not set up with Create login) and Remove (not yourself, not the last super-admin), all logged. Admins sign in at /admin/sign-in with their email and a 6-digit emailed code; the admin sign-in page no longer shows a Sign up link. `npm run clerk:admins` (replaces `clerk:invite`) creates logins for everyone already on the list. §7 Access updated |
| v7.18 | Removed the admin sign-up page (`/admin/sign-up`): only `/admin/sign-in` remains, and the only sign-up is the customer one on the website (`/sign-up`). The only admin for now is the super-admin `smashcorner.dev@gmail.com`; more are added by a super-admin on Admin Accounts. Clerk's default sign-in / sign-up URLs now point to the customer pages. §7 Access updated |
| v7.19 | Clerk upgraded to Core 3 (`@clerk/nextjs` 7.12, `@clerk/backend` 3.36; the dark theme now comes from `@clerk/ui` instead of `@clerk/themes`), because the new Clerk app refuses sign-in from Core 2 SDKs ("outdated version of Clerk"). The admin sign-in page uses `<Show when=…>` in place of the removed `SignedIn` / `SignedOut`. §18 auth row corrected (it still described Supabase Auth) |
| v7.20 | Signing in on the website's Sign in page (header account button) with an admin email now opens the admin console instead of the website; customers still go back to the page they came from, or My account. Sign up behaves the same. The go-back address is limited to a path on this site. §21.1 updated |
| v7.21 | Customer sign up: refreshing the "verify your email" page no longer emails another verification link; a new link is sent only with **Resend verification email**. The step is now the site's own page instead of Clerk's (which re-sent on every load) and finishes the sign-up by itself once the link is clicked. §21.1 updated |
| v7.22 | New **Admin → Management → Promo Codes** tab (super-admins): create, edit, pause / resume and delete discount codes with % off (optional maximum discount) or a fixed ₱ amount, court bookings and/or classes & events, Everyone or customers with an account only, days of the week (Every day / Weekdays / Weekends / pick days, by the day played), valid dates, total uses (or unlimited), uses per customer and an optional minimum spend; each code's uses are listed. Customers enter codes at checkout (booking request page and class / event registration); the discount shows in the summary and is taken off the booking totals. Migration 0010. See §21.4. |
| v7.23 | Instant page switches on the website: after the first page loads, the code for every customer page is fetched in the background, so moving between pages shows the new page at once and plays its usual entrance; each page still loads its own data when opened (no data is preloaded). Admin pages are never preloaded for customers. §4 updated |
| v7.24 | New **Admin → Management → Loyalty Rewards** tab (super-admins), set up like Promo Codes: create, edit, pause / resume and delete rewards with completed bookings needed, a reward (free court hours, % off with optional maximum, fixed ₱ off, or free equipment rental) and earned once or every N bookings; each reward's uses are listed. Only customers signed in to an account earn (completed = approved court bookings made while signed in whose time has passed) and use them, one per court booking checkout (combinable with a promo code); a used reward is given back if its bookings are rejected, unpaid or cancelled. Shown on checkout, My account and the admin booking card. Migration 0011. §21.3 rewritten (replaces the single free-hours program), §7 and §21.1 updated |
| v7.25 | Fonts: the site no longer requests the missing Monument Extended files (they returned 404 on every page); headings use Unbounded until the licensed files are added. §14 updated with the steps to switch back |
| v7.26 | Accessibility + copy: on the Time step, each Booked / Held slot's "Join waitlist" button now tells screen readers its time (e.g. "3:00 PM held, join waitlist"); each cart item's **Remove** button names the court, date and time. Player counts read "1 player" (not "1 players") in the cart and the admin bookings table |
| v7.27 | Sign in / Sign up pages have one main heading (h1): the sign-in card's title (it changes with each step, e.g. "Check your email"); the "Sign in" / "Create your account" banner above it looks the same but is no longer a heading |
| v7.28 | Date step: once all of today's hours have passed, today reads "No times left today" to screen readers instead of "Closed" (still not pickable); "Closed" is kept for days the court is actually closed |
| v7.29 | Admin Dashboard no longer scrolls sideways: section headers waiting to slide in (e.g. "Today on court" below the fold) are clipped to the admin content area instead of widening the page |
| v7.30 | Class / event registration: **Register someone else** now reloads the class list, so slots left and rentals left are current (e.g. "Yes, rent one" can't be picked once the last paddle / racket is taken), and clears the previous rental choice |
| v7.31 | Promo codes: a paused code entered at checkout now says "That promo code isn't valid." (same as an unknown code) instead of "This promo code has expired."; the same applies if the code is paused or deleted between applying it and submitting. §21.4 updated |
| v7.32 | Testing: `npm run test:cleanup` now also removes promo-code and loyalty-reward uses on test orders / registrations (they blocked deleting the order) and stops with an error if any delete fails instead of skipping it |
| v7.33 | Testing: `npm run test:e2e` no longer looks up payment methods by name ("GCash" for courts, "Maya" for classes), which failed once an admin deleted or renamed them; it uses the first method shown to customers, and says so if none is shown |
| v7.34 | Gallery page: cut to **8 photos** in **4 columns of 2 that end flush (a perfect rectangle)**. Each column has 1 tall and 1 wide photo (tall one alternating top / bottom), so the columns are always the same height; nothing is cropped. Desktop tile size unchanged; tablets go from 3 to 4 columns; phones stay at 2 columns (each column 4 photos, columns 1+2 and 3+4 stacked). Lightbox shows "N of 8"; the background preload fetches these 8 instead of the first 20. `gallery.json` still lists all 157; the Home teaser is unchanged. Same change in the mockup. §2 and §3 updated |
| v7.35 | Gallery page: title renamed **"Around the court"** (was "On the court"). New **Venue section, "Inside Smash Corner"**, at the top with the client's 7 venue photos (reception, stairwell, wall lettering, lounge corridor, wayfinding signs; WebP files in `public/images/gallery/facility/`), above the court photos, which are now the **In Play section, "On the court"**. **Sticky Venue / In Play jump tabs** like the Programs / Upcoming events / Coaches tabs on Programs & Events (`PeTabs` now takes its tabs as a prop). The lightbox runs through all 15 photos and the background preload fetches all 15. Same change in the mockup. §2 and §3 updated |
| v7.36 | Gallery page: new **Courts section, "Three courts, up close"**, between Venue and In Play, with a **Courts** jump tab (tabs now Venue / Courts / In Play). It shows the court cards' current photos (same files in `public/images/courts/photos/`, so it stays in step with them): Tennis Court, Pickleball Court 1 and Pickleball Court 2, each a titled row of 3 square photos, served as resized WebP copies. Lightbox now runs through 24 photos. Same change in the mockup. §2 and §3 updated |
| v7.37 | Gallery Courts section: each court (name pill + its 3 photos) now sits in a small dark frame (site card colour, thin border, rounded corners) so the court name reads clearly over the background art. Same change in the mockup. §3 updated |
| v7.38 | Gallery Courts section: the court name pills (Tennis Court, Pickleball Court 1, Pickleball Court 2) are now in Barlow Condensed **italic** (same font, weight, size and lavender pill as before; the italic was already loaded). Same change in the mockup. §3 updated |
| v7.39 | Gallery Courts section colours: court name pills are now green (`#2f6420`, rim `#488429`, the background art's green) with yellow text (`#d4d62a`, Smash Corner Yellow Green), instead of lavender with black text; the frame around each court is now the background art's dark blue (`#2c3168`, border `#3d4384`) instead of near-black. The pill green is a deeper shade than the background green so the yellow text reaches 4.5:1 contrast. Same change in the mockup. §3 updated |
| v7.40 | Gallery Courts section colours changed again: frame around each court is now deep navy green (`#1e3a24`, border `#2f5436`) instead of dark blue; court name pills are now yellow (`#d6c955`, the background art's ball yellow) with white text instead of green with yellow text. Note: white on this yellow is low contrast (about 1.7:1). Same change in the mockup. §3 updated |
| v7.41 | Gallery Courts section: the frame around each court is now **frosted glass** (no colour of its own: a light 10% white tint with the background art blurred behind it and a thin translucent white border) instead of deep navy green; the yellow court name pills get a **2 px black outline** (same black as the site's title outlines). Same change in the mockup. §3 updated |
| v7.42 | Gallery Courts section: the white court names inside the yellow pills now have a thin black outline on the letters (same technique as the page and section titles' outline, drawn behind the letters so they keep their weight), so they read clearly on the yellow. Same change in the mockup. §3 updated |
| v7.43 | Gallery Courts section: each court's frosted-glass frame now has a **tab-shaped top**. A tab on the left holds the court name pill, then the top curves inward and drops to just above the photos (one padding above them), instead of a straight top edge. The outline is measured per court (pills differ in width) by the new `CourtFrame.tsx` and drawn as an SVG path that clips the glass and draws the thin border. Build only: the mockup still has the plain rounded frame. §3 updated |
| v7.44 | Every eyebrow pill on the site ("Our Courts", "Why Smash Corner", "Gallery", "Courts", "Facilities & Amenities", …, admin console eyebrows too) now has a thin 2 px near-black (`#050505`) outline around its lavender fill, replacing the invisible lavender border, so pill sizes are unchanged. Same change in the mockup. §4 updated |
| v7.45 | Gallery Courts section: the court name pills (Tennis Court, Pickleball Court 1, Pickleball Court 2) are now **dark green** (`#2f6420`, a deep shade of the background art's green) instead of yellow; white italic text with its thin black outline and the pill's black outline unchanged. Same change in the mockup. §3 updated |
| v7.46 | Gallery Venue and In Play sections: each photo block now sits in the same **frosted-glass frame** as the court photos, with no pill. The frame follows the outer shape of the whole block, one padding around it: In Play's columns end flush, so it is a rounded rectangle; Venue's columns end at different heights, so the frame's bottom edge steps with them (rounded corners at each step). The outline drawing is shared with the court frames (`src/lib/framePath.ts`, `PhotoFrame` in `CourtFrame.tsx`). Build only: the mockup still has no shaped frames (see v7.43). §3 updated |
| v7.47 | My account: removed the round profile circle with the initials from the account card; only the name (with "Member since") is shown. §21.1 updated |
| v7.48 | Header account button (and its phone-menu copy): signed out it is now just the person icon with no background; signed in it sits in a frosted-glass square with soft corners instead of the filled lavender circle. Clicking it plays a short squash-and-bounce animation on the icon (off with reduced motion). §21.1 updated |
| v7.49 | My account entrance animation: the account card drops in from the top; each section name (Loyalty rewards, Upcoming bookings, …) slides in from the left and its contents, including the Book a court button, slide in from the right, section by section (off with reduced motion). Also fixes v7.48's account-icon click animation, which the site-wide "no CSS animations" rule was blocking: it now runs through GSAP (Web Animations in the mockup). §21.1 updated |
| v7.50 | Three fixes. **Home search bar, phones:** the date calendar now opens below the date (as wide as the bar, page scrolls to show it) instead of upward over the lead line and sport toggle, which made the bar look cut short. **Page switches:** Home, Courts and Programs & Events now show their text and play their entrance at once and stream in the court cards / programs / events after it, with a shimmer skeleton (was about 1 s of empty screen while the database answered; page appears in ~50 ms instead of 0.4–1.3 s). **Book page:** every step (court/date picks, Continue, progress-bar jumps, a slot being taken), switching tabs, choosing a class, and submitting or starting another class registration now scroll the page so the Court booking / Class / event tabs sit just under the header (v7.12 behaviour, specced but not built until now). Build only: the mockup's search bar has no pop-up calendar, it loads no data, and it already scrolls the Book tabs into view. §3, §4, §6 updated |
| v7.51 | New shortcut address for admins: **admin.smashcorner-qc.com** opens the admin console at smashcorner-qc.com/admin. Redirect only, sign-in unchanged. §7 updated |
| v7.52 | Links shared in chats and social media now show a preview image: a screenshot of the home page hero. Same image for every page. §5 updated |
| v7.53 | New prices: tennis ₱1,100 / hour, pickleball ₱700 / hour, plus a new ₱100 entry fee for each player, once per court booking. Shown in the booking summary, court cards, cart, emails, admin and exports; new FAQ entry. Same change in the mockup. §7, §15, §19, §21 updated |
| v7.54 | Book step 4: Number of players starts blank instead of filled with the minimum; the customer enters it, and the entry fee joins the total once they do. Same change in the mockup. §15 updated |
| v7.55 | Policy page now shows the client's Tennis and Pickleball Court House Rules (without signature fields) instead of the draft booking & refund policy, on a black card. Links and the checkout / class registration tick boxes say House Rules; the refund percentages moved to the FAQ. Same change in the mockup. §6, §17 updated |
| v7.56 | Real admin accounts added: 3 super-admins (varj, var, mvr) and 3 admins (ecato, jferwelo, hvaldez), all `.smashcorner@gmail.com`. New migration `0013_admin_accounts.sql`. §7 updated |
| v7.57 | Regular admins now see and use everything except Reports: Management, Activity Log, Admin Accounts, Customer Accounts and the Dashboard revenue figure are open to them. Reports and the monthly report email stay super-admin only, and only super-admins can add or remove super-admins. Same change in the mockup. §7, §21 updated |
| v7.58 | The Dashboard's "Approved · next 7 days" card is super-admin only again; regular admins see "Class registrations to review" in its place. Same change in the mockup. §7 updated |
| v7.59 | Programs & Events: the **Coaches** section and its jump tab are removed; the page intro and search description no longer mention coaches. Same change in the mockup. §2, §3, §4, §21.2 updated |
