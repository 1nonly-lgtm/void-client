package dev.oneonly.voidclient.core.fx;

import dev.oneonly.voidclient.core.Gfx;
import dev.oneonly.voidclient.core.module.Modules;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * Pękający ekran po śmierci: błysk, pęknięcia rozchodzące się od punktu uderzenia jak na szybie,
 * potem odłamki opadają i odsłaniają zwykły ekran „Nie żyjesz”. Rysowane na wierzchu ekranu śmierci, ok. 1,6 s.
 */
public final class DeathFx {
    private DeathFx() {}

    private static final long LEN = 1650;
    private static long start;
    private static int seed, lastW, lastH;
    private static final List<int[]> CRACKS = new ArrayList<>(); // x1, y1, x2, y2, pojawia się w ms, grubość
    private static final List<float[]> SHARDS = new ArrayList<>(); // x, y, rozmiar, vx, vy, odcień

    /** Wywoływane przy otwarciu ekranu śmierci. */
    public static void begin() {
        start = System.currentTimeMillis();
        seed = (int) (start & 0x7fffffff);
        lastW = -1;
    }

    public static boolean active() {
        return start != 0 && Modules.DEATHFX.isEnabled() && System.currentTimeMillis() - start < LEN;
    }

    private static void build(int w, int h) {
        lastW = w; lastH = h;
        CRACKS.clear(); SHARDS.clear();
        Random r = new Random(seed);
        int cx = (int) (w * (0.38 + r.nextDouble() * 0.24)), cy = (int) (h * (0.36 + r.nextDouble() * 0.2));
        int rays = 11 + r.nextInt(4);
        float reach = (float) Math.hypot(w, h);
        List<int[]> ring = new ArrayList<>();
        for (int i = 0; i < rays; i++) {
            double ang = (i + r.nextDouble() * 0.6) / rays * Math.PI * 2;
            double x = cx, y = cy;
            int t = 0;
            int segs = 5 + r.nextInt(3);
            for (int s = 0; s < segs; s++) {
                double len = reach / segs * (0.55 + r.nextDouble() * 0.6);
                ang += (r.nextDouble() - 0.5) * 0.45;
                double nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len;
                int thick = s < 2 ? 2 : 1;
                CRACKS.add(new int[]{(int) x, (int) y, (int) nx, (int) ny, t, thick});
                if (s == 1 || s == 2) ring.add(new int[]{(int) nx, (int) ny, i, s});
                // odgałęzienie
                if (r.nextDouble() < 0.45) {
                    double ba = ang + (r.nextBoolean() ? 1 : -1) * (0.5 + r.nextDouble() * 0.5), bl = len * (0.4 + r.nextDouble() * 0.4);
                    CRACKS.add(new int[]{(int) nx, (int) ny, (int) (nx + Math.cos(ba) * bl), (int) (ny + Math.sin(ba) * bl), t + 60, 1});
                }
                x = nx; y = ny;
                t += 38 + r.nextInt(30);
            }
        }
        // pęknięcia w poprzek – łączą sąsiednie promienie jak pajęczyna
        for (int k = 0; k < ring.size(); k++) {
            int[] a = ring.get(k);
            for (int j = 0; j < ring.size(); j++) {
                int[] b = ring.get(j);
                if (b[3] == a[3] && (b[2] == (a[2] + 1) % rays)) CRACKS.add(new int[]{a[0], a[1], b[0], b[1], 110 + a[3] * 70, 1});
            }
        }
        // małe pęknięcia przy punkcie uderzenia
        for (int i = 0; i < 14; i++) {
            double ang = r.nextDouble() * Math.PI * 2, l = 6 + r.nextDouble() * 20;
            CRACKS.add(new int[]{cx, cy, (int) (cx + Math.cos(ang) * l), (int) (cy + Math.sin(ang) * l), 0, 1});
        }
        for (int i = 0; i < 70; i++) {
            float sx = (float) (r.nextDouble() * w), sy = (float) (r.nextDouble() * h);
            float dx = sx - cx, dy = sy - cy, d = (float) Math.max(1, Math.hypot(dx, dy));
            SHARDS.add(new float[]{sx, sy, 4 + r.nextInt(9), dx / d * (20 + r.nextInt(40)), -20 - r.nextInt(60), r.nextFloat()});
        }
        CRACKS.add(0, new int[]{cx, cy, cx, cy, 0, 0}); // punkt uderzenia
    }

