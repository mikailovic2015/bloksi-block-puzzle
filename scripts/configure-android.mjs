import { readFile, writeFile } from 'node:fs/promises';

const activityUrl = new URL('../android/app/src/main/java/com/bloksi/blockpuzzle/MainActivity.java', import.meta.url);
let source = await readFile(activityUrl, 'utf8');

const edgeToEdgeCall = '        EdgeToEdge.enable(this);';
if (!source.includes(edgeToEdgeCall)) {
  throw new Error('Не найден вызов EdgeToEdge.enable(this) в MainActivity.java');
}

const settings = `        android.webkit.WebSettings webSettings = getBridge().getWebView().getSettings();
        webSettings.setUseWideViewPort(true);
        webSettings.setLoadWithOverviewMode(true);
        webSettings.setSupportZoom(false);
        EdgeToEdge.enable(this);`;
const settingsStart = '        android.webkit.WebSettings webSettings = getBridge().getWebView().getSettings();';
if (source.includes(settingsStart)) {
  const start = source.indexOf(settingsStart);
  const end = source.indexOf(edgeToEdgeCall, start) + edgeToEdgeCall.length;
  source = `${source.slice(0, start)}${settings}${source.slice(end)}`;
} else {
  source = source.replace(edgeToEdgeCall, settings);
}

if (source !== await readFile(activityUrl, 'utf8')) {
  await writeFile(activityUrl, source);
}
