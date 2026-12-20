# Bloksi Blast!

Блок-головоломка с классическим режимом, приключением, кастомными фигурами и зимним оформлением.

## Android APK

APK собирается GitHub Actions при push в `main` и вручную через вкладку **Actions → Build Android APK → Run workflow**. После успешной сборки APK публикуется в разделе **Releases** как предварительный релиз с тегом `apk-<номер сборки>`.

Для локальной подготовки веб-версии используйте `npm run build:web`. Android-проект генерируется Capacitor во время workflow.
