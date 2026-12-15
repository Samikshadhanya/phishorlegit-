# Phish or Legit?

A browser game that trains people to spot scams. Each round shows a realistic email, SMS or login page, and the player decides: **Phish** or **Legit**. After every answer the game reveals the red flags (or the trust signals) they should have noticed.

Built with plain **HTML5, CSS3 and JavaScript**. No backend, no libraries.

## Features

- **12 rounds** across three formats: email inbox, SMS thread and a browser login page
- **Indian scam types**: fake KYC updates, UPI collect requests, courier customs fees, fake job offers, electricity disconnection threats, fake tax refunds
- **Legit rounds mixed in**, because the real skill is telling them apart, not distrusting everything
- **Link preview**: hover, focus or tap a link to see where it really goes
- **Instant feedback** with the trick type and every red flag explained
- **Score, streak and rank** at the end, plus a list of the tricks that fooled you
- **Best score saved** in the browser with localStorage
- **Keyboard shortcuts**: `P` for Phish, `L` for Legit, `Enter` for next
- **Responsive** layout for phones and desktops

## How the skills were applied

| Skill | Where |
|---|---|
| HTML5 | Semantic structure (`section`, `header`, `main`, `article`) for the start, game and result screens; ARIA labels and a live region for screen readers |
| CSS3 | CSS variables for the theme, Grid and Flexbox layouts, realistic inbox / phone / browser mock-ups, animations, and a mobile media query |
| JavaScript | Game state, shuffling, scoring and streaks, rendering three message types from data, link previews, keyboard shortcuts, localStorage |

### Design decisions

- **Scenarios are data, not code.** Every round is one object in `scenarios.js`, so new rounds can be added without touching the game logic.
- **Safe rendering.** All scenario text is HTML-escaped before it is shown, and links in messages are never clickable, so the game can't send anyone to a real site.
- **Fictional brands only.** Every bank, company, domain and phone number is made up, so the game never imitates a real organization.

## Run it

Open `index.html` in any browser. That's it.

To publish it, upload the folder to GitHub Pages or drag it into Netlify Drop.

## Files

```
phish-or-legit/
├── index.html      Screens and layout
├── style.css       Theme, mock-ups, animations, responsive rules
├── app.js          Game logic
└── scenarios.js    All rounds, stored as data
```

## Add a round

Add an object to the `SCENARIOS` array in `scenarios.js`. Write links as `[[shown text|real destination]]`:

```js
{
  type: "sms",
  sender: "+91 90xxxxx001",
  time: "4:10 PM",
  body: "You won a free phone! Claim here: [[prize.example/claim|http://free-prize-claim.xyz]]",
  answer: "phish",
  category: "Fake prize",
  clues: ["Unexpected prize", "Sent from a personal number", "Link goes to an unrelated domain"]
}
```
