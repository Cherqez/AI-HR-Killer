const https = require('https');
const fs = require('fs');
const path = require('path');

const fonts = [
  { name: 'Roboto-Regular.ttf', url: 'https://raw.githubusercontent.com/googlefonts/roboto/main/src/hinted/Roboto-Regular.ttf' },
  { name: 'Roboto-Bold.ttf', url: 'https://raw.githubusercontent.com/googlefonts/roboto/main/src/hinted/Roboto-Bold.ttf' }
];

const fontsDir = path.join(__dirname, 'public', 'fonts');

async function downloadFont(font) {
  return new Promise((resolve, reject) => {
    https.get(font.url, (res) => {
      if (res.statusCode === 200) {
        const file = fs.createWriteStream(path.join(fontsDir, font.name));
        res.pipe(file);
        file.on('finish', () => {
          file.close();
          const buffer = fs.readFileSync(path.join(fontsDir, font.name));
          console.log(`Downloaded ${font.name}: ${buffer.length} bytes. Starts with: ${buffer.slice(0, 4).toString('hex')}`);
          resolve();
        });
      } else {
        console.error(`Failed to download ${font.name}: ${res.statusCode}`);
        reject();
      }
    }).on('error', reject);
  });
}

(async () => {
  for (const font of fonts) {
    try {
      await downloadFont(font);
    } catch (e) {
      console.log('Trying master branch instead...');
      font.url = font.url.replace('/main/', '/master/');
      await downloadFont(font);
    }
  }
})();
