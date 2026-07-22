const fs = require('fs');
const path = require('path');

const files = [
  'src/config.ts',
  'src/utils/api.ts',
  'tests/unit/mock-data.ts'
];

files.forEach(file => {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    content = content.replace(/(password|key|token|secret)\s*:\s*['"].*?['"]|['"].*?['"]\s*(password|key|token|secret)/gi, '$1: "REDACTED"');
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Cleaned sensitive data in ${file}`);
  }
});