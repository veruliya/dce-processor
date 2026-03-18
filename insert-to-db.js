const { Pool } = require('pg');
const fs = require('fs');
const cliProgress = require('cli-progress');

const fileName = 'korean';
const data = JSON.parse(fs.readFileSync(`./output/${fileName}.json`, 'utf8'));

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'discord-export',
  password: 'cainemvhzc',
  port: 5432,
});

async function createTable(fileName) {
  const query = `
    CREATE TABLE IF NOT EXISTS ${fileName} (
      id TEXT PRIMARY KEY,
      url TEXT,
      name TEXT,
      size INTEGER
    );
  `;
  await pool.query(query);
  console.log(`Table "${fileName}" is ready.`);
}

async function insertToTable(fileName, dataArray) {
  const bar = new cliProgress.SingleBar({
    format: 'Inserting |{bar}| {percentage}% | {value}/{total} rows | ETA: {eta}s',
    barCompleteChar: '\u2588',
    barIncompleteChar: '\u2591',
    hideCursor: true,
  });

  bar.start(dataArray.length, 0);

  for (const item of dataArray) {
    const query = `
      INSERT INTO ${fileName} (id, url, name, size)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (id) DO NOTHING
      RETURNING *;
    `;
    const values = [item.id, item.url, item.fileName, item.fileSizeBytes];
    await pool.query(query, values);
    bar.increment();
  }

  bar.stop();
  console.log(`Done! Inserted up to ${dataArray.length} rows into "${fileName}".`);
}

(async () => {
  try {
    await createTable(fileName);
    await insertToTable(fileName, data);
  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
})();