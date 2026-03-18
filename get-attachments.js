const fileName = 'sample'

const filePath = `./data/${fileName}.json`;
const outputPath = `./output/${fileName}.json`;

const fs = require('fs');
const path = require('path');

// --- Progress Bar ---
function renderProgress(current, total, startTime) {
  const percent = current / total;
  const filled = Math.round(percent * 30);
  const bar = '█'.repeat(filled) + '░'.repeat(30 - filled);
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  const rate = current / (elapsed || 0.001);
  const eta = ((total - current) / rate).toFixed(1);
  process.stdout.write(
    `\r[${bar}] ${(percent * 100).toFixed(1)}% | ${current}/${total} | ${elapsed}s elapsed | ETA: ${eta}s  `
  );
}

// --- Main ---
console.log('📂 Reading file...');
const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

const messages = data.messages;
const total = messages.length;
const startTime = Date.now();

// Pre-allocate with estimated capacity for speed
const finalAttachments = [];

// Process in chunks to keep the event loop responsive + update progress
const CHUNK_SIZE = 500;

function processChunk(start) {
  const end = Math.min(start + CHUNK_SIZE, total);

  for (let i = start; i < end; i++) {
    const { attachments } = messages[i];
    if (attachments && attachments.length > 0) {
      for (let j = 0; j < attachments.length; j++) {
        finalAttachments.push(attachments[j]);
      }
    }
  }

  renderProgress(end, total, startTime);

  if (end < total) {
    // Yield to event loop between chunks
    setImmediate(() => processChunk(end));
  } else {
    // Done processing
    process.stdout.write('\n');
    console.log(`\n✅ Collected ${finalAttachments.length} attachments from ${total} messages`);

    // Ensure output dir exists
    const outDir = path.dirname(outputPath);
    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
      console.log(`📁 Created output directory: ${outDir}`);
    }

    // Write output
    console.log('💾 Writing output...');
    fs.writeFileSync(outputPath, JSON.stringify(finalAttachments, null, 2), 'utf8');

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    const outputSize = (fs.statSync(outputPath).size / 1024).toFixed(1);
    console.log(`🎉 Done! Saved to ${outputPath} (${outputSize} KB) in ${elapsed}s`);
  }
}

processChunk(0);