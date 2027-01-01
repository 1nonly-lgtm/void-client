package dev.oneonly.voidclient.core;

import java.nio.file.Path;

/**
 * Dostęp do gry. Każda wersja Minecrafta ma własną implementację,
 * dzięki czemu reszta klienta (menu, moduły, zapis) jest wspólna.
 */
public interface Game {
    enum Key { FORWARD, LEFT, BACK, RIGHT, JUMP, ATTACK, USE }

    /** Przedmiot w slocie: ikonę rysuje Gfx#item, reszta to liczby. */
    record Slot(Object stack, boolean empty, boolean damageable, int left, int max, int count) {
        public static final Slot EMPTY = new Slot(null, true, false, 0, 0, 0);
    }

    int fps();

    /** Ping w ms albo -1, gdy brak danych. */
    int ping();

    boolean hasPlayer();

    int x();

    int y();

    int z();

    /** N, S, E, W */
    String facing();

    boolean key(Key key);

    boolean leftMouse();

    boolean rightMouse();

    /** 0 hełm, 1 napierśnik, 2 spodnie, 3 buty, 4 ręka. */
    Slot slot(int index);

    /** Gracz idzie do przodu i może biec. */
    boolean canSprint();

    void sprint();

    int fov();

    void setFov(int value);

    boolean smoothCamera();

    void setSmoothCamera(boolean value);

    /** Obiekt opcji jasności (SimpleOption / OptionInstance). */
    Object gammaOption();

    double gamma();

    /** Ustawia jasność w normalnym zakresie 0–1. */
    void setGamma(double value);

    boolean screenOpen();

    boolean hudHidden();

    Path configDir();

    /** Token sesji gracza (do zmiany skina przez oficjalne API). */
    String accessToken();

    /** Wysyła wiadomość na czat albo komendę (gdy zaczyna się od /). */
    void sendChat(String text);

    /** Nazwa klawisza przypisanego do slotu AutoText (0–5). */
    String autoTextKey(int slot);

    /** Tekst ze schowka (Ctrl+V w polach tekstowych). */
    String clipboard();

    /** Ustawienia grafiki pod maksymalne FPS (cząsteczki, chmury, cienie, vsync…). */
    void applyFpsPreset();

    float playerYaw();

    float playerPitch();

    /** 0 pierwsza osoba, 1 zza pleców, 2 od przodu. */
    int perspective();

    void setPerspective(int index);

    /** "sp" w świecie jednoosobowym, adres serwera w multi, "" w menu. */
    String server();

    /** Pozycja oczu gracza {x, y, z}. */
    double[] eye();

    /** Identyfikator wymiaru (do przypisania waypointów do świata). */
    String dimension();
    /** Efekt mikstury: nazwa (przetłumaczona), poziom od 0, czas w tickach. */
    record Effect(String name, int amplifier, int ticks, boolean infinite) {}

    java.util.List<Effect> effects();

    /**
     * Liczy przedmioty w ekwipunku. match dostaje "id|nazwa" (np. "minecraft:arrow|Strzała"),
     * a blocks = true liczy wszystkie bloki. Zwraca pierwszy pasujący stos (ikona) i sumę sztuk.
     */
    Slot countItems(java.util.function.Predicate<String> match, boolean blocks);

    /** Nazwa biomu pod graczem (przetłumaczona) albo "". */
    String biome();

    /** Folder gry (.minecraft profilu). */
    Path gameDir();

    boolean modLoaded(String id);

    /** Włącza / wyłącza paczkę zasobów o danym id i przeładowuje zasoby. */
    void reloadPack(String packId, boolean enabled);

    /** Wiadomość widoczna tylko dla gracza (na czacie). */
    void chatInfo(String text);

    /** Zawartość przedmiotu-pojemnika (np. shulkera) – 27 slotów (puste = null) albo pusta lista. */
    java.util.List<Object> containerItems(Object stack);

    /** Czy działa zmiana koloru obramowania bloku. */
    boolean outlineSupported();

    /** UUID graczy z listy Tab (do ikonki Void przy nicku). */
    java.util.List<java.util.UUID> tabUuids();

    /** Punkty pancerza (0–20, jak w grze). */
    int armorPoints();

