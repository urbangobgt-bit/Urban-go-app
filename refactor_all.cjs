#!/usr/bin/env node
// refactor_all.cjs - Cleaning up auth redirect loop for guests
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'App.jsx');
let content = fs.readFileSync(filePath, 'utf8');

// Remove BOM if present
if (content.charCodeAt(0) === 0xFEFF) {
  content = content.slice(1);
}

content = content.replace(/\r\n/g, '\n');

let changesMade = 0;

function replace(oldStr, newStr, label) {
  const normOld = oldStr.replace(/\r\n/g, '\n');
  const normNew = newStr.replace(/\r\n/g, '\n');
  if (content.includes(normOld)) {
    content = content.replace(normOld, normNew);
    changesMade++;
    console.log(`✅ [${changesMade}] ${label}`);
  } else {
    console.warn(`⚠️  NOT FOUND: ${label}`);
  }
}

// Replace the hook to remove the else-if that kicks out guests
replace(
  `  useEffect(() => {
    if (isAuthenticated && userProfile) {
      setUser(userProfile);
      setView('app');
    } else if (!isAuthenticated && view === 'app') {
      setUser(null);
      setView('welcome');
    }
  }, [isAuthenticated, userProfile]);`,
  `  useEffect(() => {
    if (isAuthenticated && userProfile) {
      setUser(userProfile);
      setView('app');
    }
  }, [isAuthenticated, userProfile]);`,
  'Remove else-if redirect for guests in auth hook'
);

fs.writeFileSync(filePath, '\uFEFF' + content, 'utf8');
console.log(`\n✨ Done! Total changes: ${changesMade}`);
