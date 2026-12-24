---
name: open-studio
description: Turn the sample pilates studio site into the owner's own booking site. Fits the name, wordmark, colors, copy, lesson kinds, teachers, weekly timetable, capacity, passes, cancellation deadline, contact details, tab titles and share image to the studio, connects database and storage, copies all of it with the photos, prepares the admin and switches the site to live data. Use when the user sends the setup message with their studio details, asks to fit the site to their studio, connect a database or storage ("DB 연동해줘"), receive real bookings, sell or edit passes, edit the timetable, teachers or photos in the admin, or asks why the admin does not open or a booking was not received.
---

# Open the studio

The tables, migrations and admin already exist; only the database and storage are
not connected. What visitors see now is a sample from `src/lib/sample-studio`, and
bookings stay in their own browser. This skill makes that sample the owner's
studio, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with studio details, or "우리 센터에 맞게 바꿔 줘": fit the site first
  (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:studio` succeeds and reports 0 new items (safe to rerun) |
| Admin account | The owner can sign in |
| Live | `list_envs` has `NEXT_PUBLIC_SITE_MODE` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/sample-studio/items.ts`. Note what is filled in, what is blank and what still
   says 롱라인, LONGLINE or a placeholder. If the site is already live, change it in the admin
   instead of the sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, a short Latin name for the wordmark, each class with its weekday, start time, length,
   teacher and capacity, which lessons need a private pass, each pass with its count, days and
   price, the cancellation deadline, how many people may wait, closed days (설날 and 추석 move each
   year), the refund and expiry terms, map link, owner, business number, a logo and photos if they
   have any, current members with their remaining credits, and the admin email and password
   (step 9). Do not ask again for what was given. If the owner says to decide or leaves something
   open, keep the sample there and list it at the end. Keep working on what is already known.
3. **Fit the site to the studio.** Change every place in the table below, then open the
   home, `/timetable`, `/classes`, `/teachers`, `/passes`, `/my` and `/location` at 1440px and
   390px. `grep -rniE "롱라인|longline" src public docs/brand` must find only the two browser
   storage keys and the sample pass number.
4. **Say what will happen.** A database and a public file storage will be created, the
   site copied in, and switched to the real one at the end. The setup message or a request
   to connect is the approval for the remaining steps, migration included: go on without
   asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Call `setup_database`, then `setup_storage` with `"public": true`, and run
   every returned `nextSteps`. Keep the existing schema, `src/server/db/index.ts`,
   `src/server/storage/index.ts` and `src/lib/image.ts`; do not install a generic
   scaffold over them.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the studio.** Run `pnpm seed:studio`. It uploads the photos and registers the
   teachers, the weekly timetable and the studio details with lesson kinds and passes. The sample
   bookings and the sample pass are made up, so they are not copied: every seat starts free. It
   never overwrites what the owner edited.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SITE_MODE=live`, a long random `ADMIN_AUTH_SECRET` if missing, and
   `APP_URL` (the deployed address in `upsert_envs`, `http://localhost:<PORT>` in `.env`).
   Put `SITE_URL` (the deployed address) in `upsert_envs` only. Set the admin path with
   `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too. Keep an existing
   secret, since changing it signs everyone out.
9. **Admin account.** The owner chooses the email and password. Put them in `.env` as
   `ADMIN_INITIAL_EMAIL` and `ADMIN_INITIAL_PASSWORD`, run `pnpm admin:create`, which
   removes both lines on success. Never invent or show them.
   See `src/services/admin/.ai.md`.
10. **Bring in current members.** Members who already bought credits need a pass before they can
   book. In 관리자 → 회원과 횟수권 add each one, issue the pass, then set the count and the last day
   to what they really have left. Classes already promised by phone go in through 관리자 → 예약 →
   회원 넣기. **Do not switch to live while seats already promised are still open**: ask by name.
11. **Check, then publish.** Locally compare the home and the timetable with what you checked in
   step 3 (or the sample). Request a pass on `/passes`, approve it in 관리자, book a class with
   it, cancel it and see the credit return, then delete the test member. Run `pnpm run validate`
   and `pnpm test`, commit, push, publish and open the live site.

## What to change for the studio

Use only what the owner gave. Never invent qualifications, years, reviews, awards or results;
leave out what is unknown and list it at the end. Do not promise posture correction, pain relief,
treatment or weight loss, even when the owner's own text does. Say which sentence you changed.

| What | Where |
| --- | --- |
| Wordmark, Korean name, first-screen text, address, contact | `studio` in `src/lib/sample-studio/items.ts`. Header and footer follow it. On a wide screen the letters spread across the photo; on a phone the first half goes left and the second half right, so an even number of letters looks best |
| Name, tab titles, search descriptions, admin wordmark | `src/lib/seo/site-config.ts` (also the app name) and `buildMetadata` in `src/app/(app)/*/page.tsx` |
| Lesson kinds | `lessons`. `kind` is `group` or `private` and decides which pass is used |
| Weekly timetable and capacity | `TIMETABLE` in the same file: weekdays (0 is Sunday), start, lesson, teacher, capacity |
| Teachers | `teachers` in the same file |
| Passes, expiry and refund text | `products` and `policies` |
| Booking window, closing time, cancellation deadline, waiting places | `booking`: `days`, `close` (minutes), `cancel` (hours), `waiting`. The policy texts repeat the deadline in words, so change both |
| Closed days | `hours.closures`. `12-25` repeats every year, `2027-02-08` is that day only |
| Map | A drawing of no real place. Replace `map`, or move the pin (`x`, `y` in percent) and add `mapUrl` |
| Words such as 수업, 강사, 횟수권 for another trade | `grep -rn "수업\|강사\|횟수권" src/services src/lib/booking src/server/studio` |
| Colors | The `:root` block under "롱라인 테마" in `src/app/globals.css`, the same background in `src/app/manifest.ts` and `themeColor` in `src/app/layout.tsx`. Keep text contrast at 4.5:1 or more |
| Wordmark font | The `@fontsource-variable` package imported in `src/app/layout.tsx` and `.storybook/preview.tsx`, and `--font-line`. The stretch needs a font with a width axis |
| Photos | `public/studio/`, with a 640px copy named `-s`. Keep each place's ratio: first screen 3:1 and phone 2:3 (`hero-m`), lessons, rooms, entrance and map 3:2, teachers 2:3 full length, close-ups 4:5. Without photos, keep the sample ones that still fit and give the owner the list of what to replace |
| Favicon, app icon | Edit `docs/brand/icon.html`, open it at 1024×1024, save the screenshot and run `pnpm brand:icons <picture>` |
| Share image | Edit `docs/brand/og.html`, open it at 1200×630 and save the screenshot as `public/og.png` |

## If something fails

| What you see | What to do |
| --- | --- |
| `seed:studio` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded files. |
| Photos point to an old storage | Remove `.agents/state/seed-files.json` and run it again before anything is registered. |
| "센터 정보가 아직 없어요" after switching | Step 7 did not finish. Take `NEXT_PUBLIC_SITE_MODE` out, publish, finish step 7, then switch again. |
| Something did not change on a rerun | Intended: teachers, classes and details the owner edited or removed are never overwritten. Edit them in the admin. |
| A member cannot book | Check in this order: the pass is approved, the class kind matches the pass, credits left, the last day, then the closing time. |
| A freed seat did not go to the person waiting | After the cancellation deadline waits are not promoted, because they could not cancel for free. The seat is open to anyone. |
| Admin sign-in fails only on the live site | `APP_URL` must be the exact address the owner opens. |

## Tell the user

- What still uses the sample: photos, texts, qualifications, prices and refund terms the owner did
  not give.
- Give the full admin address and say where things are: 예약 for each day's roster, attendance,
  phone bookings and a class off for one day; 회원과 횟수권 to approve requests after payment and to
  extend passes; 주간 시간표; 강사; 센터 정보.
- Members do not sign up. They book with the pass number and phone number, so give each member
  their number.
- Nobody is notified automatically. New requests and people moved up from the wait are marked in
  the admin; the owner calls or texts them. There is no online payment.
- Names and phone numbers are kept until the owner deletes the member. The consent text promises
  one year after the last class.
- Refund and expiry terms are the studio's responsibility. Ask them to read the text once more.

## Do not

- Do not switch to live before step 7 succeeds.
- Do not edit `src/lib/sample-studio` to change a live site. Use the admin.
- Do not delete `src/lib/sample-studio` or `public/studio`: stories and tests use them.
- Do not write a booking without its seat and its credit, and do not remove the primary keys of
  `class_seats` and `pass_uses` or the unique index of `bookings`: they stop overbooking.
