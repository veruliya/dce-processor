const fileName = 'sample'

const fs = require('fs');
const data = JSON.parse(fs.readFileSync(`./output/${fileName}.json`, 'utf8'));

const fileSizes = data.reduce((accumulator, {fileSizeBytes}) => {
  return accumulator + fileSizeBytes;
}, 0)

console.log(fileSizes);