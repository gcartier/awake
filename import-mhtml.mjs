import fs from 'fs';
import path from 'path';

const mhtmlPath = path.join(process.cwd(), 'old', 'AI.mhtml');
const raw = fs.readFileSync(mhtmlPath, 'utf-8');

// Find the first HTML part in the MHTML
const boundaryMatch = raw.match(/boundary="([^"]+)"/);
if (!boundaryMatch) {
  console.log('No boundary found');
  process.exit(1);
}

const boundary = boundaryMatch[1];
const parts = raw.split(`--${boundary}`);
console.log(`Found ${parts.length} parts in MHTML`);

let htmlPart = parts.find(p => p.includes('Content-Type: text/html'));
if (!htmlPart) {
  console.log('No HTML part found');
  process.exit(1);
}

// Decode quoted-printable
function decodeQuotedPrintable(str) {
  // Remove soft line breaks =\r\n or =\n
  const clean = str.replace(/=\r?\n/g, '');
  // Replace =XX with byte
  return clean.replace(/=([0-9A-Fa-f]{2})/g, (match, hex) => {
    return String.fromCharCode(parseInt(hex, 16));
  });
}

// Strip headers from part
const bodyStart = htmlPart.indexOf('\r\n\r\n') !== -1 ? htmlPart.indexOf('\r\n\r\n') + 4 : htmlPart.indexOf('\n\n') + 2;
const htmlEncoded = htmlPart.slice(bodyStart);
const decoded = decodeQuotedPrintable(htmlEncoded);

fs.writeFileSync(path.join(process.cwd(), 'old', 'extracted.html'), decoded, 'utf-8');
console.log('Wrote extracted.html, length:', decoded.length);
