package com.biglaanlabs.kamatis;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ContentResolver;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        makeAlarmChannels();
    }

    // Kamatis rings like an alarm clock: the alarm sound setting makes the end-of-timer tunes play
    // even when the phone is on silent or vibrate. The ids match notify.js. Android keeps the first
    // settings a channel is made with, so this has to run before the web page makes its own copies.
    private void makeAlarmChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager manager = getSystemService(NotificationManager.class);
        if (manager == null) return;
        makeAlarmChannel(manager, "kamatis-focus-done", "Focus done", R.raw.kamatis_focus_done);
        makeAlarmChannel(manager, "kamatis-break-done", "Break over", R.raw.kamatis_break_done);
    }

    private void makeAlarmChannel(NotificationManager manager, String id, String name, int soundRes) {
        NotificationChannel channel = new NotificationChannel(id, name, NotificationManager.IMPORTANCE_HIGH);
        Uri sound = Uri.parse(ContentResolver.SCHEME_ANDROID_RESOURCE + "://" + getPackageName() + "/" + soundRes);
        AudioAttributes attributes = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build();
        channel.setSound(sound, attributes);
        channel.enableVibration(true);
        manager.createNotificationChannel(channel);
    }
}
