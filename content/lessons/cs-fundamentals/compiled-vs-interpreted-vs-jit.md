## Compiled

A compiler turns the whole program into machine code (or another language) before it runs. C and Rust work this way.

Q: When are many type errors found in a compiled, statically typed language?
A: At compile time, before the program runs.

## Interpreted

An interpreter reads the program and runs it as it goes, with no separate build step.

Q: What is one cost of interpreting?
A: It usually runs more slowly than machine code.

## JIT

A just-in-time compiler runs the program first and compiles the parts that run often into machine code. JavaScript engines do this.

Q: Why compile only the "hot" code?
A: Compiling costs time, which only pays off for code that runs many times.
