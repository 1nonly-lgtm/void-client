package dev.oneonly.voidclient.core;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.List;

/**
 * Ekran wczytywania Void Client: zastępuje planszę „Mojang Studios” przy starcie gry
 * oraz tło ekranów łączenia z serwerem i wczytywania świata.
 * Rysuje wyłącznie prostokątami (fill), bo przy starcie gry tekstury i czcionki
 * mogą jeszcze nie być wczytane – dzięki temu działa w każdej wersji i od pierwszej klatki.
 */
public final class LoadingArt {
    private LoadingArt() {}

    // ───────────── Plansza startowa (zamiast „Mojang Studios”) ─────────────

    private static Class<?> fieldsOf;
    private static Field progressF, completeF, startF, reloadingF;

    /**
     * Rysuje planszę na nakładce wczytywania gry. Postęp i zanikanie czytamy z pól nakładki
     * po typach (float = postęp, pierwsze long = koniec, drugie long = start, boolean = przeładowanie),
     * więc działa bez względu na nazwy pól w danej wersji gry.
     */
    public static void splash(Gfx g, Object overlay, int w, int h) {
        splash(g, overlay, w, h, null);
    }

    /**
     * Jak wyżej, ale gdy plansza się wygasza (alpha &lt; 1), najpierw wywołuje `behind` – adapter rysuje w nim
     * menu gry jeszcze raz. Dzięki temu spod naszej półprzezroczystej planszy nie prześwituje „Mojang Studios”,
     * tylko menu – czyste przejście Void → menu.
     */
    public static void splash(Gfx g, Object overlay, int w, int h, Runnable behind) {
        float progress = -1f, alpha = 1f;
        try {
            lookup(overlay.getClass());
            long now = System.nanoTime() / 1_000_000L;
            long complete = completeF != null ? completeF.getLong(overlay) : -1L;
            long start = startF != null ? startF.getLong(overlay) : -1L;
            boolean reloading = reloadingF != null && reloadingF.getBoolean(overlay);
            if (progressF != null) progress = progressF.getFloat(overlay);
            float f = complete > -1L ? (now - complete) / 1000f : -1f;
            float s = start > -1L ? (now - start) / 500f : -1f;
            if (f >= 1f) alpha = 1f - clamp(f - 1f);
            else if (reloading) alpha = clamp(s);
        } catch (Throwable ignored) {
            // brak pól – zostaje pełna plansza z animowanym paskiem
        }
        if (alpha < 0.999f && behind != null) {
            try { behind.run(); } catch (Throwable ignored) { /* bez menu pod spodem */ }
        }
        if (alpha <= 0.01f) return;
        draw(g, w, h, alpha, progress, null, false);
    }

    private static void lookup(Class<?> c) {
        if (c == fieldsOf) return;
        fieldsOf = c;
        progressF = completeF = startF = reloadingF = null;
        List<Field> longs = new ArrayList<>();
        for (Field f : c.getDeclaredFields()) {
            if (Modifier.isStatic(f.getModifiers())) continue;
            Class<?> t = f.getType();
            try { f.setAccessible(true); } catch (Throwable e) { continue; }
            if (t == float.class && progressF == null) progressF = f;
            else if (t == long.class) longs.add(f);
            else if (t == boolean.class && reloadingF == null) reloadingF = f;
        }
        if (longs.size() >= 1) completeF = longs.get(0);
        if (longs.size() >= 2) startF = longs.get(1);
    }

    // ───────────── Ekrany łączenia z serwerem / wczytywania świata ─────────────

