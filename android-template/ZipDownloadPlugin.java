package com.bloksiblast.mikail0vic;

import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

@CapacitorPlugin(name = "ZipDownload")
public class ZipDownloadPlugin extends Plugin {

    @PluginMethod
    public void save(PluginCall call) {
        String requestedName = call.getString("filename", "bloksi.zip");
        String base64 = call.getString("data");
        if (base64 == null || base64.isEmpty()) {
            call.reject("ZIP-архив пустой");
            return;
        }

        String filename = requestedName == null ? "bloksi.zip" : requestedName.replaceAll("[^a-zA-Z0-9._-]", "_");
        if (!filename.toLowerCase().endsWith(".zip")) filename += ".zip";
        Uri insertedUri = null;
        File fallbackFile = null;
        try {
            byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, filename);
                values.put(MediaStore.Downloads.MIME_TYPE, "application/zip");
                values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                values.put(MediaStore.Downloads.IS_PENDING, 1);
                insertedUri = getContext().getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (insertedUri == null) throw new IllegalStateException("Не удалось создать файл в папке «Загрузки»");
                try (OutputStream output = getContext().getContentResolver().openOutputStream(insertedUri, "w")) {
                    if (output == null) throw new IllegalStateException("Не удалось открыть файл архива");
                    output.write(bytes);
                    output.flush();
                }
                ContentValues ready = new ContentValues();
                ready.put(MediaStore.Downloads.IS_PENDING, 0);
                getContext().getContentResolver().update(insertedUri, ready, null, null);
            } else {
                File directory = getContext().getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                if (directory == null) throw new IllegalStateException("Папка загрузок недоступна");
                if (!directory.exists() && !directory.mkdirs()) throw new IllegalStateException("Не удалось создать папку загрузок");
                fallbackFile = new File(directory, filename);
                try (FileOutputStream output = new FileOutputStream(fallbackFile)) {
                    output.write(bytes);
                    output.flush();
                }
            }
            JSObject result = new JSObject();
            result.put("filename", filename);
            result.put("location", Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q ? "Downloads/" + filename : fallbackFile.getAbsolutePath());
            call.resolve(result);
        } catch (Exception error) {
            if (insertedUri != null) getContext().getContentResolver().delete(insertedUri, null, null);
            if (fallbackFile != null && fallbackFile.exists()) fallbackFile.delete();
            call.reject("Не удалось сохранить ZIP: " + error.getMessage(), error);
        }
    }
}
