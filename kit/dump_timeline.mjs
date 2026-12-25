import { SEC, HIT, DUR } from './timeline.js';
import { writeFileSync } from 'fs';
writeFileSync(new URL('./timeline.json', import.meta.url), JSON.stringify({ SEC, HIT, DUR }, null, 1));
console.log('timeline.json', DUR);