    /** Pełne tło z logo i podpisem – rysowane na ekranach wczytywania (przyciski dorysowuje adapter). */
    public static void screen(Gfx g, int w, int h, String title) {
        // Środek ekranu zostaje pusty – tam gra pisze status („Łączenie…”, „Szyfrowanie…”) i stawia „Anuluj”.
        // Nasze elementy są tylko w tle, w lewym dolnym rogu i na samym dole, więc nic na siebie nie wchodzi.
        long now = System.currentTimeMillis();
        g.gradient(0, 0, w, h, 0xFF07040F, 0xFF150A2A);
        float b = 0.5f + 0.5f * (float) Math.sin(now / 2600.0);
        nebula(g, (int) (w * 0.2), (int) (h * 0.25), Math.max(w, h) / 4, 0xFF7C3AED, 0.05f + 0.02f * b);
        nebula(g, (int) (w * 0.82), (int) (h * 0.8), Math.max(w, h) / 3, 0xFFA855F7, 0.045f + 0.02f * (1 - b));
        stars(g, w, h, 1f, now, 120);

        // gwiazdy lecące z głębi i wolno rosnące kręgi za napisem gry (fala z pustki)
        int cx = w / 2, cy = h / 2 - 46; // środek na napisie gry (rysowany na h/2 - 50)
        warp(g, w, h, cx, cy, 0.55f, now, 70);
        for (int i = 0; i < 3; i++) {
            float p = ((now + i * 1100L) % 3300L) / 3300f;
            int r = (int) (Math.min(w, h) * (0.12f + 0.38f * p));
            ring(g, cx, cy, r, mul(0xFFA855F7, 0.22f * (1f - p)));
        }

        // logo w lewym dolnym rogu: mała kula + VOID / CLIENT
        int pad = Math.max(8, Math.min(w, h) / 24);
        int r = Math.max(9, Math.min(w, h) / 20);
        int ox = pad + r, oy = h - pad - r - 4;
        orb(g, ox, oy, r, 1f, now);
        int px = Math.max(2, Math.min(w, h) / 110);
        int wx = ox + r + pad;
        wordLeft(g, "VOID", wx, oy - 7 * px - px, px, 0xFFF5E9FF, 0xFF6D28D9);
        int px2 = Math.max(1, px * 2 / 3);
        wordLeft(g, "CLIENT", wx, oy + px, px2, 0xFFC084FC, 0xFF3B1170);

        String by = "by: 1nonly $";
        g.text(by, w - g.width(by) - pad, h - pad - 10, 0xFF8B7AA8, false);

        // wskazówka – zmienia się co 6 s, płynnie się pojawia i znika
        long slot = now / 6000L;
        String tip = "Wskazówka: " + TIPS[(int) (slot % TIPS.length)];
        float ph = (now % 6000L) / 6000f;
        float ta = ph < 0.1f ? ph / 0.1f : ph > 0.9f ? (1f - ph) / 0.1f : 1f;
        int tw = g.width(tip);
        int tx = Math.max((w - tw) / 2, wx + 6 * 6 * Math.max(1, px * 2 / 3) + pad);
        if (tx + tw <= w - pad) g.text(tip, tx, h - pad - 24, mul(0xFFD8CCF5, 0.9f * ta), true);

        // pasek na samym dole – płynący fioletowy odcinek (gra nie podaje postępu łączenia)
        int barH = Math.max(2, px + 1);
        g.fill(0, h - barH, w, h, 0xFF120A24);
        int seg = w / 4;
        int off = (int) ((now / 3) % (w + seg)) - seg;
        int x1 = Math.max(0, off), x2 = Math.min(w, off + seg);
        if (x2 > x1) {
            g.gradient(x1, h - barH, x2, h, 0xFFC084FC, 0xFF7C3AED);
            g.fill(x1, h - barH - 1, x2, h - barH, 0x40C084FC);
        }
    }

    private static final String[] TIPS = {
        "prawy Shift otwiera menu Void Client",
        "F8 zapisuje ostatnie 30 sekund – włącz Klipy w launcherze",
        "czat ze znajomymi działa też w grze: menu → Znajomi",
        "kalkulator w menu policzy stacki, shulkery i koordynaty Netheru",
        "animowany nick ustawisz w Kosmetyki → Nicki",
        "celownik narysujesz sam: Wygląd → Celownik → Rysowany",
        "klawisz emotek otwiera koło emotek – zwierzak zatańczy z Tobą",
        "Lekarz gry w launcherze naprawi większość problemów jednym kliknięciem",
        "status nad głową wpiszesz w launcherze, w zakładce Kosmetyki",
        "Muzyka w grze pokazuje Spotify, YouTube Music i inne odtwarzacze"
    };

    // ───────────── Menu pauzy (Esc w świecie) ─────────────

