package dev.oneonly.voidclient.core.cosmetic;

import dev.oneonly.voidclient.core.Cosmetics;
import dev.oneonly.voidclient.core.Game;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import java.util.UUID;

/**
 * Efekty zabójstwa (kosmetyk „kill”). Gdy gracz Void pokona innego gracza, w miejscu pokonanego
 * pojawia się efekt z cząsteczek Minecrafta. Każdy klient Void sam rozpoznaje zabójstwo i sam rysuje
 * efekt, więc widzą go tylko gracze Void.
 *
 * Kto zabił: własne zabójstwo – ostatni gracz, którego uderzyłeś (gra to pamięta). Cudze – najbliższy
 * gracz, który zamachnął się przy pokonanym chwilę przed śmiercią.
 */
public final class KillFx {
    private KillFx() {}

    public static final String[] IDS = {"czarna_dziura", "zapadnia", "wniebowstapienie", "porazenie", "gwiezdny", "pustka", "duch", "piorun", "totem", "serca", "oko", "platki", "plomien", "fajerwerk", "lod", "runy"};
    /** Efekty z animacją ciała i ich długość w tickach. */
    private static final java.util.Map<String, Integer> ANIM = java.util.Map.of("czarna_dziura", 84, "zapadnia", 70, "wniebowstapienie", 80, "porazenie", 52);

    public static boolean valid(String id) {
        if (id == null) return false;
        for (String s : IDS) if (s.equals(id)) return true;
        return false;
    }

    private static final class Active {
        final String id; final double x, y, z; final float yaw; int age; int corpse = -1; UUID victim; float spin;
        Active(String id, double x, double y, double z, float yaw) { this.id = id; this.x = x; this.y = y; this.z = z; this.yaw = yaw; }
        int life() { return ANIM.getOrDefault(id, 40); }
    }

    private static final List<Active> ACTIVE = new ArrayList<>();
    private static final Map<UUID, Boolean> DEAD = new HashMap<>();
    private static final Map<UUID, Integer> SWING = new HashMap<>();
    private static final Random R = new Random();
    private static int tick;

    /** Podgląd w grze (menu kosmetyków): efekt przed Tobą. */
    public static void preview(Game g, String id) {
        if (!valid(id) || !g.hasPlayer()) return;
        double yawR = Math.toRadians(g.yaw());
        Active a = new Active(id, g.px() - Math.sin(yawR) * 3, g.py(), g.pz() + Math.cos(yawR) * 3, g.yaw());
        a.victim = g.selfUuid(); // podgląd: kopia Twojej postaci
        ACTIVE.add(a);
    }

    public static void tick(Game g) {
        tick++;
        if (!g.hasPlayer()) { ACTIVE.clear(); DEAD.clear(); SWING.clear(); return; }
        boolean on = dev.oneonly.voidclient.core.module.Modules.KILLFX.isEnabled();
        List<Game.PlayerState> ps = g.players();
        UUID self = g.selfUuid();
        Set<UUID> seen = new HashSet<>();
        for (Game.PlayerState p : ps) {
            seen.add(p.id());
            if (p.swinging()) SWING.put(p.id(), tick);
            Boolean was = DEAD.put(p.id(), p.dead());
            if (on && p.dead() && Boolean.FALSE.equals(was) && !p.id().equals(self)) onDeath(g, p, ps, self);
        }
        DEAD.keySet().retainAll(seen);
        SWING.keySet().retainAll(seen);
        for (Iterator<Active> it = ACTIVE.iterator(); it.hasNext(); ) {
            Active a = it.next();
            try { if (ANIM.containsKey(a.id)) anim(g, a); else play(g, a); } catch (Throwable ignored) {}
            if (++a.age > a.life()) { if (a.corpse >= 0) try { g.corpseRemove(a.corpse); } catch (Throwable ignored) {} it.remove(); }
        }
        while (ACTIVE.size() > 12) { Active old = ACTIVE.remove(0); if (old.corpse >= 0) try { g.corpseRemove(old.corpse); } catch (Throwable ignored) {} }
    }

