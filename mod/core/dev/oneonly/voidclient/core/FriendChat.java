package dev.oneonly.voidclient.core;

import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Czat ze znajomymi z Void Client w grze (te same wiadomości co w launcherze – backend/chat.sql).
 * Nowe wiadomości: co 5 s w tle, pokazujemy je na czacie gry i jako napis na ekranie.
 * Pisze się w menu (prawy Shift → Znajomi). Sieć zawsze w osobnym wątku – gra się nie zacina.
 */
public final class FriendChat {
    private FriendChat() {}

    public static final class Friend {
        public final String uuid, name;
        public final boolean online, playing;
        Friend(String uuid, String name, boolean online, boolean playing) { this.uuid = uuid; this.name = name; this.online = online; this.playing = playing; }
    }

    public static final class Msg {
        public final long id;
        public final boolean mine;
        public final String body, time;
        Msg(long id, boolean mine, String body, String time) { this.id = id; this.mine = mine; this.body = body; this.time = time; }
    }

    public static final int MAX = 300;

    private static final ExecutorService NET = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(r, "VoidChat");
        t.setDaemon(true);
        return t;
    });

    public static volatile List<Friend> friends = Collections.emptyList();
    /** Nieprzeczytane: uuid nadawcy → liczba. */
    public static volatile java.util.Map<String, Integer> unread = Collections.emptyMap();
    public static volatile List<Msg> conversation = Collections.emptyList();
    public static volatile String with;       // uuid otwartej rozmowy
    public static volatile String status = ""; // błąd albo „wysyłanie…”
    public static volatile boolean loaded;     // lista znajomych już przyszła

    private static long seen;          // najwyższe id wiadomości, o której już powiedzieliśmy
    private static boolean seenInit;
    private static long nextInbox, nextFriends, nextConv;
    private static volatile boolean busy;

    private static String token(Game g) {
        try { return g.accessToken(); } catch (Throwable t) { return null; }
    }

    private static JsonObject body(String token) {
        JsonObject o = new JsonObject();
        o.addProperty("p_token", token);
        return o;
    }

    /** Co tick (z VoidCore). Sam decyduje, kiedy zapytać serwer. */
    public static void tick(Game g, boolean menuOpen) {
        if (busy) return;
        long now = System.currentTimeMillis();
        String tok = token(g);
        if (tok == null || tok.length() < 20) return;
        if (now >= nextInbox) {
            nextInbox = now + (menuOpen ? 3_000 : 5_000);
            submit(() -> inbox(g, tok));
        } else if (menuOpen && now >= nextFriends) {
            nextFriends = now + 30_000;
            submit(() -> loadFriends(tok));
        } else if (menuOpen && with != null && now >= nextConv) {
            nextConv = now + 3_000;
            String w = with;
            submit(() -> loadConversation(tok, w));
        }
    }

    private static void submit(Runnable r) {
        busy = true;
        NET.execute(() -> {
            try { r.run(); } catch (Throwable ignored) { /* spróbujemy później */ }
            finally { busy = false; }
        });
    }

    /** Menu otworzyło zakładkę Znajomi – od razu świeża lista. */
    public static void refreshSoon() { nextFriends = 0; nextConv = 0; nextInbox = 0; }

    public static void open(String uuid) {
        if (uuid == null || !uuid.equals(with)) conversation = Collections.emptyList();
        with = uuid;
        status = "";
        nextConv = 0;
        java.util.Map<String, Integer> u = new java.util.HashMap<>(unread);
        u.remove(uuid);
        unread = u;
    }

    public static String nameOf(String uuid) {
        for (Friend f : friends) if (f.uuid.equals(uuid)) return f.name;
        return "?";
    }

    public static int unreadTotal() {
        int n = 0;
        for (int v : unread.values()) n += v;
        return n;
    }

    private static void inbox(Game g, String tok) {
        HttpResponse<String> r = VoidNet.raw("void_msg_inbox", body(tok).toString());
        if (r == null || r.statusCode() != 200) return;
        JsonArray arr = JsonParser.parseString(r.body()).getAsJsonArray();
        java.util.Map<String, Integer> u = new java.util.HashMap<>();
        long max = seen;
        List<String[]> fresh = new ArrayList<>();
        for (JsonElement e : arr) {
            JsonObject o = e.getAsJsonObject();
            long id = o.get("id").getAsLong();
            String from = o.get("sender").getAsString();
            if (from.equals(with) && dev.oneonly.voidclient.core.gui.GuiController.chatVisible()) continue; // właśnie czytasz
            u.merge(from, 1, Integer::sum);
            if (id > seen) fresh.add(new String[]{o.get("name").getAsString(), o.get("body").getAsString()});
            max = Math.max(max, id);
        }
        unread = u;
        if (seenInit) {
            for (String[] m : fresh) {
                String txt = m[1].length() > 120 ? m[1].substring(0, 120) + "…" : m[1];
                try { g.chatInfo("§d✉ " + m[0] + " §7» §f" + txt.replace('§', '&') + " §8(prawy Shift → Znajomi)"); } catch (Throwable ignored) {}
                VoidCore.toast("✉ " + m[0] + ": " + (txt.length() > 40 ? txt.substring(0, 40) + "…" : txt));
            }
        }
        seen = max;
        seenInit = true;
    }

    private static void loadFriends(String tok) {
        HttpResponse<String> r = VoidNet.raw("void_friends", body(tok).toString());
        if (r == null) { status = "Brak połączenia z serwerem Void"; return; }
        if (r.statusCode() != 200) { status = "Czat działa tylko na koncie Microsoft (premium)"; loaded = true; return; }
        List<Friend> l = new ArrayList<>();
        for (JsonElement e : JsonParser.parseString(r.body()).getAsJsonArray()) {
            JsonObject o = e.getAsJsonObject();
            if (!"friend".equals(o.get("status").getAsString())) continue;
            l.add(new Friend(o.get("uuid").getAsString(), o.get("name").getAsString(),
                    o.get("online").getAsBoolean(), o.get("playing").getAsBoolean()));
        }
        friends = l;
        loaded = true;
        if (status.startsWith("Brak połączenia") || status.startsWith("Czat działa")) status = "";
    }

    private static void loadConversation(String tok, String uuid) {
        JsonObject b = body(tok);
        b.addProperty("p_with", uuid);
        b.addProperty("p_after", 0);
        HttpResponse<String> r = VoidNet.raw("void_msg_list", b.toString());
        if (r == null || r.statusCode() != 200 || !uuid.equals(with)) return;
        List<Msg> l = new ArrayList<>();
        for (JsonElement e : JsonParser.parseString(r.body()).getAsJsonArray()) {
            JsonObject o = e.getAsJsonObject();
            String at = o.get("created_at").getAsString();
            String time = "";
            try {
                time = java.time.OffsetDateTime.parse(at).atZoneSameInstant(java.time.ZoneId.systemDefault())
                        .format(java.time.format.DateTimeFormatter.ofPattern("HH:mm"));
            } catch (Exception ignored) {
            }
            l.add(new Msg(o.get("id").getAsLong(), o.get("mine").getAsBoolean(), o.get("body").getAsString(), time));
        }
        conversation = l;
    }

    /** Wysyła wiadomość do otwartej rozmowy (w tle). */
    public static void send(String text) {
        String w = with;
        String t = text == null ? "" : text.trim();
        if (w == null || t.isEmpty()) return;
        if (t.length() > MAX) t = t.substring(0, MAX);
        String tok = token(VoidCore.game());
        if (tok == null) return;
        String msg = t;
        status = "Wysyłanie…";
        NET.execute(() -> {
            JsonObject b = body(tok);
            b.addProperty("p_to", w);
            b.addProperty("p_body", msg);
            HttpResponse<String> r = VoidNet.raw("void_msg_send", b.toString());
            if (r == null) { status = "Brak połączenia – nie wysłano"; return; }
            if (r.statusCode() != 200) {
                String err = "Nie wysłano";
                try { err = JsonParser.parseString(r.body()).getAsJsonObject().get("message").getAsString(); } catch (Exception ignored) {}
                status = err;
                return;
            }
            status = "";
            loadConversation(tok, w);
        });
    }
}
