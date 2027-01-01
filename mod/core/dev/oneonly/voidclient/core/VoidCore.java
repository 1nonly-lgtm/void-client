package dev.oneonly.voidclient.core;

import dev.oneonly.voidclient.core.module.HudModule;
import dev.oneonly.voidclient.core.module.Module;
import dev.oneonly.voidclient.core.module.Modules;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/** Wspólne serce klienta – wywoływane przez warstwę danej wersji gry. */
public final class VoidCore {
    public static final Logger LOG = LoggerFactory.getLogger("VoidClient");
    private static Game game;
    private static int statusTicks;

    private VoidCore() {}

    public static void init(Game g) {
        game = g;
        Config.load(g.configDir());
        Sky.init(g);
        LOG.info("Void Client załadowany – by: 1nonly $");
    }

    public static Game game() { return game; }

    private static volatile boolean screenRequest;

    /** Adapter wersji gry pyta co tick, czy otworzyć ekran Void Client (np. okno waypointu). */
    public static boolean takeScreenRequest() {
        boolean r = screenRequest;
        screenRequest = false;
        return r;
    }

    /** Koniec ticka gry (20/s). Klawisze Void Client czytamy sami – ustawia się je w naszym menu. */
    public static void tick() {
        CpsTracker.poll(game.leftMouse(), game.rightMouse());
        boolean typing = game.screenOpen();
        Modules.ZOOM.update(game, !typing && Keybinds.isDown(Keybinds.zoom));
        try { Modules.ZOOM.frame(game); } catch (Throwable ignored) {} // też z F1 (wtedy HUD się nie rysuje)
        Freelook.update(game, !typing && Keybinds.isDown(Keybinds.freelook));
        boolean addWp = Keybinds.pressed("waypoint", Keybinds.waypoint);
        boolean wheel = Keybinds.pressed("emote", Keybinds.emote);
        if (Keybinds.pressed("clip", Keybinds.clip) && !typing) Clips.request(game);
        try { Clips.tick(game); } catch (Throwable ignored) {}
        try { Modules.ARMOR.checkWarn(game); } catch (Throwable ignored) {}
        Waypoints.tick(game);
        status();
        try { Screenshots.tick(game); } catch (Throwable ignored) {}
        try { VoidNet.tick(game); } catch (Throwable ignored) {}
        try { dev.oneonly.voidclient.core.cosmetic.EmoteSounds.tick(game); } catch (Throwable ignored) {}
        try { dev.oneonly.voidclient.core.cosmetic.KillFx.tick(game); } catch (Throwable ignored) {}
        try { Modules.TOOL.checkWarn(game); } catch (Throwable ignored) {}
        try { dev.oneonly.voidclient.core.fx.OreGlint.tick(game); } catch (Throwable ignored) {}
        try { FriendChat.tick(game, dev.oneonly.voidclient.core.gui.GuiController.chatVisible()); } catch (Throwable ignored) {}
        if (!game.hasPlayer()) {
            Tps.reset();
            return;
        }
        // własne klawisze modułów – klawiatura albo przyciski myszy (środkowy, boczne)
        for (Module m : Modules.all()) {
            if (m.key == Keybinds.NONE) continue;
            boolean p = Keybinds.pressed("mod:" + m.id, m.key);
            if (p && !typing && m.available()) {
                m.toggle();
                Config.save();
                toast(m.name + (m.isEnabled() ? ": włączony" : ": wyłączony"));
            }
        }
        if (addWp && !typing && Modules.WAYPOINTS.isEnabled()) {
            // B otwiera okno nowego waypointu (nazwa, kordy, kolor, styl) zamiast zapisywać od razu
            dev.oneonly.voidclient.core.gui.GuiController.requestWaypointDialog(null);
            screenRequest = true;
        }
        if (Keybinds.cursor != Keybinds.NONE && !typing && Keybinds.isDown(Keybinds.cursor) && Modules.SPOTIFY.isEnabled()) {
            dev.oneonly.voidclient.core.gui.GuiController.requestCursor();
            screenRequest = true;
        }
        if (wheel && !typing) {
            dev.oneonly.voidclient.core.gui.GuiController.requestWheel();
            screenRequest = true;
        }
        // emotka bez ruchu kończy się, gdy idziesz albo skaczesz
        try {
            if (game.key(Game.Key.FORWARD) || game.key(Game.Key.BACK) || game.key(Game.Key.LEFT) || game.key(Game.Key.RIGHT) || game.key(Game.Key.JUMP))
                dev.oneonly.voidclient.core.cosmetic.Emotes.moved(game.selfUuid());
        } catch (Throwable ignored) {
        }
        for (Module m : Modules.all()) {
            if (m.isEnabled()) m.onTick(game);
        }
    }

