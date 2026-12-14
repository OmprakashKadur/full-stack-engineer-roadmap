## Stack vs heap

The stack holds the frames of the functions that are running and is freed as each returns. The heap holds values that can outlive a function, such as objects.

Q: In JavaScript, where does an object returned from a function live?
A: On the heap, so it is still there after the function's stack frame is gone.

## Garbage collection

The runtime frees heap memory that nothing can reach any more, so you do not free it by hand.

Q: When can an object be collected?
A: When nothing reachable from the program still refers to it.

## Memory leaks

A leak is memory you no longer need that is still referenced, so it can never be freed.

Q: Name a common cause of leaks in a web page.
A: Event listeners or timers that are never removed and keep their data alive.