    /** Moduł „Menu pauzy Void” (Gra). Pole zostaje dla adapterów (poświata przycisków). */
    public static boolean pauseTheme = true;

    /**
     * Tło menu pauzy: świat zostaje widoczny pod fioletową mgłą z gwiazdami, w rogu logo Void,
     * na dole wskazówka. Rysowane pod przyciskami (po tle gry, przed widżetami).
     */
    public static void pause(Gfx g, int w, int h) {
        pauseTheme = dev.oneonly.voidclient.core.module.Modules.PAUSE_MENU.isEnabled();
        if (!pauseTheme) return;
        long now = System.currentTimeMillis();
        g.gradient(0, 0, w, h, 0xB80E0620, 0xD81A0B33);
        float b = 0.5f + 0.5f * (float) Math.sin(now / 2600.0);
        nebula(g, (int) (w * 0.15), (int) (h * 0.25), Math.max(w, h) / 4, 0xFF7C3AED, 0.035f + 0.015f * b);
        nebula(g, (int) (w * 0.88), (int) (h * 0.78), Math.max(w, h) / 3, 0xFFD946EF, 0.03f + 0.015f * (1 - b));
        stars(g, w, h, 0.7f, now, 70);
        // winieta – ciemniejsze brzegi, żeby środek z przyciskami był czytelny
        int v = Math.max(8, Math.min(w, h) / 10);
        for (int i = 0; i < v; i += 2) {
            int al = (int) (70 * (1f - i / (float) v));
            int c = al << 24;
            g.fill(0, i, w, i + 2, c);
            g.fill(0, h - i - 2, w, h - i, c);
        }
        int pad = Math.max(8, Math.min(w, h) / 26);
        int r = Math.max(8, Math.min(w, h) / 24);
        int ox = pad + r, oy = h - pad - r - 2;
        orb(g, ox, oy, r, 1f, now);
        int px = Math.max(1, Math.min(w, h) / 140);
        int wx = ox + r + pad;
        wordLeft(g, "VOID", wx, oy - 7 * px - px, px, 0xFFF5E9FF, 0xFF6D28D9);
        int px2 = Math.max(1, px * 2 / 3);
        wordLeft(g, "CLIENT", wx, oy + px, px2, 0xFFC084FC, 0xFF3B1170);
        long slot = now / 7000L;
        String tip = TIPS[(int) ((slot + 3) % TIPS.length)];
        tip = Character.toUpperCase(tip.charAt(0)) + tip.substring(1);
        int tw = g.width(tip);
        int tx = Math.max((w - tw) / 2, wx + 6 * 4 * px + pad);
        if (tx + tw <= w - pad) g.text(tip, tx, h - pad - 9, 0xA0D8CCF5, true);
    }

    /** Cienki okrąg (zarys) – do fal w tle. */
    private static void ring(Gfx g, int cx, int cy, int r, int argb) {
        if (r <= 0 || (argb >>> 24) == 0) return;
        int steps = Math.max(24, r * 3);
        int lastX = Integer.MIN_VALUE, lastY = Integer.MIN_VALUE;
        for (int i = 0; i < steps; i++) {
            double t = i * Math.PI * 2 / steps;
            int x = cx + (int) Math.round(Math.cos(t) * r), y = cy + (int) Math.round(Math.sin(t) * r * 0.55);
            if (x == lastX && y == lastY) continue;
            g.fill(x, y, x + 1, y + 1, argb);
            lastX = x; lastY = y;
        }
    }

    /** Pikselowy napis wyrównany do lewej (x = lewa krawędź). */
    private static void wordLeft(Gfx g, String text, int x, int y, int px, int color, int shadow) {
        int w = text.length() * 6 * px - px;
        word(g, text, x + w / 2, y, px, color, shadow);
    }

    // ───────────── Tło menu (główne menu, Multiplayer, Opcje… gdy nie ma świata) ─────────────

