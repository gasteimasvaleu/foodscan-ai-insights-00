package app.dietainteligente;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Mesmo plugin do iPhone (SharedDataPlugin.swift): guarda o resumo do dia para o widget. */
@CapacitorPlugin(name = "SharedData")
public class SharedDataPlugin extends Plugin {

    @PluginMethod
    public void saveWidgetData(PluginCall call) {
        getContext()
            .getSharedPreferences(WeDietWidgetProvider.PREFS, Context.MODE_PRIVATE)
            .edit()
            .putString(WeDietWidgetProvider.KEY_DATA, call.getData().toString())
            .apply();
        WeDietWidgetProvider.refreshAll(getContext());
        call.resolve(success(true));
    }

    @PluginMethod
    public void clearWidgetData(PluginCall call) {
        getContext()
            .getSharedPreferences(WeDietWidgetProvider.PREFS, Context.MODE_PRIVATE)
            .edit()
            .remove(WeDietWidgetProvider.KEY_DATA)
            .apply();
        WeDietWidgetProvider.refreshAll(getContext());
        call.resolve(success(true));
    }

    /** Abre a janela do Android que coloca o widget na tela inicial. */
    @PluginMethod
    public void pinWidget(PluginCall call) {
        AppWidgetManager manager = AppWidgetManager.getInstance(getContext());
        boolean supported = manager.isRequestPinAppWidgetSupported();
        if (supported) {
            try {
                supported = manager.requestPinAppWidget(new ComponentName(getContext(), WeDietWidgetProvider.class), null, null);
            } catch (IllegalStateException e) {
                // O Android recusa se o app acabou de sair da tela: a pessoa segue o passo a passo.
                supported = false;
            }
        }
        call.resolve(success(supported));
    }

    private JSObject success(boolean value) {
        JSObject result = new JSObject();
        result.put("success", value);
        return result;
    }
}
