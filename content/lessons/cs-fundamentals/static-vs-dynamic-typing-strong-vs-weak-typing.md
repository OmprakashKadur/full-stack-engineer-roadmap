## Static typing

Types are checked before the program runs. TypeScript checks them when you compile.

Q: Does TypeScript check types while the program is running?
A: No. The types are removed when it is compiled to JavaScript.

## Dynamic typing

Types belong to values and are checked while the program runs, as in JavaScript and Python.

Q: Can a JavaScript variable hold a number and later a string?
A: Yes, if it was declared with `let` or `var`.

## Strong vs weak typing

A strongly typed language refuses to mix unrelated types silently; a weakly typed one converts them for you.

Q: What does `1 + "1"` give in Python and in JavaScript?
A: Python raises a `TypeError`; JavaScript gives `"11"`.
