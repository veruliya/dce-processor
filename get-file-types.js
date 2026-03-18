const fileName = 'sample'

const fs = require('fs');
const data = JSON.parse(fs.readFileSync(`./output/${fileName}.json`, 'utf8'));

const fileTypes = [...new Set(data.map(({ fileName }) => fileName.split('.').pop().toLowerCase()))];

console.log(fileTypes);