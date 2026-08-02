'use strict';

/* BENIGN VERSION (v1.0.0)

This is the "clean" package in the pair. It is the CONTROL for the
detection exercise: installing and running it should produce NO signal
on any of the lab's detection tools (auditd, tshark, Socket, npm audit).
*/
module.exports = {
  sayHello() { // This returns a benign, fixed string. No reads, no writes, no network artifacts. This is deliberately boring to prevent firing off detectors. 
    return 'Hello from @grepstrength/greppy-npm-test (benign).'; 
  }
};