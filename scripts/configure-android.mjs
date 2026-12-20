import { readFile, writeFile } from 'node:fs/promises';

const activityUrl = new URL('../android/app/src/main/java/com/bloksi/blockpuzzle/MainActivity.java', import.meta.url);
let source = await readFile(activityUrl, 'utf8');

if (!source.includes('setUseWideViewPort(true)')) {
  const edgeToEdgeCall = '        EdgeToEdge.enable(this);';
  if (!source.includes(edgeToEdgeCall)) {
    throw new Error('Не найден вызов EdgeToEdge.enable(this) в MainActivity.java');
  }
  source = source.replace(
    edgeToEdgeCall,
    `        android.webkit.WebSettings webSettings = getBridge().getWebView().getSettings();
        webSettings.setUseWideViewPort(true);
        webSettings.setLoadWithOverviewMode(false);
        webSettings.setSupportZoom(false);
        EdgeToEdge.enable(this);`,
  );
  await writeFile(activityUrl, source);
}
