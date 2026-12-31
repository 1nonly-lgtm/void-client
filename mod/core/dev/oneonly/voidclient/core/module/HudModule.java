package dev.oneonly.voidclient.core.module;

import dev.oneonly.voidclient.core.Game;
import dev.oneonly.voidclient.core.Gfx;
import dev.oneonly.voidclient.core.Theme;

/** Element HUD, który można przeciągać w edytorze HUD. */
public abstract class HudModule extends Module {
    public int x;
    public int y;
    public final int defaultX;
    public final int defaultY;

    protected HudModule(String id, String name, String description, boolean defaultEnabled, int x, int y) {
        super(id, name, description, Category.HUD, defaultEnabled);
        this.x = this.defaultX = x;
        this.y = this.defaultY = y;
    }

    public abstract int width(Gfx g);

    public abstract int height(Gfx g);

    public abstract void render(Gfx g, Game game);

    public boolean draggable() { return true; }

    /** x == AUTO: pozycja domyślna zależy od rozmiaru ekranu (np. przy celowniku albo przy prawej krawędzi). */
    public static final int AUTO = -10000;
    private int autoX = AUTO, autoY = AUTO;

    /** Domyślne miejsce zależne od ekranu – null, gdy moduł ma stałe domyślne x/y. */
    protected int[] autoPos(Gfx g, int screenW, int screenH) { return null; }

    /** Czy element stoi tam, gdzie domyślnie (nikt go nie przesunął). */
    public boolean atAuto() { return x == autoX && y == autoY; }

    /*
     * Kotwica pozycji: przy której krawędzi (albo przy środku) stoi element i jak daleko od niej.
     * Dzięki temu po zmianie skali GUI (1/2/3/4) albo rozmiaru okna element zostaje „w tym samym miejscu”
     * zamiast uciekać na środek: pozycja w pikselach jest liczona od nowa z kotwicy, a dociśnięcie do
     * krawędzi małego ekranu nie niszczy już zapamiętanego miejsca.
     * ax/ay: 0 = lewo/góra, 1 = środek, 2 = prawo/dół, -1 = brak (element na domyślnym miejscu).
     */
    public int ax = -1, ay = -1, ox, oy;

    private static int fromAnchor(int a, int o, int screen, int size) {
        if (a == 0) return o;
        if (a == 2) return screen - size - o;
        return screen / 2 + o - size / 2;
    }

    /** Zapamiętuje kotwicę z obecnego x/y – wołane po przeciągnięciu elementu. */
    public void placed(Gfx g, int screenW, int screenH) {
        int w = width(g), h = height(g);
        int cx = x + w / 2, cy = y + h / 2;
        if (cx < screenW / 3) { ax = 0; ox = x; }
        else if (cx > screenW * 2 / 3) { ax = 2; ox = screenW - x - w; }
        else { ax = 1; ox = cx - screenW / 2; }
        if (cy < screenH / 3) { ay = 0; oy = y; }
        else if (cy > screenH * 2 / 3) { ay = 2; oy = screenH - y - h; }
        else { ay = 1; oy = cy - screenH / 2; }
    }

    /** Powrót na miejsce domyślne. */
    public void reset() {
        x = defaultX;
        y = defaultY;
        ax = ay = -1;
        autoX = autoY = AUTO;
    }

    public void clamp(Gfx g, int screenW, int screenH) {
        int w = width(g), h = height(g);
        if (ax >= 0 && ay >= 0) {
            x = fromAnchor(ax, ox, screenW, w);
            y = fromAnchor(ay, oy, screenH, h);
        } else {
            int[] d = autoPos(g, screenW, screenH);
            if (d != null && (x == AUTO || atAuto())) {
                x = autoX = d[0];
                y = autoY = d[1];
            } else if (d == null || x != AUTO) {
                placed(g, screenW, screenH); // stary config albo stałe miejsce domyślne – od teraz z kotwicą
            }
        }
        x = Math.max(0, Math.min(x, screenW - w));
        y = Math.max(0, Math.min(y, screenH - h));
    }

    protected void box(Gfx g, int w, int h) {
        if (Theme.hudBackground) g.fill(x, y, x + w, y + h, 0x90000000);
    }

    /** Pojedyncza linijka: etykieta w kolorze akcentu + wartość na biało. */
    public abstract static class Line extends HudModule {
        private String cached = "";

        protected Line(String id, String name, String description, boolean defaultEnabled, int x, int y) {
            super(id, name, description, defaultEnabled, x, y);
        }

        protected abstract String label();

        protected abstract String value(Game game);

        /** Kolor wartości (np. TPS: zielony/żółty/czerwony). */
        protected int valueColor() { return 0xFFFFFFFF; }

        @Override
        public int width(Gfx g) { return g.width(label()) + g.width(cached) + 8; }

        @Override
        public int height(Gfx g) { return 14; }

        @Override
        public void render(Gfx g, Game game) {
            cached = value(game);
            box(g, width(g), 14);
            String l = label();
            g.text(l, x + 4, y + 3, Theme.accent(), Theme.textShadow);
            g.text(cached, x + 4 + g.width(l), y + 3, valueColor(), Theme.textShadow);
        }
    }
}
