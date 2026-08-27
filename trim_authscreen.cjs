#!/usr/bin/env node
// Remove duplicate orphaned AuthScreen body (lines 3208+)
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'App.jsx');
let content = fs.readFileSync(filePath, 'utf8');
if (content.charCodeAt(0) === 0xFEFF) content = content.slice(1);
content = content.replace(/\r\n/g, '\n');

// The new AuthScreen ends at line 3207 (the ;}; on its own).
// Everything after that (3208+) is the orphaned old body.
// Find the boundary: the first orphaned "const [name, setName]" after the new component end.
const MARKER = '\n\n\n  const [name, setName] = useState(\'\');';
const idx = content.indexOf(MARKER, 3000); // search deep in file
if (idx === -1) {
  console.error('⚠️  Marker not found — nothing to remove');
  process.exit(0);
}

content = content.slice(0, idx) + '\n';
fs.writeFileSync(filePath, '\uFEFF' + content, 'utf8');
console.log(`✅ Orphaned fragment removed. File now has ${content.split('\n').length} lines.`);