    private static void onDeath(Game g, Game.PlayerState victim, List<Game.PlayerState> ps, UUID self) {
        UUID killer = null;
        if (victim.id().equals(g.lastHitPlayer())) killer = self;
        else {
            double best = 5.5 * 5.5;
            for (Game.PlayerState p : ps) {
                if (p.dead() || p.id().equals(victim.id())) continue;
                Integer sw = SWING.get(p.id());
                if (sw == null || tick - sw > 15) continue;
                double dx = p.x() - victim.x(), dy = p.y() - victim.y(), dz = p.z() - victim.z(), d = dx * dx + dy * dy + dz * dz;
                if (d < best) { best = d; killer = p.id(); }
            }
        }
        if (killer == null) return;
        String fx = Cosmetics.kill(killer);
        if (fx == null) return;
        Active a = new Active(fx, victim.x(), victim.y(), victim.z(), g.yaw());
        a.victim = victim.id();
        ACTIVE.add(a);
    }

    private static double rn() { return R.nextDouble() * 2 - 1; }

    /** Jedna klatka (tick) efektu. Czas życia: 40 ticków = 2 s. */
    private static void play(Game g, Active a) {
        int t = a.age;
        double x = a.x, y = a.y, z = a.z;
        switch (a.id) {
            case "gwiezdny" -> { // wybuch gwiazd
                if (t == 0) for (int i = 0; i < 46; i++) { double[] v = dir(); g.particle("end_rod", x, y + 1, z, v[0] * .28, v[1] * .28, v[2] * .28); }
                if (t == 0) for (int i = 0; i < 20; i++) { double[] v = dir(); g.particle("firework", x, y + 1, z, v[0] * .2, v[1] * .2, v[2] * .2); }
                if (t == 6) for (int i = 0; i < 16; i++) g.particle("end_rod", x + rn() * 1.5, y + 1 + rn(), z + rn() * 1.5, 0, .02, 0);
            }
            case "pustka" -> { // zapaść w pustkę
                if (t < 14) for (int i = 0; i < 10; i++) { double[] v = dir(); double r = 2.6 - t * .12; g.particle("reverse_portal", x + v[0] * r, y + 1 + v[1] * r, z + v[2] * r, -v[0] * .12, -v[1] * .12, -v[2] * .12); }
                if (t == 14) { for (int i = 0; i < 40; i++) { double[] v = dir(); g.particle("portal", x, y + 1, z, v[0] * 1.2, v[1] * 1.2, v[2] * 1.2); } for (int i = 0; i < 12; i++) g.particle("squid_ink", x + rn() * .3, y + 1 + rn() * .3, z + rn() * .3, rn() * .08, rn() * .08, rn() * .08); }
            }
            case "duch" -> { // dusza wojownika odlatuje spiralą
                if (t < 26) for (int k = 0; k < 2; k++) { double an = t * .5 + k * Math.PI; g.particle("soul", x + Math.cos(an) * .7, y + t * .1, z + Math.sin(an) * .7, 0, .04, 0); }
                if (t == 0) for (int i = 0; i < 6; i++) g.particle("sculk_soul", x + rn() * .4, y + .5, z + rn() * .4, 0, .08, 0);
            }
            case "piorun" -> { // trzy pioruny z nieba
                if (t < 9 && t % 3 == 0) { double px = x + rn() * .4, pz = z + rn() * .4; for (double h = 7; h > 0; h -= .25) { px += rn() * .25; pz += rn() * .25; g.particle("electric_spark", px, y + h, pz, 0, 0, 0); } }
                if (t == 8) for (int i = 0; i < 24; i++) { double[] v = dir(); g.particle("crit", x, y + .2, z, v[0] * .6, Math.abs(v[1]) * .5, v[2] * .6); }
            }
            case "totem" -> { if (t < 10) for (int i = 0; i < 8; i++) g.particle("totem", x, y + .4, z, rn() * .35, .4 + R.nextDouble() * .4, rn() * .35); }
            case "serca" -> { // rozbite serce: pierścień serc
                if (t == 0) for (int i = 0; i < 14; i++) { double an = i / 14.0 * Math.PI * 2; g.particle("heart", x + Math.cos(an) * .4, y + 1.2, z + Math.sin(an) * .4, Math.cos(an) * .2, .05, Math.sin(an) * .2); }
                if (t == 2) for (int i = 0; i < 20; i++) g.particle("crit", x + rn() * .5, y + 1.2, z + rn() * .5, rn() * .2, .1, rn() * .2);
            }
            case "oko" -> { // smocze oko otwiera się nad pokonanym (zwrócone do Ciebie)
                if (t == 0) {
                    double yr = Math.toRadians(a.yaw), cx = Math.cos(yr), cz = Math.sin(yr), oy = y + 2.4;
                    for (int i = 0; i <= 40; i++) { // zarys migdała
                        double u = i / 40.0 * 2 - 1, h = .6 * (1 - u * u);
                        for (int s = -1; s <= 1; s += 2) g.particle("end_rod", x + cx * u * 1.3, oy + s * h, z + cz * u * 1.3, 0, 0, 0);
                    }
                    for (int i = 0; i < 46; i++) { double an = R.nextDouble() * Math.PI * 2, rr = .22 + R.nextDouble() * .3; g.particle("witch", x + cx * Math.cos(an) * rr, oy + Math.sin(an) * rr, z + cz * Math.cos(an) * rr, 0, 0, 0); }
                    for (double v = -.5; v <= .5; v += .07) g.particle("squid_ink", x, oy + v, z, 0, 0, 0);
                }
            }
            case "platki" -> { if (t < 6) for (int i = 0; i < 14; i++) g.particle("cherry", x + rn() * .6, y + 1.5 + rn() * .5, z + rn() * .6, rn() * .25, .15 + R.nextDouble() * .2, rn() * .25); }
            case "plomien" -> { // podwójna spirala płomieni dusz
                if (t < 24) for (int k = 0; k < 2; k++) { double an = t * .55 + k * Math.PI; g.particle("soul_fire", x + Math.cos(an) * .8, y + t * .13, z + Math.sin(an) * .8, 0, .01, 0); }
            }
            case "fajerwerk" -> {
                if (t < 10) g.particle("firework", x + rn() * .05, y + t * .32, z + rn() * .05, 0, -.05, 0);
                if (t == 10) { for (int i = 0; i < 60; i++) { double[] v = dir(); g.particle(i % 2 == 0 ? "end_rod" : "firework", x, y + 3.2, z, v[0] * .35, v[1] * .35, v[2] * .35); } }
            }
            case "lod" -> { // lodowy wybuch
                if (t == 0) for (int i = 0; i < 50; i++) { double[] v = dir(); g.particle("snowflake", x, y + 1, z, v[0] * .35, v[1] * .35, v[2] * .35); }
                if (t == 3) for (int i = 0; i < 18; i++) { double an = i / 18.0 * Math.PI * 2; g.particle("end_rod", x + Math.cos(an) * 1.6, y + .1, z + Math.sin(an) * 1.6, 0, .01, 0); }
            }
            case "runy" -> { // runy zbiegają się do pokonanego
                if (t < 16) for (int i = 0; i < 6; i++) { double an = R.nextDouble() * Math.PI * 2; g.particle("enchant", x, y + 1.6, z, Math.cos(an) * 2.2, R.nextDouble() * 1.2 - .2, Math.sin(an) * 2.2); }
                if (t == 0) for (int i = 0; i < 24; i++) { double an = i / 24.0 * Math.PI * 2; g.particle("end_rod", x + Math.cos(an) * 1.2, y + .1, z + Math.sin(an) * 1.2, 0, .015, 0); }
            }
            default -> {}
        }
    }

