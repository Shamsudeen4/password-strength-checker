"use strict";

/* ============================================================
   PART 1 — STRENGTH ANALYSIS (runs entirely in the browser)
   ============================================================ */

// zxcvbn (vendor/zxcvbn.js) estimates how many guesses a password would take,
// using lists of common passwords, words and names plus pattern matching.
// The browser gets it from its own <script> tag; Node (the tests) requires it.
const estimateGuesses = typeof zxcvbn !== "undefined" ? zxcvbn : require("./vendor/zxcvbn.js");

// Local words that zxcvbn's mostly American lists miss or rank as rare.
const LOCAL_WORDS = ["nigeria", "naija", "lagos", "jesus", "blessing"];

// zxcvbn dates from 2017 and doesn't recognise years after 2019,
// so give it every year from 2010 to next year, newest first.
const RECENT_YEARS = [];
for (let y = new Date().getFullYear() + 1; y >= 2010; y--) RECENT_YEARS.push(String(y));

const EXTRA_WORDS = [...LOCAL_WORDS, ...RECENT_YEARS];

// zxcvbn slows down sharply on long input. 72 characters is plenty to judge.
const MAX_ANALYZED = 72;

// Guesses (as a power of 10) needed to reach scores 1-4. At the 10,000 guesses
// per second used for the crack time, that's about 2 minutes, 3 hours, 12 days
// and 30 years. Stricter than zxcvbn's own score, which calls 3 hours strong.
const SCORE_LIMITS = [6, 8, 10, 13];

function analyze(pw) {
  const rules = {
    length: pw.length >= 12,
    lower: /[a-z]/.test(pw),
    upper: /[A-Z]/.test(pw),
    digit: /\d/.test(pw),
    symbol: /[^A-Za-z0-9]/.test(pw),
  };

  const result = estimateGuesses(pw.slice(0, MAX_ANALYZED), EXTRA_WORDS);
  const score = SCORE_LIMITS.filter((limit) => result.guesses_log10 >= limit).length;

  // Only give advice when the password needs it.
  const warnings = [];
  let tips = [];
  if (score < 3) {
    if (result.feedback.warning) warnings.push(result.feedback.warning);
    tips = result.feedback.suggestions;
    if (tips.length === 0) tips = ["Add another word or two. Uncommon words are better."];
  }

  return {
    rules,
    guessesLog10: result.guesses_log10,
    score,
    warnings,
    tips,
    // Offline attack on a stolen, slowly hashed (e.g. bcrypt) password.
    crackTime: result.crack_times_display.offline_slow_hashing_1e4_per_second,
  };
}

/* ============================================================
   PART 2 — BREACH CHECK (Have I Been Pwned, k-anonymity)
   ============================================================ */

// Hash with SHA-1 using the browser's built-in Web Crypto API.
async function sha1Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-1", bytes);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

async function checkPwned(pw) {
  const hash = await sha1Hex(pw);
  const prefix = hash.slice(0, 5);  // the ONLY part that leaves the browser
  const suffix = hash.slice(5);     // stays here; we compare locally

  // Add-Padding makes HIBP mix in fake entries (count 0), so the size of the
  // encrypted response can't hint at which prefix was requested.
  const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
    headers: { "Add-Padding": "true" },
  });
  if (!res.ok) throw new Error(`HIBP returned ${res.status}`);

  // Response is lines of "SUFFIX:COUNT"
  const body = await res.text();
  for (const line of body.split("\n")) {
    const [s, count] = line.trim().split(":");
    if (s === suffix) return { hash, prefix, count: parseInt(count, 10) };
  }
  return { hash, prefix, count: 0 };
}

/* ============================================================
   PART 3 — PASSPHRASE GENERATOR
   ============================================================ */

// From wordlist.js: its own <script> tag in the browser, require() in Node.
const passphraseWords = typeof WORDLIST !== "undefined" ? WORDLIST : require("./wordlist.js").WORDLIST;

// A secure random whole number from 0 to max - 1. Math.random() is predictable,
// so it must never be used for passwords. Values past the last full multiple of
// max are redrawn; otherwise "% max" would make some words slightly likelier.
function randomInt(max) {
  const limit = Math.floor(2 ** 32 / max) * max;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer); while (buffer[0] >= limit);
  return buffer[0] % max;
}

function generatePassphrase(wordCount) {
  return Array.from({ length: wordCount }, () => passphraseWords[randomInt(passphraseWords.length)]).join("-");
}

