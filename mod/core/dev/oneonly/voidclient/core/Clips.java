package dev.oneonly.voidclient.core;

import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;

/**
 * Klipy „ostatnie 30 sekund”: nagrywa launcher (Opcje → Klipy), gra tylko prosi o zapis linią w logu
 * „[VoidClip] save” i patrzy, czy w folderze clips pojawił się plik (albo last-error.txt z powodem).
 */
public final class Clips {
    private static long requestedAt;
    private static int ticks;

    private Clips() {}

    public static Path folder(Game g) { return g.gameDir().resolve("clips"); }

    public static void request(Game g) {
        if (requestedAt > 0 && System.currentTimeMillis() - requestedAt < 3000) return;
        requestedAt = System.currentTimeMillis();
        VoidCore.LOG.info("[VoidClip] save");
        VoidCore.toast("● Zapisuję ostatnie 30 sekund…");
    }

    public static void tick(Game g) {
        if (requestedAt == 0 || ++ticks < 5) return;
        ticks = 0;
        long now = System.currentTimeMillis();
        Path dir = folder(g);
        try {
            Path err = dir.resolve("last-error.txt");
            if (Files.exists(err) && err.toFile().lastModified() >= requestedAt - 1000) {
                String msg = new String(Files.readAllBytes(err), StandardCharsets.UTF_8).trim();
                g.chatInfo("§dVoid Client §7» §cKlip nie zapisany: §f" + msg);
                requestedAt = 0;
                return;
            }
            if (Files.isDirectory(dir)) {
                try (Stream<Path> s = Files.list(dir)) {
                    Path f = s.filter(p -> p.toString().endsWith(".webm") && p.toFile().lastModified() >= requestedAt - 1000)
                            .findFirst().orElse(null);
                    if (f != null) {
                        g.chatInfo("§dVoid Client §7» §fKlip zapisany: §7" + f.getFileName() + " §8(Ustawienia → Klipy)");
                        VoidCore.toast("✔ Klip zapisany");
                        requestedAt = 0;
                        return;
                    }
                }
            }
        } catch (Exception ignored) {
        }
        if (now - requestedAt > 25_000) {
            g.chatInfo("§dVoid Client §7» §cKlip nie zapisany – uruchom grę z launchera Void Client i włącz w nim Opcje → Klipy");
            requestedAt = 0;
        }
    }

    public static void openFolder(Game g) {
        try {
            File dir = folder(g).toFile();
            dir.mkdirs();
            boolean win = System.getProperty("os.name", "").toLowerCase().contains("win");
            new ProcessBuilder(win ? "explorer" : "xdg-open", dir.getAbsolutePath()).start();
        } catch (Exception e) {
            VoidCore.LOG.warn("Nie udało się otworzyć folderu klipów", e);
        }
    }
}
