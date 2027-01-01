package dev.oneonly.voidclient.core.fx;

import dev.oneonly.voidclient.core.Game;
import dev.oneonly.voidclient.core.module.Modules;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

/**
 * Błyszczące rudy: na rudach odsłoniętych do powietrza (widocznych w jaskini, na ścianie) co jakiś czas
 * pojawia się błysk w kolorze rudy. Sprawdzamy tylko rudy stykające się z powietrzem, a cząsteczki
 * zasłaniają bloki jak wszystkie inne – rud za ścianą nie widać (to nie X-ray).
 */
public final class OreGlint {
    private OreGlint() {}

    private static final int R = 10;
    private static final Map<String, Integer> COLORS = new HashMap<>();
    static {
        put(0xCFCFD6, "coal_ore");
        put(0xF2C9A8, "iron_ore");
        put(0xF0955E, "copper_ore");
        put(0xFFD84A, "gold_ore", "nether_gold_ore");
        put(0xFF3B3B, "redstone_ore");
        put(0x4F7BFF, "lapis_ore");
        put(0x5CF2E8, "diamond_ore");
        put(0x3CF07A, "emerald_ore");
        put(0xFFF6EC, "nether_quartz_ore");
        put(0xD39A72, "ancient_debris");
        put(0xC08CFF, "amethyst_cluster", "budding_amethyst");
    }

    private static void put(int c, String... ids) {
        for (String id : ids) { COLORS.put(id, c); COLORS.put("deepslate_" + id, c); }
    }

    private static final List<int[]> found = new ArrayList<>(); // x, y, z, kolor, maska odsłoniętych ścian
    private static final List<int[]> next = new ArrayList<>();
    private static int layer = -R, ox, oy, oz;
    private static final Random RND = new Random();

    public static void tick(Game g) {
        if (!Modules.ORES.isEnabled() || !g.hasPlayer()) { found.clear(); next.clear(); return; }
        // skan: jedna warstwa (21×21 bloków) na tick, cały sześcian co ~1 s
        if (layer == -R) { ox = (int) Math.floor(g.px()); oy = (int) Math.floor(g.py()); oz = (int) Math.floor(g.pz()); }
        int y = oy + layer;
        for (int x = ox - R; x <= ox + R; x++) {
            for (int z = oz - R; z <= oz + R; z++) {
                Integer c = COLORS.get(g.blockId(x, y, z));
                if (c == null) continue;
                int mask = 0;
                if (g.blockAir(x + 1, y, z)) mask |= 1;
                if (g.blockAir(x - 1, y, z)) mask |= 2;
                if (g.blockAir(x, y + 1, z)) mask |= 4;
                if (g.blockAir(x, y - 1, z)) mask |= 8;
                if (g.blockAir(x, y, z + 1)) mask |= 16;
                if (g.blockAir(x, y, z - 1)) mask |= 32;
                if (mask != 0) next.add(new int[]{x, y, z, c, mask});
            }
        }
        if (++layer > R) {
            layer = -R;
            found.clear();
            found.addAll(next);
            next.clear();
        }
        // błyski: każda widoczna ruda błyska średnio co ~1,5 s
        for (int[] o : found) {
            if (RND.nextInt(30) != 0) continue;
            int[] faces = new int[6];
            int n = 0;
            for (int i = 0; i < 6; i++) if ((o[4] & (1 << i)) != 0) faces[n++] = i;
            int f = faces[RND.nextInt(n)];
            double px = o[0] + 0.15 + RND.nextDouble() * 0.7, py = o[1] + 0.15 + RND.nextDouble() * 0.7, pz = o[2] + 0.15 + RND.nextDouble() * 0.7;
            switch (f) {
                case 0: px = o[0] + 1.04; break;
                case 1: px = o[0] - 0.04; break;
                case 2: py = o[1] + 1.04; break;
                case 3: py = o[1] - 0.04; break;
                case 4: pz = o[2] + 1.04; break;
                default: pz = o[2] - 0.04;
            }
            g.dust(o[3], 0.55f + RND.nextFloat() * 0.35f, px, py, pz);
            if (RND.nextInt(4) == 0) g.particle("electric_spark", px, py, pz, 0, 0, 0);
        }
    }
}
