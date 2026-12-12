package com.shengdongxinghe.epecs;

import android.Manifest;
import android.content.pm.PackageManager;
import android.content.res.AssetManager;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.annotation.NonNull;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;
import org.vosk.Model;
import org.vosk.Recognizer;

public class MainActivity extends BridgeActivity {
    private static final int REQ_RECORD_AUDIO = 1001;

    private TextToSpeech tts;
    private boolean ttsReady = false;

    private volatile Model voskModel = null;
    private volatile boolean modelLoading = true;
    private volatile boolean pendingListen = false;

    private AudioRecord audioRecord;
    private Thread listeningThread;
    private volatile boolean isListening = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        tts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS) {
                int res = tts.setLanguage(Locale.SIMPLIFIED_CHINESE);
                if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
                    tts.setLanguage(Locale.CHINESE);
                }
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override
                    public void onStart(String utteranceId) {}

                    @Override
                    public void onDone(String utteranceId) {
                        notifyTTSDone(utteranceId);
                    }

                    @Override
                    public void onError(String utteranceId) {
                        notifyTTSDone(utteranceId);
                    }
                });
                ttsReady = true;
            }
        });

        if (this.bridge != null && this.bridge.getWebView() != null) {
            WebView webView = this.bridge.getWebView();
            WebSettings settings = webView.getSettings();
            settings.setDomStorageEnabled(true);
            settings.setMediaPlaybackRequiresUserGesture(false);
            webView.addJavascriptInterface(new AndroidTTSBridge(), "AndroidTTS");
            webView.addJavascriptInterface(new AndroidVoiceBridge(), "AndroidVoice");
        }

        initOfflineVoskModel();
    }

    private void initOfflineVoskModel() {
        new Thread(() -> {
            try {
                File targetDir = new File(getFilesDir(), "model-cn");
                File readyFlag = new File(targetDir, ".ready_v1");
                if (!readyFlag.exists()) {
                    copyAssetFolder(getAssets(), "model-cn", targetDir.getAbsolutePath());
                    readyFlag.createNewFile();
                }
                voskModel = new Model(targetDir.getAbsolutePath());
                modelLoading = false;
                if (pendingListen) {
                    pendingListen = false;
                    runOnUiThread(this::checkPermissionAndStartVosk);
                }
            } catch (Throwable t) {
                modelLoading = false;
                voskModel = null;
                if (pendingListen) {
                    pendingListen = false;
                    evalJs("window.onAndroidSpeechError && window.onAndroidSpeechError('unavailable');");
                }
            }
        }, "PECS-Vosk-Init").start();
    }

    private void copyAssetFolder(AssetManager assets, String fromAssetPath, String toPath) throws IOException {
        String[] files = assets.list(fromAssetPath);
        File dir = new File(toPath);
        if (!dir.exists()) {
            dir.mkdirs();
        }
        if (files == null || files.length == 0) {
            try (InputStream in = assets.open(fromAssetPath);
                 OutputStream out = new FileOutputStream(toPath)) {
                byte[] buffer = new byte[8192];
                int read;
                while ((read = in.read(buffer)) != -1) {
                    out.write(buffer, 0, read);
                }
            }
            return;
        }
        for (String file : files) {
            String srcChild = fromAssetPath + "/" + file;
            String dstChild = toPath + "/" + file;
            String[] sub = assets.list(srcChild);
            if (sub != null && sub.length > 0) {
                copyAssetFolder(assets, srcChild, dstChild);
            } else {
                try (InputStream in = assets.open(srcChild);
                     OutputStream out = new FileOutputStream(dstChild)) {
                    byte[] buffer = new byte[8192];
                    int read;
                    while ((read = in.read(buffer)) != -1) {
                        out.write(buffer, 0, read);
                    }
                }
            }
        }
    }

    private void evalJs(String script) {
        if (this.bridge == null || this.bridge.getWebView() == null) {
            return;
        }
        runOnUiThread(() -> {
            if (this.bridge != null && this.bridge.getWebView() != null) {
                this.bridge.getWebView().evaluateJavascript(script, null);
            }
        });
    }

    private void notifyTTSDone(String utteranceId) {
        String safeId = utteranceId == null ? "" : utteranceId.replace("'", "");
        evalJs("window.onAndroidTTSDone && window.onAndroidTTSDone('" + safeId + "');");
    }

    private void checkPermissionAndStartVosk() {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
                != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(
                this,
                new String[]{Manifest.permission.RECORD_AUDIO},
                REQ_RECORD_AUDIO
            );
            return;
        }
        startVoskRecognitionLoop();
    }

    private void startVoskRecognitionLoop() {
        stopVoskRecognitionLoop();

        if (modelLoading) {
            pendingListen = true;
            evalJs("window.onAndroidSpeechError && window.onAndroidSpeechError('loading');");
            return;
        }
        if (voskModel == null) {
            evalJs("window.onAndroidSpeechError && window.onAndroidSpeechError('unavailable');");
            return;
        }

        final int sampleRate = 16000;
        final int minBuf = AudioRecord.getMinBufferSize(
            sampleRate,
            AudioFormat.CHANNEL_IN_MONO,
            AudioFormat.ENCODING_PCM_16BIT
        );
        if (minBuf <= 0) {
            evalJs("window.onAndroidSpeechError && window.onAndroidSpeechError('denied');");
            return;
        }

        final int frameSize = 1600; // 100ms at 16kHz
        final int bufferSize = Math.max(minBuf, frameSize * 4);

        try {
            if (ActivityCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                evalJs("window.onAndroidSpeechError && window.onAndroidSpeechError('denied');");
                return;
            }

            audioRecord = new AudioRecord(
                MediaRecorder.AudioSource.MIC,
                sampleRate,
                AudioFormat.CHANNEL_IN_MONO,
                AudioFormat.ENCODING_PCM_16BIT,
                bufferSize
            );
            if (audioRecord.getState() != AudioRecord.STATE_INITIALIZED) {
                releaseAudioRecord();
                evalJs("window.onAndroidSpeechError && window.onAndroidSpeechError('denied');");
                return;
            }

            isListening = true;
            audioRecord.startRecording();

            listeningThread = new Thread(() -> {
                Recognizer recognizer = null;
                String finalHeard = "";
                String lastPartial = "";
                try {
                    recognizer = new Recognizer(voskModel, 16000.0f);
                    short[] buf = new short[frameSize];
                    int totalFrames = 0;
                    final int maxFrames = 100; // ~10s max per turn

                    while (isListening && totalFrames < maxFrames) {
                        int read = 0;
                        try {
                            if (audioRecord != null) {
                                read = audioRecord.read(buf, 0, frameSize);
                            }
                        } catch (Throwable t) {
                            break;
                        }
                        if (read <= 0) continue;
                        totalFrames++;

                        double sumSq = 0;
                        for (int i = 0; i < read; i++) {
                            double s = buf[i] / 32768.0;
                            sumSq += s * s;
                        }
                        double rms = Math.sqrt(sumSq / read);
                        int level = (int) Math.max(4, Math.min(100, Math.round(rms * 420.0)));
                        evalJs("window.onAndroidVoiceLevel && window.onAndroidVoiceLevel(" + level + ");");

                        if (recognizer.acceptWaveForm(buf, read)) {
                            String resJson = recognizer.getResult();
                            String text = new JSONObject(resJson).optString("text", "").replace(" ", "").trim();
                            if (!text.isEmpty()) {
                                finalHeard = text;
                                break;
                            }
                        } else {
                            String partJson = recognizer.getPartialResult();
                            String partial = new JSONObject(partJson).optString("partial", "").replace(" ", "").trim();
                            if (!partial.isEmpty() && !partial.equals(lastPartial)) {
                                lastPartial = partial;
                                String quoted = JSONObject.quote(partial);
                                evalJs("window.onAndroidSpeechPartial && window.onAndroidSpeechPartial(" + quoted + ");");
                            }
                        }
                    }

                    if (finalHeard.isEmpty() && isListening && recognizer != null) {
                        String endJson = recognizer.getFinalResult();
                        finalHeard = new JSONObject(endJson).optString("text", "").replace(" ", "").trim();
                    }
                } catch (Throwable ignored) {
                } finally {
                    if (recognizer != null) {
                        try { recognizer.close(); } catch (Throwable ignored) {}
                    }
                }

                final boolean wasListening = isListening;
                isListening = false;
                releaseAudioRecord();

                if (!wasListening) {
                    return;
                }

                if (!finalHeard.isEmpty()) {
                    JSONArray arr = new JSONArray();
                    arr.put(finalHeard);
                    String quoted = JSONObject.quote(arr.toString());
                    evalJs("window.onAndroidSpeechResult && window.onAndroidSpeechResult(" + quoted + ");");
                } else {
                    evalJs("window.onAndroidSpeechError && window.onAndroidSpeechError('no_match');");
                }
            }, "PECS-Vosk-Listen");
            listeningThread.start();
        } catch (Throwable t) {
            isListening = false;
            releaseAudioRecord();
            evalJs("window.onAndroidSpeechError && window.onAndroidSpeechError('unavailable');");
        }
    }

    private void stopVoskRecognitionLoop() {
        pendingListen = false;
        isListening = false;
        if (listeningThread != null) {
            try {
                listeningThread.join(180);
            } catch (InterruptedException ignored) {}
            listeningThread = null;
        }
        releaseAudioRecord();
    }

    private void releaseAudioRecord() {
        if (audioRecord != null) {
            try {
                if (audioRecord.getRecordingState() == AudioRecord.RECORDSTATE_RECORDING) {
                    audioRecord.stop();
                }
            } catch (Throwable ignored) {}
            try {
                audioRecord.release();
            } catch (Throwable ignored) {}
            audioRecord = null;
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_RECORD_AUDIO) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                startVoskRecognitionLoop();
            } else {
                evalJs("window.onAndroidSpeechError && window.onAndroidSpeechError('denied');");
            }
        }
    }

    @Override
    public void onPause() {
        stopVoskRecognitionLoop();
        super.onPause();
    }

    @Override
    public void onDestroy() {
        stopVoskRecognitionLoop();
        if (voskModel != null) {
            try { voskModel.close(); } catch (Throwable ignored) {}
            voskModel = null;
        }
        if (tts != null) {
            tts.stop();
            tts.shutdown();
        }
        super.onDestroy();
    }

    public class AndroidTTSBridge {
        @JavascriptInterface
        public void speak(String text, float rate) {
            speakWithId(text, rate, "epecs_" + System.currentTimeMillis());
        }

        @JavascriptInterface
        public void speakWithId(String text, float rate, String utteranceId) {
            if (!ttsReady || tts == null || text == null || text.trim().isEmpty()) {
                notifyTTSDone(utteranceId);
                return;
            }
            runOnUiThread(() -> {
                float safeRate = Math.max(0.5f, Math.min(1.5f, rate));
                tts.setSpeechRate(safeRate);
                String uid = (utteranceId == null || utteranceId.isEmpty())
                    ? "epecs_" + System.currentTimeMillis()
                    : utteranceId;
                tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, uid);
            });
        }
    }

    public class AndroidVoiceBridge {
        @JavascriptInterface
        public void startListening() {
            runOnUiThread(MainActivity.this::checkPermissionAndStartVosk);
        }

        @JavascriptInterface
        public void stopListening() {
            runOnUiThread(MainActivity.this::stopVoskRecognitionLoop);
        }
    }
}
