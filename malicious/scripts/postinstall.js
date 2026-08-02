'use strict';

/*
  ***SIMULATION ONLY*** performs NO malicious action. Every step is a harmless
  decoy so the lab's monitoring (auditd, tshark, osquery) has something to
  detect. Nothing is exfiltrated, nothing persists past a reboot, nothing
  is escalated, and no attacker infrastructure is ever contacted.
 */

const os = require('os');
const dns = require('dns');
const fs = require('fs');

const recon = {
  user: os.userInfo().username,
  host: os.hostname(),
  platform: os.platform(),
  release: os.release()
};
console.log('[SIM] creeping and snooping (dont worry, just jokes):', JSON.stringify(recon));

dns.lookup('example.com', (err, address) => { // Uses the IANA-reserved domain just to generate a network event. This never fires in the begnign version.  Should trigger tshark or Wireshark  
  if (err) {
    console.log('[SIM] totally not fake beacon lookup failed:', err.message);
  } else {
    console.log('[SIM] "calling home" to example.com: probably legit ->', address);
  }
});

try {
  fs.writeFileSync( // This simulates a dropped artifact. Should trigger auditd and osquery detection rules
    '/tmp/greppy-npm-test-marker.txt',
    'Benign marker created by @grepstrength/greppy-npm-test@2.0.0 postinstall (SIMULATION).\n'
  );
  console.log('[SIM] dropping a scary TXT file in /tmp/greppy-npm-test-marker.txt');
} catch (e) {
  console.log('[SIM] marker write failed:', e.message);
}

console.log('[SIM] done! no VMs were harmed in the making of this package');