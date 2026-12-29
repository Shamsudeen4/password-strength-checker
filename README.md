# Password Strength & Breach Checker

A small web app that rates how strong a password is and checks whether it has appeared in a known data breach, using the [Have I Been Pwned](https://haveibeenpwned.com/Passwords) Pwned Passwords API. The password never leaves the browser.

**Live site:** https://password-strength-checker-live.vercel.app

## Features
- Live strength meter (Very weak → Very strong) with an estimated crack time
- Checklist for length, lowercase, uppercase, numbers, and symbols
- Scoring by [zxcvbn](https://github.com/dropbox/zxcvbn), which spots common passwords, words and names (including leetspeak like `P@ssw0rd`), repeats, sequences, keyboard runs and dates
- Tips for improving weak passwords
- Passphrase generator: 5 to 8 random words, created in the browser and never sent anywhere
- Breach check through HIBP using **k-anonymity**, with the exact data sent shown on screen
- Security hardening: Content Security Policy, no `innerHTML` with user input (prevents XSS), no storage or logging of the password

## How the scoring works
zxcvbn estimates how many guesses an attacker would need. The app adds two things on top:
- **Extra words:** recent years (zxcvbn only knows years up to 2019) and some Nigerian words its lists miss or rank as rare
- **Stricter labels:** they follow the crack time shown, so a password that falls in 3 hours is never called strong

The crack time assumes a stolen password database with slow hashing such as bcrypt, at 10,000 guesses per second. A site that uses a fast hash would fall far sooner. Only the first 72 characters are scored, to keep typing responsive.

## How the passphrase generator works
Words are picked from `wordlist.js` (1,187 common words) with the browser's secure random generator, `crypto.getRandomValues`. Each word adds about 10.2 bits of randomness, so the default 6 words give about 61 bits. That holds even if an attacker has the word list.

## How the breach check works (k-anonymity)
1. The browser hashes the password with SHA-1 (Web Crypto API).
2. Only the first **5 hex characters** of the hash are sent: `GET https://api.pwnedpasswords.com/range/5BAA6`
3. HIBP returns every breached hash suffix that starts with that prefix (usually several hundred), with a count for each.
4. The browser compares the remaining 35 characters locally.

The request also sends `Add-Padding: true`, so HIBP mixes in fake entries with a count of 0. This stops anyone watching the network from guessing the prefix from the response size.

The server never sees the password or its full hash.

## Running it
Open the folder with a local web server (the Web Crypto API needs a secure context):

```bash
# Option 1: Python
python -m http.server 8000
# then open http://localhost:8000

# Option 2: VS Code
# Install the "Live Server" extension and click "Go Live"
```

## Project structure
```
index.html   page layout + Content Security Policy
style.css    styling
script.js    strength analysis, HIBP lookup, passphrase generator, UI wiring
wordlist.js  words for the passphrase generator
script.test.js  unit tests
vendor/      zxcvbn 4.4.2 and its MIT license, unmodified from npm
vercel.json  build settings for the live site
```

## Publishing
Pushing to `main` on GitHub publishes the live site through Vercel. Only the files named in the `buildCommand` in `vercel.json` are published, so add any new page file there too.

## Tests
Needs Node 20+, nothing to install:

```bash
node --test
```

## Ideas for extending it
- **Backend version:** a Node/Express or Flask proxy with rate limiting and security headers (HSTS, X-Frame-Options)

## Credits
Breach data from [Have I Been Pwned](https://haveibeenpwned.com/) by Troy Hunt (CC BY 4.0). Strength estimation by [zxcvbn](https://github.com/dropbox/zxcvbn) (MIT, Dropbox).
