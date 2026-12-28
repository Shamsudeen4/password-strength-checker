"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { analyze, sha1Hex, generatePassphrase, randomInt } = require("./script.js");
const { WORDLIST } = require("./wordlist.js");

const VERY_WEAK = 0, WEAK = 1, FAIR = 2, VERY_STRONG = 4;

test("predictable passwords are very weak, however long", () => {
  const weak = [
    "123456", "abc123", "trustno1", "Tru5tn0!", "P@ssw0rd", "Password123!",
    "a".repeat(20), "a".repeat(200), "ab".repeat(10), "passwordpassword",
    "12345678901234567890123456789012", "qwertyuiopasdfghjkl",
  ];
  for (const pw of weak) assert.equal(analyze(pw).score, VERY_WEAK, pw);
});

test("random passwords and passphrases are very strong, with no advice", () => {
  const strong = [
    "xK9#mQ2$vL7!pR", "correct horse battery staple", "hello-correct-horse-battery-staple-92",
  ];
  for (const pw of strong) {
    const result = analyze(pw);
    assert.equal(result.score, VERY_STRONG, pw);
    assert.deepEqual([...result.warnings, ...result.tips], [], pw);
  }
});

test("ordinary words are not treated as random letters", () => {
  assert.ok(analyze("sunflower").score <= WEAK);
  assert.ok(analyze("elephant garden").score <= FAIR);
});

test("recent years and local words are recognised", () => {
  const year = new Date().getFullYear();
  for (const pw of ["naija", "Lagos2024", `Lagos${year}`, `Password${year}!`]) {
    assert.ok(analyze(pw).score <= WEAK, pw);
  }
});

test("anything below strong comes with a tip", () => {
  for (const pw of ["password", "naija", "Lagos2024", "elephant garden"]) {
    assert.ok(analyze(pw).tips.length > 0, pw);
  }
});

test("handles empty, non-ASCII and very long input", () => {
  for (const pw of ["", "İşğ🔒ñandú", "xK9#mQ2$vL7!pR".repeat(1000)]) {
    assert.ok(Number.isFinite(analyze(pw).guessesLog10));
  }
});

test("sha1Hex matches a known hash", async () => {
  assert.equal(await sha1Hex("password"), "5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8");
});

test("word list is large, unique and plain lowercase", () => {
  assert.ok(WORDLIST.length >= 1024);
  assert.equal(new Set(WORDLIST).size, WORDLIST.length);
  for (const word of WORDLIST) assert.match(word, /^[a-z]{3,10}$/);
});

test("generated passphrases use the requested number of listed words", () => {
  for (const count of [5, 6, 7, 8]) {
    const words = generatePassphrase(count).split("-");
    assert.equal(words.length, count);
    for (const word of words) assert.ok(WORDLIST.includes(word), word);
  }
});

test("generated passphrases differ and rate very strong", () => {
  const phrases = Array.from({ length: 50 }, () => generatePassphrase(5));
  assert.equal(new Set(phrases).size, phrases.length);
  for (const phrase of phrases) assert.equal(analyze(phrase).score, VERY_STRONG, phrase);
});

test("randomInt stays in range and redraws biased values", (t) => {
  const seen = new Set(Array.from({ length: 1000 }, () => randomInt(5)));
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4]);

  // 2^32 - 1 is past the last full multiple of 5, so it must be redrawn.
  const draws = [2 ** 32 - 1, 7];
  t.mock.method(crypto, "getRandomValues", (buffer) => { buffer[0] = draws.shift(); return buffer; });
  assert.equal(randomInt(5), 2);
  assert.equal(draws.length, 0);
});