    /** Naładowanie ataku 0–1 (1 = pełne obrażenia). */
    float attackCooldown();

    /** Czy następny cios będzie krytyczny (gracz spada, nie jest w wodzie, na drabinie ani w pojeździe). */
    boolean critReady();

    /** Czy da się przesuwać scoreboard (wersje 1.20–1.21.11). */
    boolean scoreboardMovable();

    /** Przedmiot z ekwipunku gracza (indeksy jak w grze: 9–35 to plecak) albo null, gdy slot pusty. */
    Object invStack(int index);

    /** Zapalone TNT w pobliżu: {x, y, z, ticki do wybuchu}. */
    default java.util.List<double[]> tntFuses() { return java.util.Collections.emptyList(); }

    /** Kopany blok: {postęp 0–1, x, y, z} albo null, gdy nic nie kopiesz. */
    default float[] mining() { return null; }

    /** Nasycenie gracza (0–20) albo -1, gdy pasek głodu nie jest widoczny (kreatywny, brak gracza). */
    default float saturation() { return -1; }
    /** Dźwięk z gry (np. "minecraft:block.note_block.bell") w miejscu gracza o tym UUID – słyszy go tylko ten klient. */
    default void playSoundAt(java.util.UUID player, String soundId, float volume, float pitch) {}

    /** Gracz w świecie: pozycja, czy nie żyje, czy właśnie macha ręką. */
    record PlayerState(java.util.UUID id, double x, double y, double z, boolean dead, boolean swinging) {}

    /** Gracze w załadowanym świecie (łącznie z Tobą). */
    default java.util.List<PlayerState> players() { return java.util.Collections.emptyList(); }

    /** Gracz, którego ostatnio uderzyłeś (w ciągu ~3 s), albo null. */
    default java.util.UUID lastHitPlayer() { return null; }

    /** Dokładna pozycja i obrót gracza. */
    default double px() { return x(); }
    default double py() { return y(); }
    default double pz() { return z(); }
    default float yaw() { return 0; }

    /** Cząsteczka Minecrafta widoczna tylko u Ciebie: end_rod, firework, portal, reverse_portal, soul, soul_fire, heart, … */
    default void particle(String type, double x, double y, double z, double vx, double vy, double vz) {}

    /** Kopia ciała pokonanego gracza tylko u Ciebie (efekty zabójstwa z animacją): leży jak po śmierci. Zwraca uchwyt albo -1. */
    default int corpseSpawn(java.util.UUID victim, double x, double y, double z, float yaw) { return -1; }

    default void corpseMove(int handle, double x, double y, double z, float bodyYaw) {}

    default void corpseRemove(int handle) {}

    /** Stwór tylko u Ciebie, bez SI (\"vex\", \"phantom\") – do animacji. Zwraca uchwyt albo -1. Usuwa corpseRemove, rusza corpseMove. */
    default int mobSpawn(String type, double x, double y, double z, float yaw) { return -1; }

    /** Blok „w powietrzu” tylko u Ciebie (niewidoczny stojak z blokiem na głowie), środek bloku w (x,y,z), z napisem albo bez. */
    default int propSpawn(String item, double x, double y, double z, float yaw, String name) { return -1; }

    /** Nick gracza z TAB-listy albo null. */
    default String playerName(java.util.UUID id) { return null; }

    /** Kolorowa cząsteczka (pył) tylko u Ciebie. */
    default void dust(int rgb, float size, double x, double y, double z) {}

    /** Identyfikator bloku bez przestrzeni nazw (np. "diamond_ore"); "" gdy świat nie jest wczytany. */
    default String blockId(int x, int y, int z) { return ""; }

    /** Czy w tym miejscu jest powietrze (także jaskiniowe). */
    default boolean blockAir(int x, int y, int z) { return blockId(x, y, z).endsWith("air"); }

    /** Piorun tylko u Ciebie (bez ognia i obrażeń). */
    default void lightning(double x, double y, double z) {}

    /** Poziom głodu 0–20. */
    default int food() { return 20; }
    /** Zdrowie gracza (punkty, 20 = 10 serc) albo -1. */
    default float health() { return -1; }
    default float maxHealth() { return 20; }

    /** UUID gracza (do własnych kosmetyków). */
    default java.util.UUID selfUuid() { return null; }
}
