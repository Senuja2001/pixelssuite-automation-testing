// Creates a minimal valid 2-page PDF at test/pdf/sample.pdf
// Run once: node test/pdf/create_sample_pdf.js
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const parts = [];
let pos = 0;

function add(str) {
    parts.push(str);
    pos += str.length;
}

add('%PDF-1.4\n');

const off = [];

// Page 1 content stream
const s1 = 'BT /F1 24 Tf 50 720 Td (PDF Editor Test - Page 1) Tj ET';
// Page 2 content stream
const s2 = 'BT /F1 24 Tf 50 720 Td (PDF Editor Test - Page 2) Tj ET';

// Object 1: Catalog
off[1] = pos; add('1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n');
// Object 2: Pages (2 pages)
off[2] = pos; add('2 0 obj\n<</Type/Pages/Kids[3 0 R 4 0 R]/Count 2>>\nendobj\n');
// Object 3: Page 1
off[3] = pos; add('3 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F1 5 0 R>>>>/Contents 6 0 R>>\nendobj\n');
// Object 4: Page 2
off[4] = pos; add('4 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F1 5 0 R>>>>/Contents 7 0 R>>\nendobj\n');
// Object 5: Font
off[5] = pos; add('5 0 obj\n<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>\nendobj\n');
// Object 6: Page 1 content
off[6] = pos; add(`6 0 obj\n<</Length ${s1.length}>>\nstream\n${s1}\nendstream\nendobj\n`);
// Object 7: Page 2 content
off[7] = pos; add(`7 0 obj\n<</Length ${s2.length}>>\nstream\n${s2}\nendstream\nendobj\n`);

// Cross-reference table
const xrefPos = pos;
let xref = 'xref\n0 8\n';
xref += '0000000000 65535 f \n';
for (let i = 1; i <= 7; i++) {
    xref += `${String(off[i]).padStart(10, '0')} 00000 n \n`;
}
add(xref);
add(`trailer\n<</Size 8/Root 1 0 R>>\nstartxref\n${xrefPos}\n%%EOF\n`);

const outPath = path.join(__dirname, 'sample.pdf');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, parts.join(''));
console.log('✅ Created:', outPath, `(${fs.statSync(outPath).size} bytes)`);
