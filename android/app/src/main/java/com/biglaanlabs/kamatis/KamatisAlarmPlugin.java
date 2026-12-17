package com.biglaanlabs.kamatis;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;

// Plans the alarm tune. set({ alarms: [{ slot, at, kind }] }) replaces whatever was planned before:
// slots 1 and 2 are cancelled, then each given alarm is set. A tune that is already playing is not stopped.
@CapacitorPlugin(name = "KamatisAlarm")
public class KamatisAlarmPlugin extends Plugin {
    private static final int SLOTS = 2;

    @PluginMethod
    public void set(PluginCall call) {
        Context context = getContext();
        AlarmManager manager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (manager == null) {
            call.resolve();
            return;
        }
        for (int slot = 1; slot <= SLOTS; slot++) {
            manager.cancel(pending(context, slot, "focus"));
        }
        JSArray alarms = call.getArray("alarms");
        if (alarms != null) {
            for (int i = 0; i < alarms.length(); i++) {
                try {
                    JSONObject alarm = alarms.getJSONObject(i);
                    int slot = alarm.getInt("slot");
                    long at = alarm.getLong("at");
                    String kind = alarm.optString("kind", "focus");
                    if (slot < 1 || slot > SLOTS || at <= System.currentTimeMillis()) continue;
                    PendingIntent intent = pending(context, slot, kind);
                    try {
                        manager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, intent);
                    } catch (SecurityException e) {
                        manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, intent);
                    }
                } catch (Exception e) {
                    // a bad entry must not stop the others
                }
            }
        }
        call.resolve(new JSObject());
    }

    private PendingIntent pending(Context context, int slot, String kind) {
        Intent intent = new Intent(context, AlarmSoundReceiver.class);
        intent.putExtra("kind", kind);
        return PendingIntent.getBroadcast(context, slot, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