    /** Gwiezdna pustka z mgławicami i spadającą gwiazdą – zamiast panoramy i ziemi w menu gry. */
    public static void menu(Gfx g, int w, int h) {
        long now = System.currentTimeMillis();
        g.gradient(0, 0, w, h, 0xFF07040F, 0xFF170A2E);
        // mgławice – duże, bardzo przezroczyste plamy, powoli "oddychają"
        float b = 0.5f + 0.5f * (float) Math.sin(now / 2600.0);
        nebula(g, (int) (w * 0.18), (int) (h * 0.3), Math.max(w, h) / 4, 0xFF7C3AED, 0.05f + 0.02f * b);
        nebula(g, (int) (w * 0.85), (int) (h * 0.75), Math.max(w, h) / 3, 0xFFA855F7, 0.045f + 0.02f * (1 - b));
        nebula(g, (int) (w * 0.6), (int) (h * 0.12), Math.max(w, h) / 6, 0xFFD946EF, 0.03f);
        stars(g, w, h, 1f, now, 140);
        // kula pustki w rogu
        int r = Math.max(18, Math.min(w, h) / 7);
        int ox = w - r - Math.max(10, w / 14), oy = h - r - Math.max(30, h / 7);
        circle(g, ox, oy, r + Math.max(3, r / 6), 0x14A855F7);
        circle(g, ox, oy, r, 0x507C3AED);
        circle(g, ox, oy, r - Math.max(2, r / 10), 0x602A0A55);
        circle(g, ox, oy, r - Math.max(4, r / 5), 0x700B0418);
        shootingStar(g, w, h, now, 7000, 0.95f, 0.05f);
    }

    /** Spadająca gwiazda co `period` ms, startuje z (sx0·w, sy0·h) i leci w lewo w dół. */
    private static void shootingStar(Gfx g, int w, int h, long now, long period, float sx0, float sy0) {
        long t = now % period;
        if (t >= 900) return;
        float p = t / 900f;
        int sx = (int) (w * (sx0 - 0.5f * p)), sy = (int) (h * (sy0 + 0.25f * p));
        int fade = (int) (255 * (p < 0.2f ? p / 0.2f : 1f - (p - 0.2f) / 0.8f));
        for (int i = 0; i < 14; i++) {
            int al = Math.max(0, fade - i * 18);
            g.fill(sx + i * 2, sy - i, sx + i * 2 + 2, sy - i + 1, al << 24 | 0xF0ABFC);
        }
        g.fill(sx - 1, sy - 1, sx + 2, sy + 2, fade << 24 | 0xFFFFFF);
    }

    // ───────────── Menu główne: animacje na wierzchu obracającej się panoramy pustki ─────────────

    /** Unoszące się iskry pustki i spadające gwiazdy (rysowane po menu – lekkie i przezroczyste). */
    public static void titleFx(Gfx g, int w, int h) {
        long now = System.currentTimeMillis();
        for (int i = 0; i < 46; i++) {
            float speed = 0.012f + (hash(i * 31 + 3) % 1000) / 1000f * 0.02f;     // px na ms
            int span = h + 30;
            int y = h + 10 - (int) ((now * speed + hash(i * 17 + 9) % span) % span);
            int baseX = (int) (hash(i * 11 + 2) % Math.max(1, w));
            int x = baseX + (int) (Math.sin(now / 900.0 + i) * 6);
            float life = 1f - (float) (h + 10 - y) / span;                       // 1 na dole → 0 u góry
            float tw = 0.6f + 0.4f * (float) Math.sin(now / 250.0 + i * 2.3);
            float a = Math.min(1f, life * 1.6f) * tw * 0.75f;
            int s = i % 5 == 0 ? 2 : 1;
            int col = i % 3 == 0 ? 0xFFF0ABFC : i % 3 == 1 ? 0xFFC084FC : 0xFFE9D5FF;
            g.fill(x, y, x + s, y + s, mul(col, a));
            if (s == 2) g.fill(x - 1, y - 1, x + 3, y + 3, mul(col, a * 0.18f));    // mała poświata
        }
        shootingStar(g, w, h, now, 5200, 0.9f, 0.08f);
        shootingStar(g, w, h, now + 2600, 8300, 0.55f, 0.02f);
    }

