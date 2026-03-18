const fileName = 'sample'

const inputPath = `./output/${fileName}.json`;
const outputPath = `./final/${fileName}.txt`;

const fs = require('fs');
const path = require('path');

console.log('📂 Reading file...');
const data = JSON.parse(fs.readFileSync(inputPath, 'utf8'));

const urls = data.map(({ url }) => url).filter(Boolean);

console.log(`🔗 Found ${urls.length} URLs`);

const outDir = path.dirname(outputPath);
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
  console.log(`📁 Created output directory: ${outDir}`);
}

fs.writeFileSync(outputPath, urls.join('\n'), 'utf8');

console.log(`🎉 Done! Saved to ${outputPath}`);