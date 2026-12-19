package app.dietainteligente;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Locale;
import org.json.JSONException;
import org.json.JSONObject;

/** Widget da tela inicial: calorias restantes, macros e água do dia. */
public class WeDietWidgetProvider extends AppWidgetProvider {

    static final String PREFS = "wediet_widget";
    static final String KEY_DATA = "widgetData";
    /** Abaixo desta largura (dp) não cabem as barras: mostra só o anel e a água. */
    private static final int WIDE_MIN_DP = 220;

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) update(context, manager, id);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int id, Bundle options) {
        update(context, manager, id);
    }

    static void refreshAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        for (int id : manager.getAppWidgetIds(new ComponentName(context, WeDietWidgetProvider.class))) {
            update(context, manager, id);
        }
    }

    private static void update(Context context, AppWidgetManager manager, int id) {
        int width = manager.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, WIDE_MIN_DP);
        boolean wide = width >= WIDE_MIN_DP;
        RemoteViews views = new RemoteViews(context.getPackageName(), wide ? R.layout.widget_wediet_wide : R.layout.widget_wediet_small);

        JSONObject data = load(context);
        boolean empty = data == null;
        views.setViewVisibility(R.id.widget_content, empty ? View.GONE : View.VISIBLE);
        views.setViewVisibility(R.id.widget_empty, empty ? View.VISIBLE : View.GONE);

        if (!empty) {
            // O consumo é do dia em que o app foi aberto; num dia novo, começa do zero.
            boolean today = isToday(data.optString("lastUpdate"));
            int target = data.optInt("caloriesTarget");
            int consumed = today ? data.optInt("caloriesConsumed") : 0;
            int waterTarget = data.optInt("hydrationTarget", 2000);
            int water = today ? data.optInt("hydrationMl") : 0;

            views.setTextViewText(R.id.widget_kcal, String.format(new Locale("pt", "BR"), "%,d", Math.max(0, target - consumed)));
            views.setProgressBar(R.id.widget_ring, 100, percent(consumed, target), false);

            if (wide) {
                macro(views, R.id.widget_protein_text, R.id.widget_protein_bar, data, today, "proteins");
                macro(views, R.id.widget_carbs_text, R.id.widget_carbs_bar, data, today, "carbs");
                macro(views, R.id.widget_fats_text, R.id.widget_fats_bar, data, today, "fats");
                views.setTextViewText(R.id.widget_water_text, liters(water) + " / " + liters(waterTarget) + " L");
                views.setProgressBar(R.id.widget_water_bar, 100, percent(water, waterTarget), false);
            } else {
                views.setTextViewText(R.id.widget_water_text, "Água " + liters(water) + " L");
            }
        }

        Intent open = new Intent(context, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        views.setOnClickPendingIntent(
            R.id.widget_root,
            PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)
        );
        manager.updateAppWidget(id, views);
    }

    private static void macro(RemoteViews views, int text, int bar, JSONObject data, boolean today, String key) {
        int target = data.optInt(key + "Target");
        int consumed = today ? data.optInt(key + "Consumed") : 0;
        views.setTextViewText(text, consumed + "/" + target + " g");
        views.setProgressBar(bar, 100, percent(consumed, target), false);
    }

    private static JSONObject load(Context context) {
        String json = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY_DATA, null);
        if (json == null) return null;
        try {
            return new JSONObject(json);
        } catch (JSONException e) {
            return null;
        }
    }

    private static int percent(int value, int total) {
        return total <= 0 ? 0 : Math.min(100, Math.round(value * 100f / total));
    }

    private static String liters(int ml) {
        return String.format(new Locale("pt", "BR"), "%.1f", ml / 1000f);
    }

    /** O app vira o dia pelo horário UTC (toISOString), então o widget usa o mesmo relógio. */
    private static boolean isToday(String iso) {
        return iso.startsWith(LocalDate.now(ZoneOffset.UTC).toString());
    }
}
