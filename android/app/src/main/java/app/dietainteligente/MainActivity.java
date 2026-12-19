package app.dietainteligente;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SharedDataPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
