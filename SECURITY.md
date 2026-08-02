# Security Policy

## What this repository is

`greppy-npm-test` is a **benign security-research test artifact**. It contains
two versions of an npm package used to validate software supply-chain
**detection** tooling in an isolated lab environment.

The version under `malicious/` **simulates** the *shape* of an npm supply-chain
attack (an install hook, a DNS lookup, a dropped marker file) so that
monitoring tools have something to detect. It contains **no real payload**:

- It exfiltrates no data.
- It contacts no attacker-controlled infrastructure (it resolves
  `example.com`, an IANA-reserved domain).
- It establishes no persistence (its only file write is a labeled marker in
  `/tmp`, which is cleared on reboot).
- It performs no privilege escalation and modifies no system configuration.

Every simulated action is commented `[SIM]` in the source.

## What this repository is NOT

This is not malware, and it is not intended to harm any system. It must not be:

- published to the public npm registry,
- run on systems you do not own or without authorization,
- renamed to impersonate a real package.

## Reporting a concern

If you believe this artifact is being misused, or you have a concern about its
contents, please open an issue or contact the maintainer. This project is
published in good faith as an educational and detection-validation resource.
