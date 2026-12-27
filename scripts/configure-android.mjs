import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const androidRoot = new URL('../android/app/', import.meta.url);
const config = JSON.parse(await readFile(new URL('../capacitor.config.json', import.meta.url), 'utf8'));
const appId = config.appId;
const appName = config.appName;
if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(appId)) {
  throw new Error(`Некорректный Android appId: ${appId}`);
}

const javaRoot = new URL('../android/app/src/main/java/', import.meta.url);
async function findMainActivity(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const item = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, directory);
    if (entry.isDirectory()) {
      const found = await findMainActivity(item);
      if (found) return found;
    } else if (entry.name === 'MainActivity.java') return item;
  }
  return null;
}

const oldActivityUrl = await findMainActivity(javaRoot);
if (!oldActivityUrl) throw new Error('Не найден MainActivity.java в Android-проекте');
const packagePath = appId.replaceAll('.', '/');
const activityDirectory = new URL(`${packagePath}/`, javaRoot);
const activityUrl = new URL('MainActivity.java', activityDirectory);
await mkdir(activityDirectory, { recursive: true });
let source = await readFile(oldActivityUrl, 'utf8');
source = source.replace(/^package\s+[^;]+;/m, `package ${appId};`);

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

const pluginRegistration = '        registerPlugin(ZipDownloadPlugin.class);';
const activityStart = '        super.onCreate(savedInstanceState);';
if (!source.includes(pluginRegistration)) {
  if (!source.includes(activityStart)) {
    throw new Error('Не найден onCreate в MainActivity.java для регистрации ZipDownload');
  }
  source = source.replace(activityStart, `${pluginRegistration}\n${activityStart}`);
}

await writeFile(activityUrl, source);
const pluginTemplate = await readFile(new URL('../android-template/ZipDownloadPlugin.java', import.meta.url), 'utf8');
const pluginSource = pluginTemplate.replace(/^package\s+[^;]+;/m, `package ${appId};`);
await writeFile(new URL('ZipDownloadPlugin.java', activityDirectory), pluginSource);
if (oldActivityUrl.href !== activityUrl.href) {
  const { unlink, rmdir } = await import('node:fs/promises');
  await unlink(oldActivityUrl);
  let parent = new URL('../', oldActivityUrl);
  while (parent.href !== javaRoot.href) {
    try { await rmdir(parent); } catch { break; }
    parent = new URL('../', parent);
  }
}

const gradleUrl = new URL('build.gradle', androidRoot);
let gradle = await readFile(gradleUrl, 'utf8');
gradle = gradle.replace(/namespace\s*=\s*"[^"]+"/, `namespace = "${appId}"`);
gradle = gradle.replace(/applicationId\s+"[^"]+"/, `applicationId "${appId}"`);
const abiFilters = "        ndk {\n            abiFilters 'armeabi-v7a', 'arm64-v8a', 'x86', 'x86_64'\n        }\n";
if (!gradle.includes('abiFilters')) {
  gradle = gradle.replace(/(        minSdkVersion[^\n]*\n)/, `$1${abiFilters}`);
}
await writeFile(gradleUrl, gradle);

const stringsUrl = new URL('src/main/res/values/strings.xml', androidRoot);
let strings = await readFile(stringsUrl, 'utf8');
strings = strings.replace(/(<string name="app_name">)[^<]*(<\/string>)/, `$1${appName}$2`);
strings = strings.replace(/(<string name="title_activity_main">)[^<]*(<\/string>)/, `$1${appName}$2`);
strings = strings.replace(/(<string name="package_name">)[^<]*(<\/string>)/, `$1${appId}$2`);
strings = strings.replace(/(<string name="custom_url_scheme">)[^<]*(<\/string>)/, `$1${appId}$2`);
await writeFile(stringsUrl, strings);

const iconSource = new URL('../assets/bloksi-blast-icon.jpg', import.meta.url);
const icon = sharp(fileURLToPath(iconSource));
const mipmapSizes = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
for (const [density, size] of Object.entries(mipmapSizes)) {
  const destination = new URL(`src/main/res/mipmap-${density}/`, androidRoot);
  await mkdir(destination, { recursive: true });
  const png = await icon.clone().resize(size, size).png().toBuffer();
  await writeFile(new URL('ic_launcher.png', destination), png);
  await writeFile(new URL('ic_launcher_round.png', destination), png);

  const adaptiveSize = Math.round(size * 108 / 48);
  const foregroundSize = Math.round(adaptiveSize * 0.84);
  const foreground = await icon.clone().resize(foregroundSize, foregroundSize).png().toBuffer();
  const pad = Math.round((adaptiveSize - foregroundSize) / 2);
  const foregroundPng = await sharp({
    create: { width: adaptiveSize, height: adaptiveSize, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }
  }).composite([{ input: foreground, left: pad, top: pad }]).png().toBuffer();
  await writeFile(new URL('ic_launcher_foreground.png', destination), foregroundPng);
}

const iconResource = `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#09082B</color>\n</resources>\n`;
await writeFile(new URL('src/main/res/values/ic_launcher_background.xml', androidRoot), iconResource);
