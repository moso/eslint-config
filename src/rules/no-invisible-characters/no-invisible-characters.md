# `@moso/no-invisible-characters`

Disallow invisible characters.

## Rule Details

Zero-width and other invisible Unicode characters (zero-width space, soft hyphen, variation selectors, tag characters, ...) are indistinguishable from normal code in most editors, yet change string comparisons, identifiers, and regexes at runtime - accidentally via copy-paste, or deliberately as an obfuscation vector. This rule scans every token and comment against a generated invisible-character pattern and reports matches. The fixer rewrites them as visible escape sequences (`a\u200Bb`) so intent is explicit. Regex literals keep their flags; there is no fix where escaping would change the runtime value: templates passed to a tag (`` String.raw`...` ``, which reads the raw text) and characters above U+FFFF in a regex without the `u`/`v` flag.

The bidi control characters U+061C, U+202A-U+202E and U+2066-U+2069 are reported by `@moso/no-bidi` instead, so each character is reported by one rule only. Keep both rules on.

Emoji are built from some of these characters, so they are allowed inside an emoji sequence and reported everywhere else:

- Zero-width joiner (U+200D) between two emoji, after an optional skin tone or U+FE0F (`👩‍💻`, `👩🏽‍💻`, `🏳️‍🌈`)
- Presentation selectors U+FE0E/U+FE0F directly after an emoji or a keycap base `#`, `*`, `0`-`9` (`❤️`, `↩︎`, `1️⃣`)
- Tag characters (U+E0020-U+E007F) in a subdivision flag: 🏴 followed by at most 7 tags (`🏴󠁧󠁢󠁳󠁣󠁴󠁿`)

Other variation selectors (U+FE00-U+FE0D) and every other invisible character are always reported.

## Examples

### ❌ Incorrect

```js
// The string contains a RAW U+200B (ZERO WIDTH SPACE) - invisible in the
// editor, but 'a<U+200B>b' !== 'ab' at runtime
const label = 'a<U+200B>b';

// A zero-width joiner between ordinary letters
const name = 'a<U+200D>b';
```

### ✅ Correct

```js
// The fixer output: the invisible character is a visible escape sequence
const label = 'a\u200Bb';

// Emoji keep their joiners and selectors
const status = '✔️ done 👩‍💻';
```

## When Not To Use It

Fixtures that test Unicode handling itself may need raw invisible characters - disable per-file there. Everywhere else, keep it on; like `no-bidi`, this is a supply-chain/security guard.

## Attributes

- Type: Problem
- [x] :white_check_mark: Recommended
- [x] :wrench: Fixable
- [ ] :bulb: Suggestions
- [ ] :gear: Configurable
- [ ] :thought_balloon: Requires type information

---

Inspired by: https://dimensiondev.github.io/eslint-plugin/src/rules/unicode/no-invisible