/* ============================================================
   PART 4 — WIRING UP THE PAGE
   ============================================================ */

// Guard so the analysis functions can also be loaded in Node for testing.
if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  const input = $("pw");
  const COLORS = ["var(--s0)", "var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)"];
  const LABELS = ["Very weak", "Weak", "Fair", "Strong", "Very strong"];

  // Goes up on every edit and every check, so a slow response for an older
  // password can be recognised and ignored.
  let currentCheck = 0;

  function render() {
    const pw = input.value;
    currentCheck++;
    $("check-btn").textContent = "Check for breaches";
    $("breach-result").textContent = "";
    $("breach-result").className = "result";
    $("hash-demo").textContent = "";
    $("check-btn").disabled = pw.length === 0;

    if (!pw) {
      $("meter-fill").style.width = "0";
      $("strength-label").textContent = "—";
      $("strength-label").style.color = "";
      $("crack-time").textContent = "";
      $("warnings").replaceChildren();
      document.querySelectorAll("#checklist li").forEach((li) => li.classList.remove("ok"));
      return;
    }

    const r = analyze(pw);
    $("meter-fill").style.width = `${(r.score + 1) * 20}%`;
    $("meter-fill").style.background = COLORS[r.score];
    $("strength-label").textContent = LABELS[r.score];
    $("strength-label").style.color = COLORS[r.score];
    $("crack-time").textContent = `Time to crack: ${r.crackTime}`;

    document.querySelectorAll("#checklist li").forEach((li) => {
      li.classList.toggle("ok", r.rules[li.dataset.rule]);
    });

    // textContent (not innerHTML) so user input can never inject HTML — avoids XSS.
    const item = (text, className) => {
      const li = document.createElement("li");
      li.className = className;
      li.textContent = text;
      return li;
    };
    $("warnings").replaceChildren(
      ...r.warnings.map((w) => item(w, "warning")),
      ...r.tips.map((t) => item(t, "tip")),
    );
  }

  input.addEventListener("input", render);

  $("toggle").addEventListener("click", () => {
    const hidden = input.type === "password";
    input.type = hidden ? "text" : "password";
    $("toggle").textContent = hidden ? "Hide" : "Show";
    $("toggle").setAttribute("aria-label", hidden ? "Hide password" : "Show password");
  });

  $("check-btn").addEventListener("click", async () => {
    const btn = $("check-btn");
    const out = $("breach-result");
    const thisCheck = ++currentCheck;
    btn.disabled = true;
    btn.textContent = "Checking…";
    out.className = "result";
    out.textContent = "";

    try {
      const { hash, prefix, count } = await checkPwned(input.value);
      if (thisCheck !== currentCheck) return; // password was edited meanwhile

      // Show exactly what was sent vs. kept private
      const demo = $("hash-demo");
      const sent = document.createElement("span");
      sent.className = "sent";
      sent.textContent = prefix;
      demo.replaceChildren("SHA-1: ", sent, hash.slice(5), " — only the highlighted part was sent.");

      if (count > 0) {
        out.classList.add("bad");
        out.textContent = `⚠ Seen ${count.toLocaleString()} ${count === 1 ? "time" : "times"} in known data breaches. Don't use this password anywhere — attackers already have it in their wordlists.`;
      } else {
        out.classList.add("good");
        out.textContent = "✓ Not found in any known breach. (That's good, but it still needs to be strong.)";
      }
    } catch (err) {
      if (thisCheck !== currentCheck) return;
      out.classList.add("bad");
      out.textContent = `Couldn't reach the breach database: ${err.message}. Check your connection and try again.`;
    } finally {
      if (thisCheck === currentCheck) {
        btn.disabled = false;
        btn.textContent = "Check for breaches";
      }
    }
  });

  function newPassphrase() {
    $("phrase").textContent = generatePassphrase(Number($("word-count").value));
    $("phrase-box").hidden = false;
    $("copy-status").textContent = "";
  }

  $("generate").addEventListener("click", newPassphrase);
  $("word-count").addEventListener("change", newPassphrase);

  $("copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("phrase").textContent);
      $("copy-status").textContent = "Copied.";
    } catch {
      $("copy-status").textContent = "Couldn't copy. Select the text and copy it yourself.";
    }
  });

  $("use-phrase").addEventListener("click", () => {
    input.value = $("phrase").textContent;
    render();
    input.focus();
  });
}

if (typeof module !== "undefined") module.exports = { analyze, sha1Hex, generatePassphrase, randomInt };
