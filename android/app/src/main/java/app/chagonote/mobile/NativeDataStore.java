package app.chagonote.mobile;

import android.app.backup.BackupManager;
import android.content.Context;
import android.util.AtomicFile;
import android.webkit.JavascriptInterface;
import org.json.JSONObject;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

/** Canonical app data remains outside the replaceable WebView asset directory. */
public final class NativeDataStore {
    private final Context context;
    private final AtomicFile current;
    private final AtomicFile previous;

    public NativeDataStore(Context context) {
        this.context = context;
        current = new AtomicFile(new File(context.getFilesDir(),"garage-data.json"));
        previous = new AtomicFile(new File(context.getFilesDir(),"garage-data.previous.json"));
    }

    private String read(AtomicFile file) throws IOException {
        if (!file.getBaseFile().exists() && !new File(file.getBaseFile() + ".bak").exists()) return null;
        try (FileInputStream input = file.openRead(); ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            byte[] chunk = new byte[8192];
            int count;
            while ((count = input.read(chunk)) != -1) {
                if (output.size() + count > 24 * 1024 * 1024) throw new IOException("Data too large");
                output.write(chunk,0,count);
            }
            return new String(output.toByteArray(),StandardCharsets.UTF_8);
        }
    }

    private void write(AtomicFile file,String text) throws IOException {
        FileOutputStream output = null;
        try {
            output = file.startWrite();
            output.write(text.getBytes(StandardCharsets.UTF_8));
            file.finishWrite(output);
        } catch (IOException error) {
            file.failWrite(output);
            throw error;
        }
    }

    @JavascriptInterface
    public synchronized String loadData() {
        JSONObject result = new JSONObject();
        try {
            String currentText;
            String previousText;
            try { currentText = read(current); } catch (IOException error) { currentText = "[unreadable]"; }
            try { previousText = read(previous); } catch (IOException error) { previousText = "[unreadable]"; }
            result.put("current",currentText == null ? JSONObject.NULL : currentText);
            result.put("previous",previousText == null ? JSONObject.NULL : previousText);
        } catch (Exception error) {
            try { result.put("error","앱 저장 데이터를 읽을 수 없습니다."); } catch (Exception ignored) {}
        }
        return result.toString();
    }

    @JavascriptInterface
    public synchronized String saveData(String text,boolean preservePrevious) {
        try {
            if (text == null || text.getBytes(StandardCharsets.UTF_8).length > 24 * 1024 * 1024) {
                return "데이터가 저장 한도를 초과했습니다. JSON 백업을 보관하고 사진 수를 확인해 주세요.";
            }
            JSONObject data = new JSONObject(text);
            if (data.getInt("version") != 1 || data.getInt("schemaVersion") != 2
                || data.optJSONArray("vehicles") == null || data.optJSONArray("records") == null
                || data.optJSONArray("schedules") == null) return "데이터 형식을 확인해 주세요.";
            if (preservePrevious) {
                String old = read(current);
                if (old != null && !old.equals(text)) write(previous,old);
            }
            write(current,text);
            new BackupManager(context).dataChanged();
            return "ok";
        } catch (Exception error) {
            return "앱 데이터를 저장할 수 없습니다.";
        }
    }
}
