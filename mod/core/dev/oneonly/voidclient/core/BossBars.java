package dev.oneonly.voidclient.core;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Pasek bossa w stylu Void: nazwa z procentami, zaokrąglony pasek z poświatą w kolorze bossa
 * i płynne ubywanie życia (biały „ślad” po obrażeniach). Zastępuje zwykły pasek, gdy moduł jest włączony.
 */
public final class BossBars {
    private BossBars() {}

    /** Kolory w kolejności enuma gry: PINK, BLUE, RED, GREEN, YELLOW, PURPLE, WHITE. */
    private static final int[] COLORS = {0xFFF472B6, 0xFF60A5FA, 0xFFF87171, 0xFF4ADE80, 0xFFFACC15, 0xFFA855F7, 0xFFE5E7EB};
    private static final Map<String, float[]> SHOWN = new HashMap<>(); // nazwa → {wyświetlany procent, ślad}
    private static long last;

    /** bars: {String nazwa, Float procent 0–1, Integer kolor}. */
    public static void draw(Gfx g, int sw, List<Object[]> bars) {
        long now = System.currentTimeMillis();
        float dt = last == 0 ? 0 : Math.min(0.1f, (now - last) / 1000f);
        last = now;
        int w = 182, y = 10;
        Map<String, float[]> seen = new HashMap<>();
        for (Object[] b : bars) {
            String name = String.valueOf(b[0]);
            float pct = Math.max(0, Math.min(1, ((Number) b[1]).floatValue()));
            int col = COLORS[Math.floorMod(((Number) b[2]).intValue(), COLORS.length)];
            float[] s = SHOWN.getOrDefault(name, new float[]{pct, pct});
            s[0] += (pct - s[0]) * Math.min(1, dt * 10);            // płynnie do aktualnej wartości
            if (pct > s[1]) s[1] = pct; else s[1] += (pct - s[1]) * Math.min(1, dt * 2.2f); // ślad zostaje dłużej
            seen.put(name, s);
            int x = sw / 2 - w / 2;
            String label = name + "  " + Math.round(pct * 100) + "%";
            int tw = g.width(label);
            g.text(label, sw / 2 - tw / 2, y, 0xFFFFFFFF, true);
            int by = y + 10;
            // poświata i tło
            g.fill(x - 2, by - 2, x + w + 2, by + 6 + 2, (col & 0x00FFFFFF) | 0x22000000);
            g.fill(x - 1, by - 1, x + w + 1, by + 7, 0xFF2A1F45);
            g.fill(x, by, x + w, by + 6, 0xFF0E0919);
            // ślad po obrażeniach
            int tr = Math.round(w * s[1]);
            if (tr > 0) g.fill(x, by, x + tr, by + 6, 0xB0FFFFFF);
            // życie
            int fw = Math.round(w * s[0]);
            if (fw > 0) {
                g.gradient(x, by, x + fw, by + 6, lighten(col), col);
                g.fill(x, by, x + fw, by + 1, 0x60FFFFFF);
                g.fill(x + fw - 1, by - 1, x + fw + 1, by + 7, 0xFFFFFFFF);
            }
            // podziałki co 10%
            for (int k = 1; k < 10; k++) g.fill(x + w * k / 10, by + 4, x + w * k / 10 + 1, by + 6, 0x50000000);
            y += 22;
        }
        SHOWN.keySet().retainAll(seen.keySet());
        SHOWN.putAll(seen);
    }

    private static int lighten(int c) {
        int r = Math.min(255, (c >> 16 & 255) + 60), gg = Math.min(255, (c >> 8 & 255) + 60), b = Math.min(255, (c & 255) + 60);
        return 0xFF000000 | r << 16 | gg << 8 | b;
    }
}
