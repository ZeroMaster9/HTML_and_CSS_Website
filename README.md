# Zero Motors website

A working car dealership website for MG models in Egypt, built with plain HTML, CSS and JavaScript. No framework, no build step, no server.

## What you can do

- **Home:** featured-car carousel (buttons, dots, arrow keys, auto-play that stops on hover) and the model line-up.
- **Our cars:** search, filter by type and price, sort, compare up to 3 cars side by side.
- **Price it:** pick a paint option and see the drive-away total (retail price, registration fee, first year excise duty, paint), plus an estimated monthly payment from your down payment, years and interest rate.
- **Reserve:** sign in, choose a branch, a date and a reason (test drive, buy, finance), and get a reference number.
- **Accounts:** sign up, sign in, sign out, delete account. My account lists your reservations and lets you cancel them.
- **Contact:** validated form with a reference number and a ready-to-send email.
- **Locations and About:** the three branches with map links, a "Reserve here" shortcut, and an FAQ.
- Works on phones (menu button, responsive layout) and with the keyboard.

## Important limit

There is no server. Accounts, reservations and contact messages are saved in the browser's `localStorage` on the device you use, so they are not shared between devices and the dealership does not receive them. Passwords are hashed with SHA-256 and a random salt before saving. That is fine for a demo, but not real security. To take real reservations you would add a backend and move the code in `js/app.js` (`Zero.signUp`, `Zero.reserve`, `Zero.saveMessage`) to API calls.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

then visit http://localhost:8000. It also works on GitHub Pages. Fonts and icons load from Google Fonts and cdnjs.

## Structure

```
index.html                  Redirects to the home page
zero-motors-home-page.html  Home
view-our-cars.html          Car list, compare, price calculator, reservation
sign-up.html                Create account and sign in
account.html                Profile and reservations
contact-us.html             Contact form
locations.html              Branches
about-us.html               About and FAQ
css/styles.css              Styling
js/data.js                  Car, paint and branch data
js/app.js                   Shared code: header, footer, accounts, reservations
js/*.js                     One file per page
Images/                     Pictures
```

To add a car, add an entry to `js/data.js`.

## License

Unlicense. See `LICENSE`.