    /** Fioletowa poświata wokół przycisku pod kursorem. */
    public static void buttonGlow(Gfx g, int x, int y, int w, int h) {
        float p = 0.6f + 0.4f * (float) Math.sin(System.currentTimeMillis() / 220.0);
        g.border(x - 1, y - 1, w + 2, h + 2, mul(0xFFE9D5FF, 0.9f * p));
        g.border(x - 2, y - 2, w + 4, h + 4, mul(0xFFC084FC, 0.55f * p));
        g.border(x - 3, y - 3, w + 6, h + 6, mul(0xFFA855F7, 0.25f * p));
    }

    /** Miękka plama: wiele cienkich warstw (co 2 piksele w pionie, żeby było lekko dla FPS). */
    private static void nebula(Gfx g, int cx, int cy, int r, int rgb, float a) {
        int layers = 10;
        for (int k = layers; k >= 1; k--) {
            int rr = r * k / layers;
            int col = mul(rgb, a * 0.45f);
            if ((col >>> 24) == 0) col = 1 << 24 | (rgb & 0xFFFFFF);
            for (int dy = -rr; dy <= rr; dy += 2) {
                int half = (int) Math.sqrt((double) rr * rr - (double) dy * dy);
                g.fill(cx - half, cy + dy, cx + half + 1, cy + dy + 2, col);
            }
        }
    }

    private static void stars(Gfx g, int w, int h, float a, long now, int count) {
        for (int i = 0; i < count; i++) {
            int sx = (int) (hash(i * 7 + 1) % Math.max(1, w));
            int sy = (int) (hash(i * 13 + 5) % Math.max(1, h));
            float tw = 0.35f + 0.65f * (0.5f + 0.5f * (float) Math.sin(now / 600.0 + i * 1.7));
            int size = i % 9 == 0 ? 2 : 1;
            int col = i % 4 == 0 ? 0xFFF0ABFC : i % 3 == 0 ? 0xFFC084FC : 0xFFE9D5FF;
            g.fill(sx, sy, sx + size, sy + size, mul(col, a * tw * 0.8f));
        }
    }

    // ───────────── Rysowanie ─────────────

    private static final int BG_TOP = 0xFF07040F, BG_BOTTOM = 0xFF1A0B33;

    private static void draw(Gfx g, int w, int h, float a, float progress, String title, boolean text) {
        // Nowa plansza 3.0 (styl „Nebula” z launchera): mgławice w ruchu, gwiazdy lecące z głębi,
        // czarna dziura z dyskiem i falujący napis VOID. Nadal tylko prostokąty – działa od pierwszej klatki.
        long now = System.currentTimeMillis();
        g.gradient(0, 0, w, h, mul(BG_TOP, a), mul(BG_BOTTOM, a));
        double t = now / 1000.0;
        int big = Math.max(w, h);
        nebula(g, (int) (w * (0.25 + 0.05 * Math.sin(t * 0.21))), (int) (h * (0.3 + 0.04 * Math.cos(t * 0.17))), big / 4, 0xFF7C3AED, a * 0.07f);
        nebula(g, (int) (w * (0.78 + 0.04 * Math.cos(t * 0.19))), (int) (h * (0.7 + 0.05 * Math.sin(t * 0.23))), big / 3, 0xFFD946EF, a * 0.05f);
        nebula(g, (int) (w * (0.6 + 0.06 * Math.sin(t * 0.13))), (int) (h * 0.15), big / 5, 0xFF3B82F6, a * 0.04f);

        int px = Math.max(2, Math.min(w, h) / 110);           // wielkość "piksela" napisu
        int cx = w / 2;
        int wordH = 7 * px;
        int r = Math.max(14, Math.min(w, h) / 10);            // promień czarnej dziury
        int blockH = r * 2 + px * 8 + wordH + px * 4 + wordH;
        int cy = h / 2 - blockH / 2 + r - (text ? h / 20 : 0);

        warp(g, w, h, cx, cy, a, now, 110);
        blackHole(g, cx, cy, r, a, now);

        // napis VOID – litery falują i mają gradient od różu do fioletu; CLIENT rozstrzelone pod spodem
        int y1 = cy + r + px * 8;
        wordWave(g, "VOID", cx, y1, px, a, now);
        int px2 = Math.max(1, px * 2 / 3);
        word(g, "CLIENT", cx, y1 + wordH + px * 3, px2, mul(0xFFC4B5FD, a * 0.9f), mul(0xFF2E1065, a));

        // pasek postępu ze świecącą głowicą i procentami z pikseli
        int barW = Math.min(w * 2 / 5, 300), barH = Math.max(3, px + 1);
        int bx = cx - barW / 2, by = y1 + wordH + px * 3 + 7 * px2 + px * 7;
        if (text) {
            int tw = g.width(title);
            g.text(title, cx - tw / 2, by, mul(0xFFE9D5FF, a), true);
            by += 14;
        }
        g.fill(bx, by, bx + barW, by + barH, mul(0xFF1A0E33, a));
        if (progress >= 0f) {
            int fw = (int) (barW * clamp(progress));
            g.gradient(bx, by, bx + fw, by + barH, mul(0xFFF0ABFC, a), mul(0xFF7C3AED, a));
            if (fw > 2) {
                circle(g, bx + fw, by + barH / 2, barH + 2, mul(0xFFF0ABFC, a * 0.35f));
                g.fill(bx + fw - 1, by - 1, bx + fw + 1, by + barH + 1, mul(0xFFFFFFFF, a));
            }
            int pct = Math.round(clamp(progress) * 100);
            int dpx = Math.max(1, px / 2);
            word(g, pct + "%", cx, by + barH + px * 3, dpx, mul(0xFFB9A8E0, a), mul(0xFF1A0E33, a));
        } else {
            int seg = barW / 3;
            int off = (int) ((now / 4) % (barW + seg)) - seg;
            int x1 = Math.max(bx, bx + off), x2 = Math.min(bx + barW, bx + off + seg);
            if (x2 > x1) g.gradient(x1, by, x2, by + barH, mul(0xFFF0ABFC, a), mul(0xFF7C3AED, a));
        }
        if (text) {
            String by1 = "by: 1nonly $";
            g.text(by1, 6, h - 12, mul(0xFF8B7AA8, a), false);
        }
    }

