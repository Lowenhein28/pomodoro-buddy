package com.biglaanlabs.kamatis;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import androidx.core.app.ServiceCompat;

// Plays Kamatis's tune on the alarm volume, so it is heard on silent and vibrate like an alarm clock,
// then stops itself. The notification for the finished session is shown separately by the plugin.
public class AlarmSoundService extends Service {
    private static final String CHANNEL = "kamatis-playing";
    private static final long GIVE_UP_MS = 8000;

    private MediaPlayer player;
    private PowerManager.WakeLock lock;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private boolean stopped = false;

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        NotificationManager manager = getSystemService(NotificationManager.class);
        NotificationChannel channel = new NotificationChannel(CHANNEL, "Playing the Kamatis alarm", NotificationManager.IMPORTANCE_LOW);
        channel.setSound(null, null);
        manager.createNotificationChannel(channel);
        Notification notification = new Notification.Builder(this, CHANNEL)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle("Kamatis")
            .build();
        ServiceCompat.startForeground(this, 1, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);

        PowerManager power = (PowerManager) getSystemService(POWER_SERVICE);
        lock = power.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "kamatis:alarm");
        lock.acquire(GIVE_UP_MS + 2000);
        handler.postDelayed(this::finish, GIVE_UP_MS);

        boolean isBreak = intent != null && "break".equals(intent.getStringExtra("kind"));
        try {
            player = new MediaPlayer();
            player.setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build());
            AssetFileDescriptor file = getResources().openRawResourceFd(isBreak ? R.raw.kamatis_break_done : R.raw.kamatis_focus_done);
            player.setDataSource(file.getFileDescriptor(), file.getStartOffset(), file.getLength());
            file.close();
            player.setOnCompletionListener(m -> finish());
            player.setOnErrorListener((m, what, extra) -> { finish(); return true; });
            player.prepare();
            player.start();
        } catch (Exception e) {
            finish();
        }
        return START_NOT_STICKY;
    }

    private void finish() {
        if (stopped) return;
        stopped = true;
        handler.removeCallbacksAndMessages(null);
        try { if (player != null) player.release(); } catch (Exception e) { /* done anyway */ }
        player = null;
        if (lock != null && lock.isHeld()) lock.release();
        stopForeground(STOP_FOREGROUND_REMOVE);
        stopSelf();
    }

    @Override
    public void onDestroy() {
        finish();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