    private static double ease(double u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }

    /** Efekty z animacją ciała: kopia ciała leży, a potem się porusza (wspólne z podglądem w launcherze). */
    private static void anim(Game g, Active a) {
        int t = a.age;
        double x = a.x, y = a.y, z = a.z;
        if (t == 0 && a.victim != null) a.corpse = g.corpseSpawn(a.victim, x, y, z, a.yaw);
        switch (a.id) {
            case "czarna_dziura" -> {
                double hy = y + 4.2;
                if (t >= 14 && t < 74) { // dziura rośnie i wiruje
                    double grow = ease((t - 14) / 20.0), r = .3 + grow * 1.3;
                    for (int i = 0; i < 10; i++) { double an = t * .35 + i / 10.0 * Math.PI * 2; g.particle("reverse_portal", x + Math.cos(an) * r, hy + Math.sin(an * 2) * .06, z + Math.sin(an) * r, -Math.cos(an) * .02, 0, -Math.sin(an) * .02); }
                    for (int i = 0; i < 6; i++) { double an = -t * .5 + i / 6.0 * Math.PI * 2; g.particle("end_rod", x + Math.cos(an) * r * 1.35, hy, z + Math.sin(an) * r * 1.35, 0, 0, 0); }
                    for (int i = 0; i < 3; i++) g.particle("squid_ink", x + rn() * r * .45, hy + rn() * .2, z + rn() * r * .45, 0, 0, 0);
                }
                double lift = ease((t - 30) / 40.0);
                a.spin += (float) (4 + lift * 30);
                double cy = y + lift * 3.7;
                if (t >= 30 && t < 70) { for (int i = 0; i < 3; i++) g.particle("portal", x + rn() * .5, cy + .3, z + rn() * .5, rn() * .1, .25, rn() * .1); }
                if (a.corpse >= 0) g.corpseMove(a.corpse, x + Math.sin(t * .3) * .05 * lift, cy, z, a.yaw + a.spin);
                if (t == 70) { if (a.corpse >= 0) { g.corpseRemove(a.corpse); a.corpse = -1; } for (int i = 0; i < 50; i++) { double[] v = dir(); g.particle(i % 3 == 0 ? "end_rod" : "reverse_portal", x, hy, z, v[0] * .3, v[1] * .3, v[2] * .3); } }
            }
            case "zapadnia" -> {
                if (t >= 8 && t < 62) { double r = .4 + ease((t - 8) / 14.0) * 1.1; for (int i = 0; i < 12; i++) { double an = t * .3 + i / 12.0 * Math.PI * 2; g.particle(i % 2 == 0 ? "witch" : "portal", x + Math.cos(an) * r, y + .05, z + Math.sin(an) * r, 0, .02, 0); } g.particle("squid_ink", x + rn() * .6, y + .05, z + rn() * .6, 0, 0, 0); }
                double sink = ease((t - 24) / 34.0);
                a.spin += (float) (sink * 12);
                if (a.corpse >= 0) g.corpseMove(a.corpse, x, y - sink * 2.2, z, a.yaw + a.spin);
                if (t == 60) { if (a.corpse >= 0) { g.corpseRemove(a.corpse); a.corpse = -1; } for (int i = 0; i < 30; i++) g.particle("reverse_portal", x + rn() * .8, y + .1, z + rn() * .8, 0, .25 + R.nextDouble() * .2, 0); }
            }
            case "wniebowstapienie" -> {
                if (t >= 16 && t < 72) { for (int i = 0; i < 4; i++) { double an = R.nextDouble() * Math.PI * 2, r = R.nextDouble() * .7; g.particle("end_rod", x + Math.cos(an) * r, y + R.nextDouble() * 7, z + Math.sin(an) * r, 0, .02, 0); } }
                double up = ease((t - 24) / 48.0);
                a.spin += (float) (1.5 + up * 3);
                if (a.corpse >= 0) g.corpseMove(a.corpse, x, y + up * 5, z, a.yaw + a.spin);
                if (t % 4 == 0 && t > 24 && t < 72) g.particle("firework", x + rn() * .4, y + up * 5 + .4, z + rn() * .4, 0, -.05, 0);
                if (t == 72) { if (a.corpse >= 0) { g.corpseRemove(a.corpse); a.corpse = -1; } for (int i = 0; i < 46; i++) { double[] v = dir(); g.particle("end_rod", x, y + 5.3, z, v[0] * .25, v[1] * .25, v[2] * .25); } }
            }
            case "porazenie" -> {
                if (t == 0) g.lightning(x, y, z);
                if (t >= 6 && t < 44) {
                    for (int i = 0; i < 3; i++) g.particle("electric_spark", x + rn() * .9, y + .2 + R.nextDouble() * .4, z + rn() * .9, 0, 0, 0);
                    if (t % 3 == 0) g.particle("squid_ink", x + rn() * .5, y + .3, z + rn() * .5, 0, .05, 0);
                }
                float jit = t >= 6 && t < 44 && t % 2 == 0 ? (float) (rn() * 9) : 0;
                if (a.corpse >= 0) g.corpseMove(a.corpse, x, y + (t >= 6 && t < 44 && t % 4 == 0 ? .05 : 0), z, a.yaw + jit);
                if (t == 44) { if (a.corpse >= 0) { g.corpseRemove(a.corpse); a.corpse = -1; } for (int i = 0; i < 24; i++) g.particle("crit", x + rn() * .5, y + .3, z + rn() * .5, rn() * .2, .2, rn() * .2); }
            }
            default -> {}
        }
    }

    private static double[] dir() {
        double u = R.nextDouble() * 2 - 1, an = R.nextDouble() * Math.PI * 2, s = Math.sqrt(1 - u * u);
        return new double[]{s * Math.cos(an), u, s * Math.sin(an)};
    }
}