    /** Gwiazdy lecące z głębi (od środka na zewnątrz) – im dalej, tym dłuższa smuga i jaśniej. */
    private static void warp(Gfx g, int w, int h, int cx, int cy, float a, long now, int count) {
        double maxR = Math.hypot(w, h) * 0.6;
        for (int i = 0; i < count; i++) {
            double ang = (hash(i * 97 + 11) % 10000) / 10000.0 * Math.PI * 2;
            double speed = 0.08 + (hash(i * 31 + 7) % 1000) / 1000.0 * 0.22;
            double life = ((now / 1000.0) * speed + (hash(i * 53 + 3) % 1000) / 1000.0) % 1.0;
            double d = life * life * maxR;
            if (d < 10) continue;
            double len = 1 + life * life * 14;
            int col = i % 5 == 0 ? 0xFFF0ABFC : i % 3 == 0 ? 0xFFC4B5FD : 0xFFEDE9FE;
            float al = a * (float) Math.min(1, life * 2.2) * 0.85f;
            double c = Math.cos(ang), s = Math.sin(ang);
            int sz = life > 0.7 ? 2 : 1;
            for (int k = 0; k < (int) len; k += Math.max(1, sz)) {
                int x = cx + (int) (c * (d - k)), y = cy + (int) (s * (d - k) * 0.8);
                if (x < 0 || y < 0 || x >= w || y >= h) continue;
                g.fill(x, y, x + sz, y + sz, mul(col, al * (1f - k / (float) len)));
            }
        }
    }

    /** Czarna dziura: poświata, dysk z krążącymi drobinkami (pochylony), ciemny środek i jasny brzeg. */
    private static void blackHole(Gfx g, int cx, int cy, int r, float a, long now) {
        float pulse = 0.5f + 0.5f * (float) Math.sin(now / 800.0);
        for (int k = 5; k >= 1; k--) circle(g, cx, cy, r + k * Math.max(3, r / 5), mul(0xFFA855F7, a * (0.035f + 0.02f * pulse) * (6 - k) / 2f));
        // tył dysku (za kulą)
        disk(g, cx, cy, r, a, now, true);
        circle(g, cx, cy, r, mul(0xFFF0ABFC, a * 0.9f));
        circle(g, cx, cy, r - 1, mul(0xFF7C3AED, a));
        circle(g, cx, cy, r - Math.max(2, r / 8), mul(0xFF14062B, a));
        circle(g, cx, cy, r - Math.max(4, r / 5), mul(0xFF000000, a));
        // przód dysku (przed kulą)
        disk(g, cx, cy, r, a, now, false);
    }

