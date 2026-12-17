package com.biglaanlabs.kamatis;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

// The alarm goes off here. Android mutes sound that an app starts from the background, so the tune is
// played by a foreground service, which an exact alarm is allowed to start.
public class AlarmSoundReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        Intent service = new Intent(context, AlarmSoundService.class);
        service.putExtra("kind", intent.getStringExtra("kind"));
        context.startForegroundService(service);
    }
}
