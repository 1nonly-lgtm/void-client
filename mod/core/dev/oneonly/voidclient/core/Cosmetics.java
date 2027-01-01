package dev.oneonly.voidclient.core;

import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

/**
 * Kosmetyki Void Client w grze. Swoje bierzemy z config/void-cosmetics.json (zapisuje je launcher przy starcie),
 * innych graczy – z serwera Void (VoidNet, void_cosmetics_get). Na razie w grze: animowane peleryny.
 */
public final class Cosmetics {
    private static final Pattern ID = Pattern.compile("[a-z][a-z0-9_]{1,23}"); // np. m_anielskie, zachod2
    private static final Map<UUID, String> CAPES = new ConcurrentHashMap<>();
    /** Kategorie 3D w kolejności tablic worn(): skrzydła, czapka, zwierzak, efekt. */
    public static final String[] CATS3D = {"wings", "hat", "pet", "fx", "back", "aura"};
    private static final Map<UUID, String[]> WORN = new ConcurrentHashMap<>();
    private static volatile String ownCape;
    /** Animowane nametagi (styl z Nametag.STYLES). */
    private static final Map<UUID, String> NAMETAGS = new ConcurrentHashMap<>();
    private static volatile String ownNametag;
    /** Własny krótki status nad głową (np. „AFK”). */
    private static final Map<UUID, String> STATUS = new ConcurrentHashMap<>();
    private static volatile String ownStatus;
    /** Efekt zabójstwa (KillFx.IDS). */
    private static final Map<UUID, String> KILLS = new ConcurrentHashMap<>();
    private static volatile String ownKill;
    private static volatile String[] ownWorn = new String[CATS3D.length];
    /** Twoje pola koła emotek (24 = 3 strony po 8). */
    public static volatile String[] slots = defaultSlots();
    private static volatile boolean ownLoaded;
    public static final int FRAMES = 12;

    private Cosmetics() {}

    public static void loadOwn(Game g) {
        ownLoaded = true;
        try {
            Path f = g.gameDir().resolve("config").resolve("void-cosmetics.json");
            if (!Files.exists(f)) return;
            JsonObject o = JsonParser.parseString(new String(Files.readAllBytes(f), StandardCharsets.UTF_8)).getAsJsonObject();
            JsonObject c = o.has("cosmetics") && o.get("cosmetics").isJsonObject() ? o.getAsJsonObject("cosmetics") : null;
            ownCape = c == null ? null : valid(c.get("cape"));
            ownNametag = c == null ? null : style(c.get("nametag"));
            ownStatus = c == null ? null : cleanStatus(c.get("status"));
            ownKill = c == null ? null : killId(c.get("kill"));
            String[] w = new String[CATS3D.length];
            for (int i = 0; i < CATS3D.length; i++) w[i] = c == null ? null : valid(c.get(CATS3D[i]));
            ownWorn = w;
            if (o.has("emoteSlots") && o.get("emoteSlots").isJsonArray() && o.getAsJsonArray("emoteSlots").size() == 24) {
                String[] sl = new String[24];
                for (int i = 0; i < 24; i++) sl[i] = valid(o.getAsJsonArray("emoteSlots").get(i));
                slots = sl;
            }
        } catch (Throwable t) {
            ownCape = null;
        }
    }

    private static String valid(JsonElement e) {
        if (e == null || e.isJsonNull()) return null;
        String s = e.getAsString();
        return ID.matcher(s).matches() ? s : null;
    }

    private static String style(JsonElement e) {
        String s = valid(e);
        return s != null && java.util.Arrays.asList(Nametag.STYLES).contains(s) ? s : null;
    }

    private static String killId(JsonElement e) {
        String s = valid(e);
        return dev.oneonly.voidclient.core.cosmetic.KillFx.valid(s) ? s : null;
    }

    /** Efekt zabójstwa gracza albo null. */
    public static String kill(UUID id) {
        if (id == null) return null;
        try {
            if (id.equals(VoidCore.game().selfUuid())) {
                if (!ownLoaded) loadOwn(VoidCore.game());
                return ownKill;
            }
        } catch (Throwable ignored) {
        }
        return KILLS.get(id);
    }

    public static String ownKill() { return ownKill; }

    /** Styl nicku gracza (kosmetyk) albo null. */
    public static String nametag(UUID id) {
        if (id == null) return null;
        try {
            if (id.equals(VoidCore.game().selfUuid())) {
                if (!ownLoaded) loadOwn(VoidCore.game());
                return ownNametag;
            }
        } catch (Throwable ignored) {
        }
        return NAMETAGS.get(id);
    }

    public static String ownNametag() { return ownNametag; }

    private static final String[] BAD = {"kurw", "chuj", "huj", "pierdol", "jeb", "pizd", "cipa", "cwel", "pedal", "pedał", "nigg", "fagg", "hitler", "nazi", "dziwk", "szmat"};

    /** Status: maks. 24 znaki, bez kodów kolorów i wulgaryzmów (wtedy go nie pokazujemy). */
    static String cleanStatus(JsonElement e) {
        if (e == null || e.isJsonNull() || !e.isJsonPrimitive()) return null;
        String s = e.getAsString().replaceAll("§.", "").replaceAll("[\\p{Cntrl}]", "").trim();
        if (s.isEmpty()) return null;
        if (s.length() > 24) s = s.substring(0, 24);
        String low = s.toLowerCase(java.util.Locale.ROOT).replace('0', 'o').replace('1', 'i').replace('3', 'e').replace('4', 'a').replace('@', 'a').replaceAll("[^\\p{L}]", "");
        for (String b : BAD) if (low.contains(b)) return null;
        return s;
    }

