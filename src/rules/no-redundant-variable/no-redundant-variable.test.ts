import { runTest } from '../tests';
import module from './no-redundant-variable';

runTest({
    module,
    valid: [
        'function example() { const foo = \'bar\'; use(foo); return foo }',
        'function example() { const foo = \'bar\'; return foo + \'baz\' }',
        'function example() { const [foo] = bar; return foo }',
        'function example() { return \'bar\' }',
        'function example() { return foo }',
        'function example() { let foo; return foo }',
        'function makeTick() { const tick = () => { schedule(tick); }; return tick }',
        'export function make() { const subscribe = () => () => store.size; const store = { size: 1, subscribe }; return store }',
        'function make() { const store = { get: () => helper() }; return store; function helper() { return store } }',
    ],
    invalid: [
        {
            code: 'function example() { const foo: string = \'bar\'; return foo }',
            errors: [{ messageId: 'noRedundantVar' }],
            output: 'function example() {  return (\'bar\') as string }',
        },
        {
            code: 'async function example() { const foo: string = await bar; return foo }',
            errors: [{ messageId: 'noRedundantVar' }],
            output: 'async function example() {  return (await bar) as string }',
        },
        {
            code: 'async function example(pool) { await using conn = await pool.connect(); const rows = await conn.query(\'x\'); return rows }',
            errors: [{ messageId: 'noRedundantVar' }],
            output: 'async function example(pool) { await using conn = await pool.connect();  return await conn.query(\'x\') }',
        },
        {
            code: 'async function example() { try { const foo = await bar; return foo } catch {} }',
            errors: [{ messageId: 'noRedundantVar' }],
            output: 'async function example() { try {  return await bar } catch {} }',
        },
        {
            code: 'async function example() { try { const foo: string = await bar; return foo } catch {} }',
            errors: [{ messageId: 'noRedundantVar' }],
            output: 'async function example() { try {  return (await bar) as string } catch {} }',
        },
        {
            code: 'const example = () => { const foo: string = \'bar\'; return foo }',
            errors: [{ messageId: 'noRedundantVar' }],
            output: 'const example = () => {  return (\'bar\') as string }',
        },
        {
            code: 'const example = async () => { const foo: string = await bar; return foo; }',
            errors: [{ messageId: 'noRedundantVar' }],
            output: 'const example = async () => {  return (await bar) as string; }',
        },
        {
            code: 'const example = async () => { try { const foo = await bar; return foo } catch {} }',
            errors: [{ messageId: 'noRedundantVar' }],
            output: 'const example = async () => { try {  return await bar } catch {} }',
        },
    ],
});
