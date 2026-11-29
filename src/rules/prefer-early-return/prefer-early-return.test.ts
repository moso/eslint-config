import { runTest } from '../tests';
import module from './prefer-early-return';

runTest({
    module,
    valid: [
        'function foo() { if (foo) { bar(); baz(); } else { qux(); } }',
        'function foo() { if (foo) { bar(); } }',
        'function foo() { bar(); if (foo) { bar(); baz(); } }',
    ],
    invalid: [
        {
            code: 'function foo() { if (foo) bar(); }',
            errors: [{ messageId: 'preferEarlyReturn' }],
            options: [{ maximumStatements: 0 }],
            output: 'function foo() { if (!(foo)) return;\nbar(); }',
        },
        {
            code: 'function foo() { if (foo) { bar(); baz(); } }',
            errors: [{ messageId: 'preferEarlyReturn' }],
            output: 'function foo() { if (!(foo)) return;\nbar(); baz(); }',
        },
        {
            code: 'function foo() { if (!foo) { bar(); baz(); } }',
            errors: [{ messageId: 'preferEarlyReturn' }],
            output: 'function foo() { if (foo) return;\nbar(); baz(); }',
        },
        {
            code: 'function f(a) { if (a.ready) { const b = a; use(b); } }',
            errors: [{ messageId: 'preferEarlyReturn' }],
            output: 'function f(a) { if (!(a.ready)) return;\nconst b = a; use(b); }',
        },
        {
            code: 'function f(a = x) { if (a) { const x = 1; use(x); } }',
            errors: [{ messageId: 'preferEarlyReturn' }],
            output: 'function f(a = x) { if (!(a)) return;\nconst x = 1; use(x); }',
        },
        {
            code: 'function f(a) { if (a.ready) { const a = 2; use(a); } }',
            errors: [{ messageId: 'preferEarlyReturn' }],
            output: null,
        },
        {
            code: 'function f() { if (x) { let x = 1; use(x); } }',
            errors: [{ messageId: 'preferEarlyReturn' }],
            output: null,
        },
        {
            code: 'function f(list) { if (list.some((item) => item === x)) { const x = 1; use(x); } }',
            errors: [{ messageId: 'preferEarlyReturn' }],
            output: null,
        },
        {
            code: 'function f(a) { if (ready) { function a() {} use(a); } }',
            errors: [{ messageId: 'preferEarlyReturn' }],
            output: null,
        },
    ],
});
