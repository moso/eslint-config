/* eslint-disable no-template-curly-in-string */
import { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';

import plugin from '../index';
import { runTest } from '../tests';
import module from './no-invisible-characters';

describe('ownership split with no-bidi', () => {
    const linter = new Linter();
    const config: Linter.Config = {
        plugins: { '@moso': plugin },
        rules: { '@moso/no-bidi': 'error', '@moso/no-invisible-characters': 'error' },
    };
    const reportingRules = (hex: string) => linter.verify(`"a${String.fromCodePoint(Number.parseInt(hex, 16))}b"`, config).map(({ ruleId }) => ruleId);

    it.each(['061C', '202A', '202B', '202C', '202D', '202E', '2066', '2067', '2068', '2069'])('reports U+%s only through no-bidi', (hex) => {
        expect(reportingRules(hex)).toStrictEqual(['@moso/no-bidi']);
    });

    it.each(['200B', '200C', '200E', '200F', '2060', '2061', '2062', '2063', '2064', '2065', '206A', '206B', '206C', '206D', '206E', '206F'])('reports U+%s only through no-invisible-characters', (hex) => {
        expect(reportingRules(hex)).toStrictEqual(['@moso/no-invisible-characters']);
    });
});

const valids = [
    'ABC',
    'false',
    'true',
    'null',
    'const answer = 1;',
    'const re = /plain/u;',
    'const template = `plain`;',
    'class Example { #hidden = 1; }',
    'const element = <div className="x">text</div>;',
    '// plain line comment\n/* plain block comment */',
    // Emoji sequences built from ZWJ, presentation selectors and tags
    'const heart = "\u{2764}\u{FE0F}";',
    'const coder = "\u{1F469}\u{200D}\u{1F4BB}";',
    'const coder = "\u{1F469}\u{1F3FD}\u{200D}\u{1F4BB}";',
    'const flag = "\u{1F3F3}\u{FE0F}\u{200D}\u{1F308}";',
    'const flag = "\u{1F3F3}\u{FE0F}\u{200D}\u{26A7}\u{FE0F}";',
    'const scotland = "\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}";',
    'const keycap = "1\u{FE0F}\u{20E3}";',
    'const backref = "\u{21A9}\u{FE0E}";',
    'const template = `\u{1F469}\u{200D}\u{1F4BB}`;',
    'const re = /\u{2764}\u{FE0F}/u;',
    'const element = <p>Thanks \u{2764}\u{FE0F}</p>;',
    '// \u{2714}\u{FE0F} done',
];

runTest({
    module,
    valid: valids,
    invalid: [
        {
            code: '"\u{E0100}example\u{E0100}"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"\\u{E0100}example\\u{E0100}"',
        },
        // A backslash already escapes the character: its escape completes `\u…` instead of becoming `\\u…`
        {
            code: '"a\\\u{200B}b"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"a\\u200Bb"',
        },
        {
            code: '"a\\\u{E0100}b"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"a\\u{E0100}b"',
        },
        {
            code: 'const template = `a\\\u{200B}b`;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: 'const template = `a\\u200Bb`;',
        },
        {
            code: '/a\\\u{200B}b/',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '/a\\u200Bb/',
        },
        {
            code: '"a\\\\\\\u{200B}b"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"a\\\\\\u200Bb"',
        },
        // An even backslash run escapes itself, not the character
        {
            code: '"a\\\\\u{200B}b"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"a\\\\\\u200Bb"',
        },
        // JSX text has no backslash escapes
        {
            code: 'const element = <p>a\\\u{200B}b</p>;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: 'const element = <p>a\\&#x200B;b</p>;',
        },
        {
            code: 'class A { #fo\u{200D}o = 1; }',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: null,
        },
        {
            code: '"a\u{200B}b"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"a\\u200Bb"',
        },
        {
            code: '"a\u{AD}b"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"a\\u00ADb"',
        },
        {
            code: 'const template = `a\u{200B}b`;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: 'const template = `a\\u200Bb`;',
        },
        {
            code: 'const element = <div>a\u{200B}b</div>;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: 'const element = <div>a&#x200B;b</div>;',
        },
        // Tags read `.raw`, where an escape sequence is not the character it replaces
        {
            code: 'const raw = String.raw`a\u{200B}b`;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: null,
        },
        {
            code: 'const raw = tag`${x}a\u{200B}b`;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: null,
        },
        {
            code: 'const value = `a\u{200B}b``x`;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: 'const value = `a\\u200Bb``x`;',
        },
        {
            code: 'const raw = tag`${`a\u{200B}b`}`;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: 'const raw = tag`${`a\\u200Bb`}`;',
        },
        {
            code: 'const raw = tag`${"a\u{200B}b"}`;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: 'const raw = tag`${"a\\u200Bb"}`;',
        },
        // Regex flags are kept: adding `u` would change what `.`, `[^…]` and `i` match
        {
            code: 'const re = /a\u{200B}b/;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: 'const re = /a\\u200Bb/;',
        },
        {
            code: 'const re = /a\u{200B}b/gi;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: 'const re = /a\\u200Bb/gi;',
        },
        {
            code: 'const re = /^.\u{200B}$/;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: 'const re = /^.\\u200B$/;',
        },
        {
            code: 'const re = /a\u{E0100}b/u;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: 'const re = /a\\u{E0100}b/u;',
        },
        {
            code: 'const re = /a\u{E0100}b/v;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: 'const re = /a\\u{E0100}b/v;',
        },
        {
            code: 'const re = /a\u{200B}\u{E0100}b/;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: null,
        },
        {
            code: 'const a\u{200D}b = 1;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: null,
        },
        {
            code: 'class Example { #a\u{200D}b = 1; }',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: null,
        },
        {
            code: 'const element = <a\u{200D}b />;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: null,
        },
        {
            code: '// a\u{200B}b',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: null,
        },
        {
            code: '/* a\u{200B}b */',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: null,
        },
        // Emoji building blocks outside an emoji sequence
        {
            code: '"a\u{200D}b"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"a\\u200Db"',
        },
        {
            code: '"a\u{FE0F}b"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"a\\uFE0Fb"',
        },
        {
            code: '"a\u{E0041}b"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"a\\u{E0041}b"',
        },
        {
            code: '"\u{1F469}\u{200D}\u{1F4BB}a\u{200D}\u{200D}b"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"\u{1F469}\u{200D}\u{1F4BB}a\\u200D\\u200Db"',
        },
        {
            code: '"\u{1F469}\u{200D}"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"\u{1F469}\\u200D"',
        },
        {
            code: '"\u{2764}\u{FE0F}\u{FE0F}"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"\u{2764}\u{FE0F}\\uFE0F"',
        },
        {
            code: '"\u{2764}\u{FE00}"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"\u{2764}\\uFE00"',
        },
        {
            code: '"\u{1F44D}\u{E0068}\u{E0069}"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"\u{1F44D}\\u{E0068}\\u{E0069}"',
        },
        {
            code: '"\u{1F3F4}\u{E0061}\u{E0062}\u{E0063}\u{E0064}\u{E0065}\u{E0066}\u{E0067}\u{E007F}"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"\u{1F3F4}\u{E0061}\u{E0062}\u{E0063}\u{E0064}\u{E0065}\u{E0066}\u{E0067}\\u{E007F}"',
        },
        {
            code: '"\u{1F3F4}\u{E0001}"',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: '"\u{1F3F4}\\u{E0001}"',
        },
        {
            code: 'const element = <p>a\u{200D}b \u{2764}\u{FE0F}</p>;',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: 'const element = <p>a&#x200D;b \u{2764}\u{FE0F}</p>;',
        },
        {
            code: '// \u{2714}\u{FE0F} done, a\u{200D}b',
            errors: [{ messageId: 'noInvisibleCharacter' }],
            output: null,
        },
    ],
});
