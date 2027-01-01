package dev.oneonly.voidclient.core;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import dev.oneonly.voidclient.core.module.HudModule;
import dev.oneonly.voidclient.core.module.Module;
import dev.oneonly.voidclient.core.module.Modules;

import java.io.Reader;
import java.io.Writer;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Zapis i odczyt ustawień do config/voidclient.json. */
public final class Config {
    private static final Gson GSON = new GsonBuilder().setPrettyPrinting().create();
    private static Path file;

    private static final class Data {
        int accent = 0;
        boolean hudBackground = true;
        boolean textShadow = true;
        boolean slimSkin = false;
        String[] autoText;
        Integer freelookKey;
        Integer zoomKey;
        Integer waypointKey;
        Integer emoteKey, cursorKey, clipKey;
        String sky;
        Integer crossShape, crossColor, crossSize, outlineColor;
        Boolean crossDot, crossOutline, crossMirror;
        String crossPixels;
        Float vmX, vmY, vmZ, vmScale;
        Integer vmRotX, vmRotY, vmRotZ, aspect;
        Boolean tntRadius, miningTime, miningBar, miningAbove;
        Integer spotifyStyle, armorStyle;
        Boolean armorWarn;
        Boolean emoteSounds;
        Integer toolLevel;
        Boolean toolSound;
        Integer emoteVolume;
        List<Waypoints.Point> waypoints = new ArrayList<>();
        Map<String, Entry> modules = new HashMap<>();
    }

    private static final class Entry {
        boolean enabled;
        Integer x;
        Integer y;
        /** Kotwica pozycji (patrz HudModule) – dzięki niej elementy nie uciekają przy zmianie skali GUI. */
        Integer ax, ay, ox, oy;
        /** Własny klawisz modułu (Keybinds: klawisz albo 1000 + przycisk myszy). */
        Integer key;
    }

    private Config() {}

    public static void load(Path configDir) {
        file = configDir.resolve("voidclient.json");
        if (!Files.exists(file)) return;
        try (Reader r = Files.newBufferedReader(file, StandardCharsets.UTF_8)) {
            Data d = GSON.fromJson(r, Data.class);
            if (d == null) return;
            Theme.accentIndex = d.accent;
            Theme.hudBackground = d.hudBackground;
            Theme.textShadow = d.textShadow;
            SkinUploader.slim = d.slimSkin;
            if (d.autoText != null) {
                for (int i = 0; i < AutoText.SLOTS && i < d.autoText.length; i++) {
                    AutoText.TEXTS[i] = d.autoText[i] == null ? "" : d.autoText[i];
                }
            }
            if (d.freelookKey != null) Keybinds.freelook = d.freelookKey;
            if (d.zoomKey != null) Keybinds.zoom = d.zoomKey;
            if (d.waypointKey != null) Keybinds.waypoint = d.waypointKey;
            if (d.emoteKey != null) Keybinds.emote = d.emoteKey;
            if (d.cursorKey != null) Keybinds.cursor = d.cursorKey;
            if (d.clipKey != null) Keybinds.clip = d.clipKey;
            if (d.sky != null && (d.sky.isEmpty() || Sky.find(d.sky) != null)) Sky.selected = d.sky;
            if (d.crossShape != null) Look.shape = Math.floorMod(d.crossShape, Look.SHAPES.length);
            if (d.crossColor != null) Look.color = Math.floorMod(d.crossColor, Look.COLOR_NAMES.length);
            if (d.crossSize != null) Look.size = Math.max(2, Math.min(10, d.crossSize));
            if (d.outlineColor != null) Look.outlineColor = Math.floorMod(d.outlineColor, Look.OUTLINE_NAMES.length);
            if (d.crossDot != null) Look.dot = d.crossDot;
            if (d.crossMirror != null) Look.mirror = d.crossMirror;
            Look.loadPixels(d.crossPixels);
            if (d.crossOutline != null) Look.outline = d.crossOutline;
            if (d.vmX != null) View.x = d.vmX;
            if (d.vmY != null) View.y = d.vmY;
            if (d.vmZ != null) View.z = d.vmZ;
            if (d.vmScale != null) View.scale = Math.max(0.5f, Math.min(1.5f, d.vmScale));
            if (d.vmRotX != null) View.rotX = d.vmRotX;
            if (d.vmRotY != null) View.rotY = d.vmRotY;
            if (d.vmRotZ != null) View.rotZ = d.vmRotZ;
            if (d.aspect != null) View.aspect = Math.floorMod(d.aspect, View.ASPECTS.length);
            if (d.tntRadius != null) Modules.TNT.radius = d.tntRadius;
            if (d.spotifyStyle != null) Modules.SPOTIFY.style = Math.floorMod(d.spotifyStyle, 3);
            if (d.armorStyle != null) Modules.ARMOR.style = Math.floorMod(d.armorStyle, 3);
            if (d.armorWarn != null) Modules.ARMOR.warn = d.armorWarn;
            if (d.toolLevel != null) Modules.TOOL.level = Math.floorMod(d.toolLevel, Modules.ToolDurability.LEVELS.length);
            if (d.toolSound != null) Modules.TOOL.sound = d.toolSound;
            if (d.emoteSounds != null) dev.oneonly.voidclient.core.cosmetic.EmoteSounds.enabled = d.emoteSounds;
            if (d.emoteVolume != null) dev.oneonly.voidclient.core.cosmetic.EmoteSounds.volume = Math.max(0, Math.min(100, d.emoteVolume));
            if (d.miningTime != null) Modules.MINING.time = d.miningTime;
            if (d.miningBar != null) Modules.MINING.bar = d.miningBar;
            if (d.miningAbove != null) Modules.MINING.aboveBlock = d.miningAbove;
            if (d.waypoints != null) {
                Waypoints.ALL.clear();
                for (Waypoints.Point p : d.waypoints) if (p != null && p.world != null) Waypoints.ALL.add(p);
            }
            if (d.modules == null) return;
            for (Module m : Modules.all()) {
                Entry e = d.modules.get(m.id);
                if (e == null) continue;
                m.setEnabled(e.enabled);
                if (e.key != null) m.key = e.key;
                if (m instanceof HudModule) {
                    HudModule h = (HudModule) m;
                    if (e.x != null) h.x = e.x;
                    if (e.y != null) h.y = e.y;
                    if (e.ax != null && e.ay != null && e.ox != null && e.oy != null && e.x != null && e.x != HudModule.AUTO) {
                        h.ax = e.ax; h.ay = e.ay; h.ox = e.ox; h.oy = e.oy;
                    }
                }
            }
        } catch (Exception ex) {
            VoidCore.LOG.warn("Nie udało się wczytać configu Void Client", ex);
        }
    }