    /** Rysuje efekt na wierzchu ekranu śmierci. */
    public static void draw(Gfx g, int w, int h) {
        if (!active()) return;
        float t = System.currentTimeMillis() - start;
        if (w != lastW || h != lastH) build(w, h);
        int[] hit = CRACKS.get(0);
        // zakrycie ekranu śmierci: ciemna czerwień, która w drugiej połowie znika razem z odłamkami
        float cover = t < 950 ? 1f : Math.max(0f, 1f - (t - 950) / 450f);
        if (cover > 0) g.fill(0, 0, w, h, argb((int) (cover * 200), 0x120208));
        // błysk uderzenia
        if (t < 220) {
            float f = 1f - t / 220f;
            g.fill(0, 0, w, h, argb((int) (f * 170), 0xFFE4E4));
            int rad = (int) (18 + t * 0.35f);
            for (int i = 3; i >= 1; i--) round(g, hit[0] - rad * i / 3, hit[1] - rad * i / 3, hit[0] + rad * i / 3, hit[1] + rad * i / 3, argb((int) (f * 60 * i), 0xFFFFFF));
        }
        // pęknięcia
        float crackFade = t < 1000 ? 1f : Math.max(0f, 1f - (t - 1000) / 400f);
        if (crackFade > 0) {
            for (int i = 1; i < CRACKS.size(); i++) {
                int[] c = CRACKS.get(i);
                float p = Math.min(1f, Math.max(0f, (t - c[4]) / 70f));
                if (p <= 0) continue;
                int x2 = (int) (c[0] + (c[2] - c[0]) * p), y2 = (int) (c[1] + (c[3] - c[1]) * p);
                line(g, c[0] + 1, c[1] + 1, x2 + 1, y2 + 1, 1, argb((int) (crackFade * 150), 0x000000));
                line(g, c[0], c[1], x2, y2, c[5], argb((int) (crackFade * 235), 0xF4EEFF));
                if (c[5] > 1) line(g, c[0], c[1] - 1, x2, y2 - 1, 1, argb((int) (crackFade * 90), 0xC7D2FE));
            }
        }
        // odłamki: po 900 ms rozpryskują się i opadają
        if (t > 880) {
            float s = (t - 880) / 1000f;
            float fade = Math.max(0f, 1f - s * 1.35f);
            for (float[] sh : SHARDS) {
                int x = (int) (sh[0] + sh[3] * s * 3), y = (int) (sh[1] + sh[4] * s + 260 * s * s);
                int sz = (int) sh[2];
                int col = sh[5] < 0.5f ? 0xE9E3FF : 0xA5B4FC;
                // trójkątny odłamek szkła, obrócony w zależności od odcienia
                boolean flip = sh[5] > 0.25f && sh[5] < 0.75f;
                for (int i = 0; i < sz; i++) {
                    int rw = Math.max(1, sz - i);
                    int rx = flip ? x + sz - rw : x;
                    g.fill(rx, y + i, rx + rw, y + i + 1, argb((int) (fade * (i == 0 ? 240 : 150)), i == 0 ? 0xFFFFFF : col));
                }
            }
        }
    }

    private static int argb(int a, int rgb) { return (Math.max(0, Math.min(255, a)) << 24) | (rgb & 0xFFFFFF); }

    private static void round(Gfx g, int x1, int y1, int x2, int y2, int c) {
        int r = (x2 - x1) / 2;
        for (int yy = y1; yy < y2; yy++) {
            double dy = yy + 0.5 - (y1 + y2) / 2.0;
            int half = (int) Math.sqrt(Math.max(0, r * r - dy * dy));
            if (half > 0) g.fill((x1 + x2) / 2 - half, yy, (x1 + x2) / 2 + half, yy + 1, c);
        }
    }

    /** Linia z prostokątów – kolejne piksele w tym samym rzędzie/kolumnie łączone w jeden prostokąt. */
    static void line(Gfx g, int x1, int y1, int x2, int y2, int th, int c) {
        int dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1);
        if (dx == 0 && dy == 0) return;
        if (dx >= dy) {
            if (x1 > x2) { int t = x1; x1 = x2; x2 = t; t = y1; y1 = y2; y2 = t; }
            int runStart = x1, runY = y1;
            for (int x = x1; x <= x2; x++) {
                int y = y1 + (int) Math.round((double) (y2 - y1) * (x - x1) / dx);
                if (y != runY) { g.fill(runStart, runY, x, runY + th, c); runStart = x; runY = y; }
            }
            g.fill(runStart, runY, x2 + 1, runY + th, c);
        } else {
            if (y1 > y2) { int t = x1; x1 = x2; x2 = t; t = y1; y1 = y2; y2 = t; }
            int runStart = y1, runX = x1;
            for (int y = y1; y <= y2; y++) {
                int x = x1 + (int) Math.round((double) (x2 - x1) * (y - y1) / dy);
                if (x != runX) { g.fill(runX, runStart, runX + th, y, c); runStart = y; runX = x; }
            }
            g.fill(runX, runStart, runX + th, y2 + 1, c);
        }
    }
}
