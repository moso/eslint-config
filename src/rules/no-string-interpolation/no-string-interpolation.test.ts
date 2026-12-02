/* eslint-disable no-template-curly-in-string */
import { runTest } from '../tests';
import module from './no-string-interpolation';

const valids = [
    '`${test.test()}`',
    'html`<ul>${this.items.map(\n    (item) => html`<li>${item}</li>`,\n)}</ul>`',
    'styled.div`\n    color: ${(props) =>\n        props.color};\n`',
];

runTest({
    module,
    valid: valids,
    invalid: [
        {
            code: '`${test.\ntest()}`',
            errors: [{ messageId: 'noStringInterpolation' }],
        },
        {
            code: '`${test.\ntest()}``x`',
            errors: [{ messageId: 'noStringInterpolation' }],
        },
        {
            code: 'tag`${`${test.\ntest()}`}`',
            errors: [{ messageId: 'noStringInterpolation' }],
        },
    ],
});
