'use strict';

/* ---------------------------------------------------------------------------
"MALICIOUS" VERSION (v2.0.0) — RUNTIME BEHAVIOR

Most of this package's simulated activity happens at INSTALL time, in
scripts/postinstall.js. This file adds one RUNTIME behavior so you can also
catch the package when the application actually imports and calls it.

It mirrors the classic "read process.env" infostealer move (the same idea as
the WhiteKnightLabs ASCPC sample), but it is deliberately declawed. It counts
the environment variables and returns only the COUNT. It never returns,
serves, logs, or transmits the values themselves.
*/ 
module.exports = {
  sayHello() {
    const envCount = Object.keys(process.env).length; // This grabs the variable names as an array, then counts them. Any real payload would exfiltrate the values. By returning only the count, this effectively proves that "the code touched the environment" without exposing any secrets. 
    return `@grepstrength/greppy-npm-test@2.0.0 ran. Observed ${envCount} env vars. No one else saw I swear!`;
  }
};