package com.biglaanlabs.kamatis;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.os.Build;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(KamatisAlarmPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        makeAlertChannels();
    }

    // The end-of-timer notifications show and vibrate but make no sound of their own: the tune comes
    // from KamatisAlarm, on the alarm volume. The ids match notify.js. Android keeps the first settings
    // a channel is made with, so this has to run before the web page makes its own copies.
    private void makeAlertChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager manager = getSystemService(NotificationManager.class);
        if (manager == null) return;
        makeAlertChannel(manager, "kamatis-focus-done", "Focus done", true);
        makeAlertChannel(manager, "kamatis-break-done", "Break over", true);
        // Muted: still shows on the screen, but no sound and no vibration.
        makeAlertChannel(manager, "kamatis-muted", "Muted session alerts", false);
    }

    private void makeAlertChannel(NotificationManager manager, String id, String name, boolean vibrate) {
        NotificationChannel channel = new NotificationChannel(id, name, NotificationManager.IMPORTANCE_HIGH);
        channel.setSound(null, null);
        channel.enableVibration(vibrate);
        manager.createNotificationChannel(channel);
    }
}
