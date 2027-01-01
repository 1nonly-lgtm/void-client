package dev.oneonly.voidclient.core.fx;

import dev.oneonly.voidclient.core.module.Modules;

/** Wysuwanie ekwipunku i skrzynek: okno wjeżdża od dołu z lekkim odbiciem (ok. 0,25 s). */
public final class InvAnim {
    private InvAnim() {}

    private static long opened;
    private static final long LEN = 260;

    public static void opened() { opened = System.currentTimeMillis(); }

    /** Przesunięcie w pionie (w pikselach GUI) dla bieżącej klatki; 0, gdy animacja się skończyła. */
    public static int offset() {
        if (!Modules.INVANIM.isEnabled()) return 0;
        long t = System.currentTimeMillis() - opened;
        if (t >= LEN || t < 0) return 0;
        float p = t / (float) LEN;
        // easeOutBack – wjeżdża, minimalnie przeskakuje i wraca
        float c1 = 1.5f, c3 = c1 + 1;
        float e = 1 + c3 * (float) Math.pow(p - 1, 3) + c1 * (float) Math.pow(p - 1, 2);
        return Math.round((1 - e) * 28);
    }
}
