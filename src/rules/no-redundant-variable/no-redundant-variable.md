# `@moso/no-redundant-variable`

Disallow redundant variables.

## Rule Details

A variable declared only to be returned on the next line adds a name without adding meaning. This rule reports the pattern and inlines the initializer into the `return`, keeping it exactly as written (including `await`) and preserving type annotations as an `as` cast. Whether to drop a redundant `return await` is left to `@typescript-eslint/return-await`, which knows about `try` blocks and `using` declarations.

The rule only reports when the `return` is the variable's sole use: a variable that anything else refers to (a closure declared earlier, a function hoisted below, a `typeof` type query) is not redundant, and inlining it would break that reference.

## Examples

### ❌ Incorrect

```ts
function example() {
    const foo: string = 'bar';
    return foo;
}
```

### ✅ Correct

```ts
function example() {
    return 'bar' as string;
}

// Variables that are actually used are fine
function example2() {
    const foo = 'bar';
    use(foo);
    return foo;
}
```

## When Not To Use It

If you prefer named intermediate results as documentation (`const result = compute(); return result;`), this stylistic rule will fight that convention - disable it rather than suppressing case by case.

## Attributes

- Type: Problem
- [ ] :white_check_mark: Stylistic
- [x] :wrench: Fixable
- [ ] :bulb: Suggestions
- [ ] :gear: Configurable
- [ ] :thought_balloon: Requires type information

---

Inspired by: https://dimensiondev.github.io/eslint-plugin/src/rules/no-redundant-variable
