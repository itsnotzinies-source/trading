// Renderiza vários frames de uma composição com um só bundle e junta-os numa folha de contacto.
// uso: node tools/stills.mjs <Composição> <props.json> <saída.png> [segundos...|auto]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const [comp, propsPath, out, ...times] = process.argv.slice(2);
const props = JSON.parse(fs.readFileSync(propsPath, 'utf8'));
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: comp, inputProps: props, browserExecutable});
let secs = times.map(Number);
if (!times.length || times[0] === 'auto') {
  // 2 frames por cena: a meio e perto do fim
  secs = [];
  for (const sc of props.scenes) secs.push(sc.start + sc.dur * 0.45, sc.start + sc.dur * 0.92);
}
const tmp = fs.mkdtempSync('/tmp/claude-0/s/380665099400/scratchpad/stills-');
const files = [];
for (const [i, s] of secs.entries()) {
  const f = path.join(tmp, `f${String(i).padStart(3, '0')}.png`);
  await renderStill({composition, serveUrl, output: f, frame: Math.min(composition.durationInFrames - 1, Math.round(s * props.fps)), inputProps: props, browserExecutable, scale: comp === 'Short' ? 0.3 : 0.5});
  files.push(f);
}
const cols = comp === 'Short' ? 6 : 4;
execFileSync('montage', [...files, '-tile', `${cols}x`, '-geometry', '+4+4', '-background', '#333', out]);
// limpar: frames soltos e o bundle (o bundle leva uma cópia de public/ e ocupa centenas de MB)
fs.rmSync(tmp, {recursive: true, force: true});
fs.rmSync(serveUrl, {recursive: true, force: true});
console.log('ok', out, files.length, 'frames');
