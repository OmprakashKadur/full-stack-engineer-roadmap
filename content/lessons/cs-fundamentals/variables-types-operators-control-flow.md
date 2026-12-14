## Variables

A variable is a name for a value your program keeps. In TypeScript, `let` can be reassigned and `const` cannot.

Q: What is the difference between `let` and `const`?
A: `let` can be given a new value; `const` cannot, although an object held by a `const` can still be changed.

## Types

A type says what kind of value something is and what you can do with it, such as a number, a string or a boolean.

Q: What should you check before adding two values with `+`?
A: Their types: `"5" + 5` gives the string `"55"`, not the number 10.

## Operators

An operator is a symbol that does something with values, such as `+`, `===` or `&&`.

Q: Why prefer `===` over `==` in JavaScript?
A: `===` compares without converting types, so `0 === "0"` is false while `0 == "0"` is true.

## Control flow

Control flow is the order your lines run in. `if`, loops and `return` change that order.

Q: When does a `while` loop never run its body?
A: When its condition is false the first time it is checked.

## Error handling and exceptions