    /** Status gracza albo null. */
    public static String status(UUID id) {
        if (id == null) return null;
        try {
            if (id.equals(VoidCore.game().selfUuid())) {
                if (!ownLoaded) loadOwn(VoidCore.game());
                return ownStatus;
            }
        } catch (Throwable ignored) {
        }
        return STATUS.get(id);
    }

    /** Dane z serwera: {cape, wings, hat, pet, fx, nametag, emoteSlots}. */
    public static void setRemote(UUID id, JsonObject data) {
        String kl = data == null ? null : killId(data.get("kill"));
        if (kl == null) KILLS.remove(id); else KILLS.put(id, kl);
        String stt = data == null ? null : cleanStatus(data.get("status"));
        if (stt == null) STATUS.remove(id); else STATUS.put(id, stt);
        String nt = data == null ? null : style(data.get("nametag"));
        if (nt == null) NAMETAGS.remove(id); else NAMETAGS.put(id, nt);
        String cape = data == null ? null : valid(data.get("cape"));
        if (cape == null) CAPES.remove(id); else CAPES.put(id, cape);
        String[] w = new String[CATS3D.length];
        boolean any = false;
        for (int i = 0; i < CATS3D.length; i++) { w[i] = data == null ? null : valid(data.get(CATS3D[i])); any |= w[i] != null; }
        if (any) WORN.put(id, w); else WORN.remove(id);
    }

    /** Założone kosmetyki 3D gracza (CATS3D) albo null. */
    public static String[] worn(UUID id) {
        if (id == null) return null;
        try {
            if (id.equals(VoidCore.game().selfUuid())) {
                if (!ownLoaded) loadOwn(VoidCore.game());
                return ownWorn;
            }
        } catch (Throwable ignored) {
        }
        return WORN.get(id);
    }

    public static String ownCape() { return ownCape; }

    public static String ownWorn(int i) { return ownWorn[i]; }

    /** Zmiana w grze (menu → Wygląd → Kosmetyki): zapis do pliku i na konto. */
    public static void setOwn(String cat, String id) {
        if (!ownLoaded) loadOwn(VoidCore.game());
        if ("cape".equals(cat)) ownCape = id;
        else if ("nametag".equals(cat)) ownNametag = id;
        else if ("kill".equals(cat)) ownKill = id;
        else for (int i = 0; i < CATS3D.length; i++) if (CATS3D[i].equals(cat)) { String[] w = ownWorn.clone(); w[i] = id; ownWorn = w; }
        saveOwn();
    }

    /** Pole koła emotek (0–23) – zapis do pliku i na konto. */
    public static void setSlot(int i, String id) {
        if (!ownLoaded) loadOwn(VoidCore.game());
        String[] sl = slots.clone();
        sl[i] = id;
        slots = sl;
        saveOwn();
    }

    private static String[] defaultSlots() {
        String[] d = {"machanie", "taniec", "dab", "salto", "klaskanie", "facepalm", "gitara", "uklon",
                "robot", "krecio", "pajacyki", "medytacja", "salut", "pompki", "zombie", "hura",
                "boks", "karate", "moonwalk", "headbang", "serce", "samolot", "zwyciestwo", "hulajnoga"};
        return d;
    }

    static JsonObject ownJson() {
        JsonObject c = new JsonObject();
        c.addProperty("cape", ownCape);
        c.addProperty("nametag", ownNametag);
        c.addProperty("status", ownStatus);
        c.addProperty("kill", ownKill);
        for (int i = 0; i < CATS3D.length; i++) c.addProperty(CATS3D[i], ownWorn[i]);
        return c;
    }

    private static void saveOwn() {
        Game g = VoidCore.game();
        try {
            JsonObject o = new JsonObject();
            o.add("cosmetics", ownJson());
            com.google.gson.JsonArray sl = new com.google.gson.JsonArray();
            for (String s : slots) sl.add(s);
            o.add("emoteSlots", sl);
            o.addProperty("changedInGame", System.currentTimeMillis());
            Path dir = g.gameDir().resolve("config");
            Files.createDirectories(dir);
            Files.write(dir.resolve("void-cosmetics.json"), o.toString().getBytes(StandardCharsets.UTF_8));
            Files.write(dir.resolve("void-cosmetics-game.json"), o.toString().getBytes(StandardCharsets.UTF_8));
        } catch (Throwable ignored) {
        }
        VoidNet.saveCosmetics(g, ownJson(), slots);
    }

    public static String cape(UUID id) {
        if (id == null) return null;
        Game g = VoidCore.game();
        try {
            if (id.equals(g.selfUuid())) {
                if (!ownLoaded) loadOwn(g);
                return ownCape;
            }
        } catch (Throwable ignored) {
        }
        return CAPES.get(id);
    }

    /** Nazwa klatki animowanej peleryny (np. "zorza_7") albo null, gdy gracz nie ma peleryny Void. */
    /** Peleryna 3D (moduł „Falująca peleryna”): zwykłą chowamy, a falującą rysuje CosmeticDraw. */
    public static boolean cape3d(UUID id) {
        try { return dev.oneonly.voidclient.core.module.Modules.CAPE3D.isEnabled() && capeFrame(id) != null; } catch (Throwable t) { return false; }
    }

    public static String capeFrame(UUID id) {
        String c = cape(id);
        if (c == null || !ID.matcher(c).matches()) return null;
        return c + "_" + (int) ((System.currentTimeMillis() / 250) % FRAMES);
    }
}
