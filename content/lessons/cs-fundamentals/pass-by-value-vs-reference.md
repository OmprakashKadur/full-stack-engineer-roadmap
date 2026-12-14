## Pass by value

The function gets a copy of the value, so reassigning it inside does not change the caller's variable. Numbers and strings behave this way.

Q: A function sets its number argument to 0. Does the caller's number change?
A: No. The function changed its own copy.

## Pass by reference

The function gets the caller's variable itself. JavaScript does not do this: for objects it passes a copy of the reference, so changes to the object are seen but reassignment is not.

Q: A function pushes to an array it was given. Does the caller see it?
A: Yes, both names point to the same array. Assigning a new array inside the function would not be seen.