    /**
     * Co 5 s wypisuje do logu linię dla launchera (status na Discordzie: serwer i FPS).
     * Launcher czyta wyjście gry i szuka „[VoidStatus]”.
     */
    private static void status() {
        if (++statusTicks < 100) return;
        statusTicks = 0;
        String srv;
        try { srv = game.server(); } catch (Throwable t) { srv = ""; }
        if (srv == null) srv = "";
        String line = "srv=" + srv.replace(' ', '_') + " fps=" + game.fps();
        LOG.info("[VoidStatus] {}", line);
    }

    /** Rysowanie HUD (co klatkę). */
    private static String toastText;
    private static long toastAt;

    /** Krótki napis na środku u góry ekranu (np. po przełączeniu modułu klawiszem). */
    public static void toast(String text) {
        toastText = text;
        toastAt = System.currentTimeMillis();
    }

    private static void drawToast(Gfx g, int screenW, int screenH) {
        String t = toastText;
        if (t == null) return;
        long age = System.currentTimeMillis() - toastAt;
        if (age > 1500) { toastText = null; return; }
        int alpha = (int) (255 * Math.min(1f, (1500 - age) / 300f));
        if (alpha < 12) return;
        int w = g.width(t) + 14, x = (screenW - w) / 2, y = screenH / 5;
        g.fill(x, y, x + w, y + 15, (alpha * 0xA0 / 255) << 24);
        g.text(t, x + 7, y + 4, (alpha << 24) | 0xFFFFFF, Theme.textShadow);
    }

    public static void renderHud(Gfx g, int screenW, int screenH) {
        CpsTracker.poll(game.leftMouse(), game.rightMouse());
        try { Modules.ZOOM.frame(game); } catch (Throwable ignored) {}
        if (game.hudHidden()) return;
        Waypoints.render(g, game, screenW, screenH);
        if (game.hasPlayer()) {
            if (Modules.TNT.isEnabled()) try { WorldInfo.tnt(g, game, screenW, screenH); } catch (Throwable ignored) {}
            if (Modules.MINING.isEnabled() && !game.screenOpen()) try { WorldInfo.mining(g, game, screenW, screenH); } catch (Throwable ignored) {}
            if (Modules.SATURATION.isEnabled() && !game.screenOpen()) try { WorldInfo.saturation(g, game, screenW, screenH); } catch (Throwable ignored) {}
            if (Modules.HEARTS.isEnabled()) try { Hearts.render(g, game, screenW, screenH); } catch (Throwable ignored) {}
        }
        for (HudModule h : Modules.hud()) {
            if (!h.isEnabled()) continue;
            if (h.draggable()) {
                h.clamp(g, screenW, screenH);
                h.render(g, game);
            }
        }
        if (Modules.WATERMARK.isEnabled() && !game.screenOpen()) Modules.Watermark.draw(g, screenH);
        try { drawToast(g, screenW, screenH); } catch (Throwable ignored) {}
        if (customCrosshair()) Look.drawCrosshair(g, screenW, screenH);
        Modules.ZOOM.hud(g, screenW, screenH);
    }

    /** Klik myszką na otwartym ekranie (czat, ekwipunek) – przyciski Spotify w HUD. True = klik zużyty. */
    public static boolean hudClick(double mx, double my, int button) {
        if (button != 0 || game == null || !game.hasPlayer() || game.hudHidden()) return false;
        try { return Modules.SPOTIFY.click(mx, my); } catch (Throwable t) { return false; }
    }

    /** Scroll myszy w grze (bez otwartego ekranu). Zwraca wartość, którą ma dostać gra – 0, gdy zużył ją zoom. */
    public static double scroll(double vertical) {
        try {
            if (game != null && !game.screenOpen() && Modules.ZOOM.scroll(vertical)) return 0;
        } catch (Throwable ignored) {}
        return vertical;
    }

    /** Czy zamiast celownika z gry rysujemy własny (mixin wtedy wyłącza ten z gry). */
    public static boolean customCrosshair() {
        try {
            return game != null && Modules.CROSSHAIR.isEnabled() && game.hasPlayer() && game.perspective() == 0;
        } catch (Throwable t) {
            return false;
        }
    }

    /** Klawisz AutoText wciśnięty (slot 0–5). */
    public static void autoText(int slot) {
        AutoText.trigger(game, slot);
    }

    public static void shutdown() {
        Modules.ZOOM.update(game, false);
        Modules.ZOOM.reset(game);
        Freelook.update(game, false);
        Config.save();
    }
}
