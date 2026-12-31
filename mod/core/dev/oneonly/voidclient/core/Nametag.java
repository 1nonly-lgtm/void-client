package dev.oneonly.voidclient.core;

import dev.oneonly.voidclient.core.module.Modules;

import java.util.UUID;

/**
 * Nicki nad głową: własny nick w F5 i animowane nametagi (kosmetyk „nametag” – widzą je wszyscy gracze Void).
 * Te same style są w launcherze (cosm.js → NAMETAGS), więc podgląd wygląda jak w grze.
 */
public final class Nametag {
    private Nametag() {}

    /** Style w kolejności z names.json. */
    public static final String[] STYLES = {"void", "tecza", "ogien", "lod", "zloto", "toksyk", "ocean", "zachod", "galaktyka", "cukierek", "puls", "glitch", "neon", "krew", "mieta", "lawenda", "zmierzch", "diament"};

    /** Czy pokazać nick nad własną głową (gra domyślnie go chowa). */
    public static boolean showSelf(UUID id) {
        if (id == null || !Modules.NAMETAG.isEnabled()) return false;
        Game g = VoidCore.game();
        try { return id.equals(g.selfUuid()) && g.perspective() != 0 && !g.hudHidden(); } catch (Throwable t) { return false; }
    }

    /** Styl nicku gracza albo null (zwykły nick). */
    public static String style(UUID id) {
        if (id == null) return null;
        String s = Cosmetics.nametag(id);
        if (s != null) return s;
        try {
            if (Modules.NAMETAG.isEnabled() && id.equals(VoidCore.game().selfUuid())) return "void";
        } catch (Throwable ignored) {
        }
        return null;
    }

    public static boolean gradientFor(UUID id) { return style(id) != null; }

    /** Własny status gracza nad głową (kosmetyk) albo null. */
    public static String status(UUID id) { return Cosmetics.status(id); }

    /** Stary podpis (własny nick w kolorze akcentu). */
    public static int color(int i, int n) { return color("void", i, n, System.currentTimeMillis()); }

    /**
     * Kolory liter całego napisu nad głową (z rangą serwera itp.). Animujemy tylko sam nick –
     * reszta (np. [VIP]) zostaje w swoim kolorze: -1 = bez zmiany. Null, gdy gracz nie ma stylu.
     */
    public static int[] colors(UUID id, String full, String nick) {
        String st = style(id);
        if (st == null || full == null || full.isEmpty()) return null;
        int[] out = new int[full.length()];
        java.util.Arrays.fill(out, -1);
        int from = nick == null || nick.isEmpty() ? -1 : full.lastIndexOf(nick);
        int len = from < 0 ? full.length() : nick.length();
        if (from < 0) from = 0;
        long now = System.currentTimeMillis();
        for (int i = 0; i < len; i++) out[from + i] = color(st, i, len, now);
        return out;
    }

    private static double frac(double v) { return v - Math.floor(v); }

    private static double wave(double v) { return 0.5 + 0.5 * Math.sin(v * Math.PI * 2); }

    private static int mix(int a, int b, double k) {
        k = Math.max(0, Math.min(1, k));
        int r = (int) ((a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * k);
        int g = (int) ((a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * k);
        int bl = (int) ((a & 255) + ((b & 255) - (a & 255)) * k);
        return r << 16 | g << 8 | bl;
    }

    private static int hsv(double h, double s, double v) {
        h = frac(h) * 6;
        int i = (int) h;
        double f = h - i, p = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f));
        double r, g, b;
        switch (i) {
            case 0: r = v; g = t; b = p; break;
            case 1: r = q; g = v; b = p; break;
            case 2: r = p; g = v; b = t; break;
            case 3: r = p; g = q; b = v; break;
            case 4: r = t; g = p; b = v; break;
            default: r = v; g = p; b = q; break;
        }
        return (int) (r * 255) << 16 | (int) (g * 255) << 8 | (int) (b * 255);
    }

    /** Pseudolosowa liczba 0–1 dla litery i chwili k (iskierki, glitch). */
    private static double rnd(int i, long k) {
        int h = (int) (i * 73856093 ^ k * 19349663);
        h = h * 1103515245 + 12345;
        return ((h >>> 8) & 0xFFFF) / 65536.0;
    }

    /** Błysk przesuwający się po nicku (0–1). */
    private static double shine(double p, double t, double period) {
        double s = frac(t / period) * 1.6 - 0.3;
        return Math.max(0, 1 - Math.abs(p - s) / 0.14);
    }

    /** Kolor RGB litery i z n w stylu st (ms – czas w milisekundach). */
    public static int color(String st, int i, int n, long ms) {
        double p = i / (double) Math.max(1, n - 1), t = ms / 1000.0;
        switch (st) {
            case "tecza": return hsv(p * 0.6 - t * 0.25, 0.72, 1);
            case "ogien": return mix(0xFF3B1F, 0xFFD23F, wave(p * 1.5 - t * 1.2) * 0.85 + rnd(i, ms / 90) * 0.15);
            case "lod": return mix(0x38BDF8, 0xFFFFFF, Math.max(0.3 * wave(p + t / 4), shine(p, t, 2.2)));
            case "zloto": return mix(mix(0xB7791F, 0xFDE68A, wave(p - t / 2)), 0xFFFBEB, shine(p, t, 2.6));
            case "toksyk": return mix(0x16A34A, 0xBEF264, wave(p * 2 + t));
            case "ocean": return mix(0x1D4ED8, 0x22D3EE, wave(p - t / 2.5));
            case "zachod": {
                double u = frac(p * 0.8 + t / 4) * 2;
                if (u > 1) u = 2 - u;
                return u < 0.5 ? mix(0xF97316, 0xEC4899, u * 2) : mix(0xEC4899, 0x8B5CF6, u * 2 - 1);
            }
            case "galaktyka": {
                int base = mix(0x6D28D9, 0x60A5FA, wave(p + t / 3));
                return rnd(i, ms / 250) < 0.12 ? 0xFFFFFF : base;
            }
            case "cukierek": return ((i + (int) (t * 4)) & 1) == 0 ? 0xF472B6 : 0xFFFFFF;
            case "puls": { double k = wave(t * 1.2); return mix(0x7C3AED, 0xF5F3FF, k * k); }
            case "glitch": {
                double r = rnd(i, ms / 100);
                return r < 0.1 ? 0x22D3EE : r < 0.2 ? 0xF43F5E : 0xE5E7EB;
            }
            case "neon": { double f = rnd(0, ms / 120) < 0.06 ? 0.3 : 1; return mix(0x000000, mix(0x22D3EE, 0xF0ABFC, wave(p * 0.8 + t / 2)), f); }
            case "krew": return mix(0x7F1D1D, 0xEF4444, wave(p * 1.3 - t * 0.8) * 0.8 + shine(p, t, 3) * 0.4);
            case "mieta": return mix(0x34D399, 0xECFDF5, Math.max(0.25 * wave(p - t / 3), shine(p, t, 2.4)));
            case "lawenda": return mix(0xA78BFA, 0xF5D0FE, wave(p * 1.5 + t / 2));
            case "zmierzch": return mix(0x1E3A8A, 0xC084FC, wave(p - t / 3.5));
            case "diament": return rnd(i, ms / 200) < 0.1 ? 0xFFFFFF : mix(0x67E8F9, 0xE0F2FE, Math.max(0.3 * wave(p + t / 2), shine(p, t, 1.8)));
            default: return mix(Theme.accent() & 0xFFFFFF, 0xF0ABFC, wave(p + t / 3));
        }
    }
}
