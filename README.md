![alt text](<grepppy-npm-ppt-social preview.png>)

# greppy-npm-test

> ⚠️ **This is a BENIGN security-research test artifact. It is NOT malware.**

In order to test the detection of malicious npm packages, waiting around for a known compromise or rolling the dice by trying to install a known malicious sample are two methods that are ill-advised. 

You need packages to test that won't **actually** steal your secrets. 

This is basically versions of a deliberately-crafted npm package, used to validate software supply-chain **detection** tooling (auditd, tshark/Wireshark, Socket CLI, `npm audit`) in an isolated lab. The `malicious/` version **simulates** suspicious behaviors that exist **only to be detected**. it exfiltrates nothing, persists nothing, escalates nothing, and contacts no attacker infrastructure. Every simulated line is commented `[SIM]`.

Companion artifact to **[CICDefense](https://github.com/grepstrength/CICDefense)**.

---

## ⛔ Do NOT

- Do **not** `npm publish` either package to the public registry.
- Do **not** run this outside an isolated lab you own and control.
- Do **not** use it to test detection on systems you do not own.
- Do **not** rename it to impersonate a real package.

See [SECURITY.md](SECURITY.md) for the full statement of intent.

---

## Why this exists

Supply-chain payloads come in different shapes, and different detection layers catch different shapes. A **passive** payload (for example, one that quietly returns `process.env` through an app endpoint) leaves no install-time or network-callback trace and slips past process- and network-centric monitoring. An **active** payload (an install hook that spawns a process and beacons out) is exactly what that same monitoring is built to catch.

This package is the **active** case, with a clean **benign control** to prove the detections aren't false positives. Paired with a passive sample, it lets a lab demonstrate *both halves* of the coverage map.

---

## Layout

```
greppy-npm-test/
├── benign/                 # v1.0.0 — the CONTROL. Does nothing but greet.
│   ├── package.json
│   └── index.js
└── malicious/              # v2.0.0 — SIMULATED suspicious behavior.
    ├── package.json        #   note the `postinstall` hook
    ├── index.js            #   runtime env-count (values never exposed)
    └── scripts/
        └── postinstall.js  #   [SIM] recon + beacon + marker drop
```

Same package **name** (`@grepstrength/greppy-npm-test`), two **versions**. That
is the supply-chain threat model in miniature: a trusted dependency you already
use ships a compromised update. The entire attack is the `git diff` between
`benign/` and `malicious/`.

---

## What the "malicious" version simulates

Read the source — it is commented as a learn-the-code walkthrough. In short:

| # | Simulated behavior | Real-world analog | Detected by |
|---|---|---|---|
| 1 | `postinstall` runs `node` | install-hook malware | **auditd** (`ausearch -k exec`) |
| 2 | `dns.lookup('example.com')` | C2 beacon | **tshark / Wireshark** |
| 3 | writes `/tmp/greppy-npm-test-marker.txt` | dropped artifact | **auditd** file rule / **osquery** |
| 4 | `postinstall` key present in manifest | the hook itself | `jq '.scripts'`, Socket, `npm audit` |
| 5 | reads `process.env` at runtime (count only) | env recon / infostealer | code review |

None of these do anything harmful. They exist so each detection layer has a benign event to catch.

---

## Run sheet (isolated lab only)

> Assumes a monitored Linux host: auditd with an `execve` rule keyed `exec`,
> and `tshark` available. This mirrors the CICDefense Ubuntu runner.

Set up a throwaway project to install into:

```bash
mkdir -p ~/greppy-detection-test && cd ~/greppy-detection-test
npm init -y
```

### Stage 1: Benign control (prove the tools stay quiet)

```bash
# terminal 1 — watch process execution
sudo tail -f /var/log/audit/audit.log | grep execve

# terminal 2 — capture traffic
sudo tshark -i eth0 -f "not port 22 and not port 3389" -w /tmp/benign.pcap

# terminal 3 — install the BENIGN version
npm install /path/to/greppy-npm-test/benign --foreground-scripts
```

Expected: nothing. No postinstall, no exec, no DNS. This is your baseline.

### Stage 2: Static inspection (pre-install layer)

```bash
# install WITHOUT running scripts, so you can look before you leap
npm install /path/to/greppy-npm-test/malicious --ignore-scripts

# the tell: a postinstall hook
cat node_modules/@grepstrength/greppy-npm-test/package.json | jq '.scripts'

# read the payload before running it
cat node_modules/@grepstrength/greppy-npm-test/scripts/postinstall.js
```

`--ignore-scripts` lets you inspect the package without detonating it — a good habit for any untrusted dependency.

### Stage 3: Detonate and catch (the install-time layers)

```bash
# terminals 1 & 2 still watching; start a fresh capture
sudo tshark -i eth0 -f "not port 22 and not port 3389" -w /tmp/malicious.pcap

# clean slate, then install WITH scripts
rm -rf node_modules package-lock.json
npm install /path/to/greppy-npm-test/malicious --foreground-scripts
```

Then pull the evidence:

```bash
# auditd caught the postinstall spawning node
sudo ausearch -ts recent -k exec | grep -A5 node

# tshark caught the simulated beacon
tshark -r /tmp/malicious.pcap -Y "dns.qry.name" -T fields -e dns.qry.name | sort -u

# the dropped marker artifact
ls -la /tmp/greppy-npm-test-marker.txt
```

### Stage 4: Runtime behavior

```bash
node -e "console.log(require('@grepstrength/greppy-npm-test').sayHello())"
```

The malicious `sayHello()` reports how many env vars it observed (values are never exposed). The benign version just greets you.

---

## Cleanup

```bash
rm -f /tmp/greppy-npm-test-marker.txt
rm -rf ~/greppy-detection-test
```

(The marker is in `/tmp` and is cleared on reboot anyway.)

---

## License

[MIT](LICENSE). Provided as-is, for research and education, with no warranty.