    private static void disk(Gfx g, int cx, int cy, int r, float a, long now, boolean back) {
        int n = 90;
        for (int i = 0; i < n; i++) {
            double ang = now / 1400.0 * (1 + (i % 3) * 0.15) + i * Math.PI * 2 / n;
            double sin = Math.sin(ang);
            if (back != (sin < 0)) continue;
            double rad = r * (1.45 + (hash(i * 13 + 1) % 100) / 100.0 * 0.6);
            int x = cx + (int) (Math.cos(ang) * rad), y = cy + (int) (sin * rad * 0.28) - (int) (Math.cos(ang) * rad * 0.08);
            float br = (float) (0.55 + 0.45 * Math.cos(ang - 0.6)); // jaśniej po stronie, która „leci” do nas
            int col = i % 4 == 0 ? 0xFFFFFFFF : i % 2 == 0 ? 0xFFF0ABFC : 0xFFC084FC;
            int s = i % 6 == 0 ? 3 : 2;
            g.fill(x - s / 2, y - s / 2, x - s / 2 + s, y - s / 2 + s, mul(col, a * br * (back ? 0.55f : 1f)));
        }
    }

    /** Napis z pikseli: każda litera lekko podskakuje, kolor przechodzi od różu (góra) do fioletu (dół). */
    private static void wordWave(Gfx g, String s, int cx, int y, int px, float a, long now) {
        int gap = px;
        int width = s.length() * 5 * px + (s.length() - 1) * gap;
        int x = cx - width / 2;
        for (int i = 0; i < s.length(); i++) {
            String bits = glyph(s.charAt(i));
            int dy = (int) Math.round(Math.sin(now / 380.0 - i * 0.7) * px * 0.9);
            if (bits != null) {
                for (int row = 0; row < 7; row++) for (int col = 0; col < 5; col++) {
                    if (bits.charAt(row * 5 + col) != '1') continue;
                    int fx = x + col * px, fy = y + row * px + dy;
                    g.fill(fx + px / 2 + 1, fy + px / 2 + 1, fx + px + px / 2 + 1, fy + px + px / 2 + 1, mul(0xFF2E1065, a));
                }
                for (int row = 0; row < 7; row++) {
                    int c = lerp(0xFFFDF4FF, 0xFFA855F7, row / 6f);
                    for (int col = 0; col < 5; col++) {
                        if (bits.charAt(row * 5 + col) != '1') continue;
                        int fx = x + col * px, fy = y + row * px + dy;
                        g.fill(fx, fy, fx + px, fy + px, mul(c, a));
                    }
                }
            }
            x += 5 * px + gap;
        }
    }

