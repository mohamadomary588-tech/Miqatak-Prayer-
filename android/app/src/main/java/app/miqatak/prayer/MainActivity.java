package app.miqatak.prayer;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(MiqatakDeviceSetupPlugin.class);
        registerPlugin(MiqatakAppUpdaterPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        try { MiqatakUpdateCheckWorker.schedulePeriodicCheck(getApplicationContext()); } catch (Throwable ignored) {}
    }
}
