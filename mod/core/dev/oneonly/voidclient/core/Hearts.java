package dev.oneonly.voidclient.core;

import java.util.ArrayList;
import java.util.List;

/**
 * Animowane serca: rysowane na pasku zdrowia gry (bez podmiany tekstur, więc działa w każdej wersji).
 * Obrażenia – utracone serca pękają na kawałki i błyskają na czerwono; leczenie – iskierki lecą w górę;
 * mało życia (≤ 2 serca) – pasek pulsuje jak bicie serca.
 */
public final class Hearts {
    private Hearts() {}

    private static float last = -1;
    private static long lastFrame;
    private static long flashAt, healAt;
    private static int flashFrom, flashTo, healFrom, healTo;
    private static final List<float[]> parts = new ArrayList<>(); // x, y, vx, vy, life, color, size

    /** Co klatkę z renderHud (gdy pasek zdrowia jest widoczny). */
    public static void render(Gfx g, Game game, int w, int h) {
        float hp;
        try { hp = game.health(); } catch (Throwable t) { return; }
        if (hp < 0) { last = -1; parts.clear(); return; }
        long now = System.currentTimeMillis();
        float dt = lastFrame == 0 ? 0 : Math.min(0.05f, (now - lastFrame) / 1000f);
        lastFrame = now;
        int left = w / 2 - 91, y = h - 39;

        if (last >= 0 && Math.abs(hp - last) >= 0.5f) {
            int a = heartIndex(Math.min(hp, last)), b = heartIndex(Math.max(hp, last) - 0.01f);
            if (hp < last) { // obrażenia: kawałki serc lecą w dół
                flashAt = now; flashFrom = a; flashTo = b;
                for (int i = a; i <= b && i < 10; i++) {
                    int cx = left + i * 8 + 4;
                    for (int k = 0; k < 6; k++) {
                        double ang = Math.random() * Math.PI - Math.PI;
                        float sp = 25 + (float) Math.random() * 45;
                        parts.add(new float[]{cx, y + 4, (float) Math.cos(ang) * sp, (float) Math.sin(ang) * sp - 20, 1f, k % 2 == 0 ? 0xFFFF3B3B : 0xFFB91C1C, k % 3 == 0 ? 2 : 1});
                    }
                }
            } else { // leczenie: różowo-zielone iskierki w górę
                healAt = now; healFrom = a; healTo = b;
                for (int i = a; i <= b && i < 10; i++) {
                    int cx = left + i * 8 + 4;
                    for (int k = 0; k < 4; k++) {
                        parts.add(new float[]{cx + (float) (Math.random() * 8 - 4), y + 4, (float) (Math.random() * 16 - 8), -20 - (float) Math.random() * 25, 1f, k % 2 == 0 ? 0xFFFDA4AF : 0xFF86EFAC, 1});
                    }
                }
            }
        }
        last = hp;

        // błysk na pasku po obrażeniach
        float fl = 1f - (now - flashAt) / 350f;
        if (fl > 0) for (int i = flashFrom; i <= flashTo && i < 10; i++) outline(g, left + i * 8, y, mul(0xFFFF5555, fl));
        float he = 1f - (now - healAt) / 500f;
        if (he > 0) for (int i = healFrom; i <= healTo && i < 10; i++) outline(g, left + i * 8, y, mul(0xFF86EFAC, he));

        // mało życia: bicie serca (dwa szybkie uderzenia co sekundę)
        if (hp > 0 && hp <= 4) {
            float t = (now % 1000L) / 1000f;
            float beat = (float) Math.max(Math.exp(-Math.pow((t - 0.08) * 14, 2)), 0.7 * Math.exp(-Math.pow((t - 0.3) * 14, 2)));
            int n = Math.max(1, heartIndex(hp - 0.01f) + 1);
            for (int i = 0; i < n && i < 10; i++) {
                int x = left + i * 8;
                g.fill(x - 1, y - 1, x + 10, y + 10, mul(0xFFFF2D2D, 0.28f * beat));
            }
        }

        // kawałki
        for (int i = parts.size() - 1; i >= 0; i--) {
            float[] p = parts.get(i);
            p[0] += p[2] * dt; p[1] += p[3] * dt;
            p[3] += (p[5] == 0xFFFDA4AF || p[5] == 0xFF86EFAC ? -10 : 160) * dt;
            p[4] -= dt * 1.6f;
            if (p[4] <= 0) { parts.remove(i); continue; }
            int s = (int) p[6];
            g.fill((int) p[0], (int) p[1], (int) p[0] + s + 1, (int) p[1] + s + 1, mul((int) p[5], p[4]));
        }
        if (parts.size() > 300) parts.subList(0, parts.size() - 300).clear();
    }

    private static int heartIndex(float hp) { return Math.max(0, (int) Math.floor(hp / 2f)); }

    private static void outline(Gfx g, int x, int y, int c) {
        g.fill(x, y - 1, x + 9, y, c);
        g.fill(x, y + 9, x + 9, y + 10, c);
        g.fill(x - 1, y, x, y + 9, c);
        g.fill(x + 9, y, x + 10, y + 9, c);
    }

    private static int mul(int argb, float a) {
        int al = Math.round((argb >>> 24) * Math.max(0f, Math.min(1f, a)));
        return al << 24 | (argb & 0x00FFFFFF);
    }
}
