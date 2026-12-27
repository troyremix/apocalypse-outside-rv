const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const modules = require('./src/modules.json');

process.chdir(__dirname);
// Keep embedded markup, styles and notices identical across Windows and release builds.
const read = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const image = (file, type) => 'data:image/' + type + ';base64,' + fs.readFileSync('assets/' + file).toString('base64');

// 纯逻辑系统以标准 ES Modules 维护；其余渲染与交互模块按清单顺序拼接进 awake() 作用域。
const esmImports = [
  "import * as sideStoriesMod from './src/systems/side-stories.mjs';",
  "import * as narrativeMod from './src/systems/narrative.mjs';",
  "import * as rvModsMod from './src/systems/rv-mods.mjs';",
  "import * as memoryGameMod from './src/systems/memory-game.mjs';",
  "import * as settlementsMod from './src/systems/settlements.mjs';",
  "import * as headphoneMod from './src/systems/headphones.mjs';",
  "import * as chargingMod from './src/systems/charging.mjs';",
  "import * as drinkMod from './src/systems/drinks.mjs';",
  "import * as dayPlanMod from './src/systems/day-plan.mjs';",
  "import * as workshopMod from './src/systems/workshop.mjs';"
].join('\n');
const source = esmImports + '\n' + modules.map(file => read('src/' + file)).join('\n');
const bundle = esbuild.buildSync({
  stdin: { contents: source, resolveDir: __dirname, sourcefile: 'apocalypse-outside-rv.js' },
  write: false,
  bundle: true,
  target: 'es2020',
  format: 'iife',
  minify: true,
  legalComments: 'none'
});
const code = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

// 成对的沿途远景按索引读取。窗外选景的实拍缩略图单独打包。
const scenery = [
  'forest', 'pass', 'deluge', 'breakwater', 'ravine',
  'inferno', 'highwater', 'threshold', 'oceanrest', 'arcades', 'snowbound', 'afterfire'
];
const textures = [
  image('textures/atlas.png', 'png'),
  ...scenery.map(name => image('scenery/' + name + '.jpg', 'jpeg'))
];
const camps = ['songling','northport','firhill'].flatMap(name => [name,name+'-night']);
const photos = ['drive', 'apocalypse', 'reinforcement', 'equipment', ...camps].map((name, i) => {
  const card = i===4 ? ',#manualBody::before' : i<4 ? ',#book .tripCard:nth-child(' + (i + 1) + ')::before' : '';
  return '#book .dayCover.' + name + card + '{background-image:url(' + image('menu/' + name + '.jpg', 'jpeg') + ')}';
}).join('');
const styles = ['journal', 'guide', 'first-ride', 'journeys', 'title', 'pause', 'side-stories', 'window-desk', 'charging', 'day-plan', 'drinks', 'chiller', 'reserve', 'cafe', 'passenger', 'glass-trial', 'winter-order', 'dining-editor', 'bed-switch', 'earphones', 'bay-editor', 'bay-drawer', 'food-stow', 'galley-hob', 'terrace', 'home-album', 'fridge-collection']
  .map(name => read('src/ui/styles/' + name + '.css')).join('\n');
const license = read(path.resolve(path.dirname(require.resolve('three')), '../LICENSE'));
const html = read('src/ui/index.html')
  .replace('/*BOOK*/', () => styles)
  .replace('<!--THREE-->', '<!--\n' + license + '\n-->')
  .replace('/*VISTAS*/', () => image('menu/vistas.webp','webp'))
  .replace('/*SHELTER*/', () => image('menu/shelter.webp','webp'))
  .replace('/*EDITION*/', () => source.match(/const coachEdition='([^']+)'/)[1])
  .replace('/*BG*/', () => JSON.stringify(textures))
  .replace('/*MAIN*/', () => code)
  .replace('/*TRIP_PHOTOS*/', () => photos);

const output = path.resolve(process.argv[2]||'窗外是末日·雪幕.html');
fs.writeFileSync(output, html);
console.log(output, fs.statSync(output).size);
