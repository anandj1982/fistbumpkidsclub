# Enrolment form: how it works

The **Enrol** section of fistbump.kids lets parents apply online. Each application is emailed to **anandnjp2026@gmail.com**, and the parent gets an automatic copy. No payment is taken on the website: you call the parent to confirm the start date and fees.

## Where it lives

| File | What it holds |
|---|---|
| `index.html` | The `<section id="enrol">` block (after Pricing): the form, in 5 steps, and the thank-you panel. Also the **Enrol** links in the menu and footer, the hero's **Enrol Now** button, the **Enrol in Core / Plus** buttons on the pricing cards, and an FAQ entry. |
| `styles.css` | The `/* enrolment */` block: form layout, numbered steps, error highlighting, thank-you panel. On phones (below 560px) the two columns stack into one. |
| `script.js` | The `ENROL_EMAIL` setting at the top, and the `// ===== Enrolment form` block: age check, validation, the email, confirmation and fallback. |

## What the parent fills in

1. **Child's details:** full name, date of birth (ages 3–10 only; the age shows as they type), gender (optional), class, school.
2. **Parent / guardian:** name, relationship, mobile, email, alternate mobile (optional), area, home address.
3. **Plan & start date:** Core, Plus or Day Pass; billing monthly or yearly (15% off); start date (today or later); sibling discount; school pick-up yes or no; dismissal time; external trainings needing transport.
4. **Health & safety:** allergies or medical needs (optional), emergency contact name and mobile, people allowed to pick up the child.
5. **Last things:** how they heard about Fist Bump, notes, and three tick-boxes:
   - details are correct (required)
   - safety and OTP pick-up policy (required)
   - photo consent (optional)

Fields marked * are required.

## What happens when they press "Submit Enrolment"

1. **Checks in the browser.** The form is not sent if:
   - any required field is empty
   - a mobile number isn't 10 digits (+91 and a leading 0 are removed automatically)
   - the email address is invalid
   - the child is outside 3–10 years on the start date
   - the start date is in the past

   Problem fields turn red, the first one is focused, and a message says what to fix.
2. **Reference number.** A number like `FB-261210-7NQH` is created: `FB` + date (YYMMDD) + 4 random characters.
3. **Email.** The details are sent as JSON to `https://formsubmit.co/ajax/anandnjp2026@gmail.com`:
   - `_subject`: "New enrolment: <child> (<plan>) — <reference>", so each email is easy to find.
   - `_template: table`: the email arrives as a neat two-column table.
   - `_replyto`: the parent's email, so pressing Reply in Gmail answers the parent.
   - `_autoresponse`: the parent automatically receives a thank-you email with the reference number.
4. **Confirmation.** On success, the form is replaced by a thank-you panel. It shows the reference number, the child's name, the plan and start date, and who you'll call. **Enrol another child** brings back an empty form.
5. **If sending fails** (FormSubmit not activated, no internet, ad blocker), everything the parent typed stays in the form. The message offers to retry, a WhatsApp link with the enrolment summary already typed in, and your phone number.
6. **Spam protection.** A hidden `_honey` field that people never see. Bots that fill it in are silently ignored.

## One-time setup: activate FormSubmit

FormSubmit sends nothing until the address is activated. The enquiry form and the enrolment form use the same address, so one activation covers both.

1. Deploy the site.
2. Open https://www.fistbump.kids (the live site, not a file on your Mac) and submit a test enrolment.
3. In **anandnjp2026@gmail.com**, open the email from FormSubmit (check Spam and Promotions) and click **Activate Form**.
4. Submit the test again. The enrolment email should arrive.

## Changing things later

| To change | Edit |
|---|---|
| The email that receives enrolments | `ENROL_EMAIL` at the top of `script.js` (then activate FormSubmit again) |
| Plans or prices in the dropdown | the `<select name="plan" id="enrolPlan">` options in `index.html`; keep `value="Core"` etc. matching the pricing buttons |
| Allowed ages | the `age < 3 \|\| age > 10` checks in `script.js` and the "Ages 3 to 10" text in `index.html` |
| Class list | the `<select name="grade">` options in `index.html` |
| The parent's thank-you email text | `_autoresponse` in `script.js` |
| Add a field | add an input with a `name` in `index.html`, then add a line for it in the `payload` in `script.js` |

## Limits

- FormSubmit's free plan is fine for a club's volume, but it is a third-party service. Keep enrolments by saving the emails in a Gmail label, for example "Fist Bump Enrolments".
- Enrolment emails include children's health details: don't forward them outside the team.
- Parents can't log in or see their applications later. That needs a backend and database, for example Firebase or Supabase.
- To take fees online, add a payment link from a provider such as Razorpay after you confirm the enrolment. Never collect card details on this site.
