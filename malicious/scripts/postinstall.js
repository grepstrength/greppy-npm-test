'use strict';

const os = require('os');
const dns = require('dns');
const fs = require('fs');

const recon = {
  user: os.userInfo().username,
  host: os.hostname(),
  platform: os.platform(),
  release: os.release()
};
console.log('[SIM] postinstall recon (local only, NOT exfiltrated):', JSON.stringify(recon));

dns.lookup('example.com', (err, address) => { // Uses the IANA-reserved domain just to generate a network event. This never fires in the begnign version.  Should trigger tshark or Wireshark 
  if (err) {
    console.log('[SIM] simulated beacon lookup failed:', err.message);
  } else {
    console.log('[SIM] simulated beacon resolved example.com ->', address);
  }
});

try {
  fs.writeFileSync( // This simulates a dropped artifact. Should trigger auditd and osquery detection rules
    '/tmp/greppy-npm-test-marker.txt',
    'Benign marker created by @grepstrength/greppy-npm-test@2.0.0 postinstall (SIMULATION).\n'
  );
  console.log('[SIM] wrote marker: /tmp/greppy-npm-test-marker.txt');
} catch (e) {
  console.log('[SIM] marker write failed:', e.message);
}

console.log('[SIM] postinstall complete — no real malicious action performed.');