    public static void save() {
        if (file == null) return;
        Data d = new Data();
        d.accent = Theme.accentIndex;
        d.hudBackground = Theme.hudBackground;
        d.textShadow = Theme.textShadow;
        d.slimSkin = SkinUploader.slim;
        d.autoText = AutoText.TEXTS.clone();
        d.freelookKey = Keybinds.freelook;
        d.zoomKey = Keybinds.zoom;
        d.waypointKey = Keybinds.waypoint;
        d.emoteKey = Keybinds.emote;
        d.cursorKey = Keybinds.cursor;
        d.clipKey = Keybinds.clip;
        d.sky = Sky.selected;
        d.crossShape = Look.shape;
        d.crossColor = Look.color;
        d.crossSize = Look.size;
        d.crossDot = Look.dot;
        d.crossMirror = Look.mirror;
        d.crossPixels = Look.pixelsString();
        d.crossOutline = Look.outline;
        d.outlineColor = Look.outlineColor;
        d.vmX = View.x; d.vmY = View.y; d.vmZ = View.z; d.vmScale = View.scale;
        d.vmRotX = View.rotX; d.vmRotY = View.rotY; d.vmRotZ = View.rotZ;
        d.aspect = View.aspect;
        d.tntRadius = Modules.TNT.radius;
        d.spotifyStyle = Modules.SPOTIFY.style;
        d.armorStyle = Modules.ARMOR.style;
        d.armorWarn = Modules.ARMOR.warn;
        d.toolLevel = Modules.TOOL.level;
        d.toolSound = Modules.TOOL.sound;
        d.emoteSounds = dev.oneonly.voidclient.core.cosmetic.EmoteSounds.enabled;
        d.emoteVolume = dev.oneonly.voidclient.core.cosmetic.EmoteSounds.volume;
        d.miningTime = Modules.MINING.time;
        d.miningBar = Modules.MINING.bar;
        d.miningAbove = Modules.MINING.aboveBlock;
        d.waypoints = new ArrayList<>(Waypoints.ALL);
        for (Module m : Modules.all()) {
            Entry e = new Entry();
            e.enabled = m.savedEnabled();
            if (m.key != Keybinds.NONE) e.key = m.key;
            if (m instanceof HudModule) {
                HudModule hm = (HudModule) m;
                e.x = hm.atAuto() ? HudModule.AUTO : hm.x;
                e.y = ((HudModule) m).y;
                if (!hm.atAuto() && hm.ax >= 0 && hm.ay >= 0) { e.ax = hm.ax; e.ay = hm.ay; e.ox = hm.ox; e.oy = hm.oy; }
            }
            d.modules.put(m.id, e);
        }
        try {
            Files.createDirectories(file.getParent());
            Path tmp = file.resolveSibling("voidclient.json.tmp");
            try (Writer w = Files.newBufferedWriter(tmp, StandardCharsets.UTF_8)) {
                GSON.toJson(d, w);
            }
            Files.move(tmp, file, StandardCopyOption.REPLACE_EXISTING);
        } catch (Exception ex) {
            VoidCore.LOG.warn("Nie udało się zapisać configu Void Client", ex);
        }
    }
}
