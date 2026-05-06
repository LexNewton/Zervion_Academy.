const fs = require('fs');
let lines = fs.readFileSync('src/app/pages/course-detail.component.ts', 'utf8').split('\n');
lines.splice(681, 0, '               }');
fs.writeFileSync('src/app/pages/course-detail.component.ts', lines.join('\n'));
console.log('Done!');