    private static int lerp(int c1, int c2, float k) {
        int r = (int) ((c1 >> 16 & 255) + ((c2 >> 16 & 255) - (c1 >> 16 & 255)) * k);
        int gg = (int) ((c1 >> 8 & 255) + ((c2 >> 8 & 255) - (c1 >> 8 & 255)) * k);
        int b = (int) ((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k);
        return 0xFF000000 | r << 16 | gg << 8 | b;
    }

    /** Kula pustki: ciemny środek, fioletowy brzeg, poświata i krążące drobinki. */
    private static void orb(Gfx g, int cx, int cy, int r, float a, long now) {
        float pulse = 0.5f + 0.5f * (float) Math.sin(now / 700.0);
        // poświata – kilka coraz większych, przezroczystych kręgów
        for (int k = 4; k >= 1; k--) {
            int rr = r + k * Math.max(3, r / 6);
            circle(g, cx, cy, rr, mul(0xFFA855F7, a * (0.05f + 0.03f * pulse) * (5 - k) / 2f));
        }
        circle(g, cx, cy, r, mul(0xFF7C3AED, a));
        circle(g, cx, cy, r - Math.max(2, r / 10), mul(0xFF2A0A55, a));
        circle(g, cx, cy, r - Math.max(4, r / 5), mul(0xFF0B0418, a));
        // jasny błysk na brzegu
        int hs = Math.max(2, r / 7);
        g.fill(cx - r / 2 - hs, cy - r / 2 - hs, cx - r / 2, cy - r / 2, mul(0xFFE9D5FF, a * 0.9f));
        // krążące drobinki
        for (int i = 0; i < 10; i++) {
            double ang = now / 900.0 + i * Math.PI * 2 / 10;
            double rad = r * 1.35 + Math.sin(now / 500.0 + i) * r * 0.08;
            int x = cx + (int) (Math.cos(ang) * rad), y = cy + (int) (Math.sin(ang) * rad * 0.45);
            int s = i % 3 == 0 ? 3 : 2;
            g.fill(x - s / 2, y - s / 2, x - s / 2 + s, y - s / 2 + s, mul(i % 2 == 0 ? 0xFFF0ABFC : 0xFFC084FC, a));
        }
    }

    private static void circle(Gfx g, int cx, int cy, int r, int argb) {
        if (r <= 0 || (argb >>> 24) == 0) return;
        for (int dy = -r; dy <= r; dy++) {
            int half = (int) Math.sqrt((double) r * r - (double) dy * dy);
            g.fill(cx - half, cy + dy, cx + half + 1, cy + dy + 1, argb);
        }
    }

    // ───────────── Pikselowy napis ─────────────

    private static final String[] GLYPHS = {
        "V", "10001100011000110001010100101000100",
        "O", "01110100011000110001100011000101110",
        "I", "11111001000010000100001000010011111",
        "D", "11110100011000110001100011000111110",
        "C", "01111100001000010000100001000001111",
        "L", "10000100001000010000100001000011111",
        "E", "11111100001000011110100001000011111",
        "N", "10001110011010110011100011000110001",
        "T", "11111001000010000100001000010000100",
        "0", "01110100011001110101110011000101110",
        "1", "00100011000010000100001000010001110",
        "2", "01110100010000100010001000100011111",
        "3", "11111000100010000010000011000101110",
        "4", "00010001100101010010111110001000010",
        "5", "11111100001111000001000011000101110",
        "6", "00110010001000011110100011000101110",
        "7", "11111000010001000100010000100001000",
        "8", "01110100011000101110100011000101110",
        "9", "01110100011000101111000010001001100",
        "%", "11001110010001000100010000100110011"
    };

    private static String glyph(char c) {
        for (int i = 0; i < GLYPHS.length; i += 2) if (GLYPHS[i].charAt(0) == c) return GLYPHS[i + 1];
        return null;
    }

    private static void word(Gfx g, String s, int cx, int y, int px, int color, int shadow) {
        int gap = px;
        int width = s.length() * 5 * px + (s.length() - 1) * gap;
        int x = cx - width / 2;
        for (int i = 0; i < s.length(); i++) {
            String bits = glyph(s.charAt(i));
            if (bits != null) {
                for (int row = 0; row < 7; row++) for (int col = 0; col < 5; col++) {
                    if (bits.charAt(row * 5 + col) != '1') continue;
                    int fx = x + col * px, fy = y + row * px;
                    g.fill(fx + px / 2 + 1, fy + px / 2 + 1, fx + px + px / 2 + 1, fy + px + px / 2 + 1, shadow);
                }
                for (int row = 0; row < 7; row++) for (int col = 0; col < 5; col++) {
                    if (bits.charAt(row * 5 + col) != '1') continue;
                    int fx = x + col * px, fy = y + row * px;
                    g.fill(fx, fy, fx + px, fy + px, color);
                }
            }
            x += 5 * px + gap;
        }
    }

    // ───────────── Pomocnicze ─────────────

    private static float clamp(float v) { return v < 0f ? 0f : v > 1f ? 1f : v; }

    private static long hash(long x) {
        x ^= x << 13; x ^= x >>> 7; x ^= x << 17;
        x = x * 0x9E3779B97F4A7C15L;
        return (x >>> 1) ^ (x >>> 33);
    }

    private static int mul(int argb, float a) {
        int al = Math.round((argb >>> 24) * Math.max(0f, Math.min(1f, a)));
        return al << 24 | (argb & 0x00FFFFFF);
    }
}
