package dev.oneonly.voidclient.mojang;

import dev.oneonly.voidclient.core.Game;
import net.fabricmc.loader.api.FabricLoader;
import net.minecraft.client.CameraType;
import net.minecraft.client.KeyMapping;
import net.minecraft.client.Minecraft;
import net.minecraft.client.multiplayer.ClientPacketListener;
import net.minecraft.client.multiplayer.PlayerInfo;
import net.minecraft.client.player.LocalPlayer;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.item.ItemStack;

import java.nio.file.Path;

/** Dostęp do gry dla 26.1+ (oficjalne nazwy Mojang). */
public final class MojangGame implements Game {
    private static final EquipmentSlot[] SLOTS = {EquipmentSlot.HEAD, EquipmentSlot.CHEST, EquipmentSlot.LEGS, EquipmentSlot.FEET, EquipmentSlot.MAINHAND};

    private Minecraft mc() { return Minecraft.getInstance(); }

    @Override public int fps() { return mc().getFps(); }

    @Override
    public int ping() {
        Minecraft mc = mc();
        ClientPacketListener c = mc.getConnection();
        if (c == null || mc.player == null) return -1;
        PlayerInfo info = c.getPlayerInfo(mc.player.getUUID());
        return info == null ? -1 : info.getLatency();
    }

    @Override public boolean hasPlayer() { return mc().player != null; }

    @Override public int x() { return mc().player.blockPosition().getX(); }

    @Override public int y() { return mc().player.blockPosition().getY(); }

    @Override public int z() { return mc().player.blockPosition().getZ(); }

    @Override
    public String facing() {
        switch (mc().player.getDirection()) {
            case NORTH: return "N";
            case SOUTH: return "S";
            case EAST: return "E";
            case WEST: return "W";
            default: return "";
        }
    }

    private KeyMapping mapping(Key k) {
        var o = mc().options;
        switch (k) {
            case FORWARD: return o.keyUp;
            case LEFT: return o.keyLeft;
            case BACK: return o.keyDown;
            case RIGHT: return o.keyRight;
            case JUMP: return o.keyJump;
            case ATTACK: return o.keyAttack;
            default: return o.keyUse;
        }
    }

    @Override public boolean key(Key k) { return mapping(k).isDown(); }

    @Override public boolean leftMouse() { return mc().options.keyAttack.isDown(); }

    @Override public boolean rightMouse() { return mc().options.keyUse.isDown(); }

    @Override
    public Slot slot(int index) {
        LocalPlayer p = mc().player;
        if (p == null) return Slot.EMPTY;
        ItemStack s = p.getItemBySlot(SLOTS[index]);
        if (s.isEmpty()) return Slot.EMPTY;
        return new Slot(s, false, s.isDamageableItem(), s.getMaxDamage() - s.getDamageValue(), s.getMaxDamage(), s.getCount());
    }

    @Override
    public boolean canSprint() {
        LocalPlayer p = mc().player;
        return p != null && mc().options.keyUp.isDown() && !p.isShiftKeyDown() && !p.horizontalCollision && !p.isUsingItem();
    }

    @Override public void sprint() { if (mc().player != null) mc().player.setSprinting(true); }

    @Override public int fov() { return mc().options.fov().get(); }

    @Override public void setFov(int value) {
        var opt = mc().options.fov();
        if (value >= 30 && value <= 110) { opt.set(value); return; }
        try {
            forceOption(opt, opt.get(), value);
        } catch (Throwable t) {
            opt.set(Math.max(30, Math.min(110, value)));
        }
    }

    /** Pole z wartością opcji FOV – gra pozwala ustawić 30–110, a zoom potrzebuje mniej. */
    private static java.lang.reflect.Field fovField;

    private static void forceOption(Object opt, Object current, int value) throws Exception {
        if (fovField == null) {
            for (Class<?> c = opt.getClass(); c != null && fovField == null; c = c.getSuperclass()) {
                for (java.lang.reflect.Field f : c.getDeclaredFields()) {
                    if (java.lang.reflect.Modifier.isStatic(f.getModifiers()) || f.getType() != Object.class) continue;
                    f.setAccessible(true);
                    if (f.get(opt) == current) { fovField = f; break; }
                }
            }
        }
        if (fovField == null) throw new IllegalStateException("brak pola FOV");
        fovField.set(opt, Integer.valueOf(value));
    }

    @Override public boolean smoothCamera() { return mc().options.smoothCamera; }

    @Override public void setSmoothCamera(boolean value) { mc().options.smoothCamera = value; }

    @Override public Object gammaOption() { return mc().options.gamma(); }

    @Override public double gamma() { return mc().options.gamma().get(); }

    @Override public void setGamma(double value) { mc().options.gamma().set(value); }

    @Override public boolean screenOpen() { return mc().screen != null; }

    @Override public boolean hudHidden() { return mc().options.hideGui; }

    @Override public Path configDir() { return FabricLoader.getInstance().getConfigDir(); }

    @Override public String accessToken() { return mc().getUser().getAccessToken(); }

    @Override
    public void sendChat(String text) {
        LocalPlayer p = mc().player;
        if (p == null || p.connection == null) return;
        if (text.startsWith("/")) p.connection.sendCommand(text.substring(1));
        else p.connection.sendChat(text);
    }

    @Override
    public String autoTextKey(int slot) {
        KeyMapping k = VoidClientMod.autoKeys[slot];
        return k == null || k.isUnbound() ? "-" : k.getTranslatedKeyMessage().getString();
    }

    @Override public String clipboard() { return mc().keyboardHandler.getClipboard(); }

    @Override
    public void applyFpsPreset() {
        var o = mc().options;
        // Enumy bez importów – nazwy klas różnią się między wersjami, kolejność wartości nie.
        var particles = o.particles();
        var pModes = particles.get().getDeclaringClass().getEnumConstants();
        particles.set(pModes[pModes.length - 1]);          // MINIMAL
        var clouds = o.cloudStatus();
        var cModes = clouds.get().getDeclaringClass().getEnumConstants();
        clouds.set(cModes[0]);                             // OFF
        o.entityShadows().set(false);
        o.biomeBlendRadius().set(0);
        o.enableVsync().set(false);
        o.framerateLimit().set(260);                             // bez limitu
        o.entityDistanceScaling().set(0.75);
        o.save();
    }

    @Override public float playerYaw() { return mc().player.getYRot(); }

    @Override public float playerPitch() { return mc().player.getXRot(); }

    @Override public int perspective() { return mc().options.getCameraType().ordinal(); }

    @Override public void setPerspective(int index) { mc().options.setCameraType(CameraType.values()[index]); }

    @Override
    public String server() {
        Minecraft mc = mc();
        if (mc.level == null) return "";
        if (mc.hasSingleplayerServer()) return "sp";
        net.minecraft.client.multiplayer.ServerData info = mc.getCurrentServer();
        return info == null ? "mp" : info.ip;
    }
    @Override
    public double[] eye() {
        var p = mc().player;
        return p == null ? new double[3] : new double[]{p.getX(), p.getEyeY(), p.getZ()};
    }

    @Override
    public String dimension() {
        return mc().level == null ? "" : String.valueOf(mc().level.dimension());
    }

    // ───────────── nowe: HUD, niebo, czat, shulker ─────────────

    @Override
    public java.util.List<Effect> effects() {
        LocalPlayer p = mc().player;
        java.util.List<Effect> out = new java.util.ArrayList<>();
        if (p == null) return out;
        for (net.minecraft.world.effect.MobEffectInstance e : p.getActiveEffects()) {
            String name = net.minecraft.network.chat.Component.translatable(e.getDescriptionId()).getString();
            out.add(new Effect(name, e.getAmplifier(), e.getDuration(), e.isInfiniteDuration()));
        }
        out.sort(java.util.Comparator.comparingInt(Effect::ticks));
        return out;
    }

    @Override
    public Slot countItems(java.util.function.Predicate<String> match, boolean blocks) {
        LocalPlayer p = mc().player;
        if (p == null) return Slot.EMPTY;
        var inv = p.getInventory();
        ItemStack first = null;
        int total = 0;
        for (int i = 0; i < inv.getContainerSize(); i++) {
            ItemStack s = inv.getItem(i);
            if (s.isEmpty()) continue;
            boolean ok;
            if (blocks) ok = s.getItem() instanceof net.minecraft.world.item.BlockItem;
            else ok = match.test(net.minecraft.core.registries.BuiltInRegistries.ITEM.getKey(s.getItem()) + "|" + s.getHoverName().getString());
            if (!ok) continue;
            total += s.getCount();
            if (first == null) first = s;
        }
        return first == null ? Slot.EMPTY : new Slot(first, false, false, 0, 0, total);
    }

    @Override
    public String biome() {
        Minecraft m = mc();
        if (m.level == null || m.player == null) return "";
        // "ResourceKey[minecraft:worldgen/biome / minecraft:plains]" → biome.minecraft.plains
        String k = m.level.getBiome(m.player.blockPosition()).unwrapKey().map(String::valueOf).orElse("");
        int i = k.lastIndexOf(" / ");
        if (i < 0) return "";
        String id = k.substring(i + 3).replace("]", "").trim();
        return net.minecraft.network.chat.Component.translatable("biome." + id.replace(':', '.')).getString();
    }

    @Override public Path gameDir() { return FabricLoader.getInstance().getGameDir(); }

    @Override public boolean modLoaded(String id) { return FabricLoader.getInstance().isModLoaded(id); }

    @Override
    public void reloadPack(String packId, boolean enabled) {
        Minecraft m = mc();
        var repo = m.getResourcePackRepository();
        repo.reload();
        boolean changed = enabled ? repo.addPack(packId) : repo.removePack(packId);
        if (changed) m.options.updateResourcePacks(repo);
        else m.reloadResourcePacks();
    }

    @Override
    public void chatInfo(String text) {
        Minecraft m = mc();
        if (m.gui == null) return;
        // sygnatura addMessage zmienia się między wersjami – szukamy metody, której 1. parametr to Component
        Object chat = m.gui.getChat();
        net.minecraft.network.chat.Component c = net.minecraft.network.chat.Component.literal(text);
        for (java.lang.reflect.Method mt : chat.getClass().getMethods()) {
            Class<?>[] p = mt.getParameterTypes();
            if (!mt.getName().equals("addMessage") || p.length == 0 || p[0] != net.minecraft.network.chat.Component.class) continue;
            boolean prim = false;
            for (int i = 1; i < p.length; i++) prim |= p[i].isPrimitive();
            if (prim) continue;
            Object[] args = new Object[p.length];
            args[0] = c;
            try { mt.invoke(chat, args); } catch (ReflectiveOperationException ignored) {}
            return;
        }
    }

    @Override
    public java.util.List<Object> containerItems(Object stack) {
        java.util.List<Object> out = new java.util.ArrayList<>();
        var c = ((ItemStack) stack).get(net.minecraft.core.component.DataComponents.CONTAINER);
        if (c == null) return out;
        net.minecraft.core.NonNullList<ItemStack> list = net.minecraft.core.NonNullList.withSize(27, ItemStack.EMPTY);
        c.copyInto(list);
        for (ItemStack s : list) out.add(s.isEmpty() ? null : s);
        return out;
    }

    @Override public boolean outlineSupported() { return true; }

    @Override
    public java.util.List<java.util.UUID> tabUuids() {
        ClientPacketListener c = mc().getConnection();
        return c == null ? java.util.List.of() : new java.util.ArrayList<>(c.getOnlinePlayerIds());
    }

    @Override
    public int armorPoints() {
        LocalPlayer p = mc().player;
        return p == null ? 0 : p.getArmorValue();
    }

    @Override
    public float attackCooldown() {
        LocalPlayer p = mc().player;
        return p == null ? 0f : p.getAttackStrengthScale(0.5f);
    }

    @Override
    public boolean critReady() {
        LocalPlayer p = mc().player;
        return p != null && !p.onGround() && p.getDeltaMovement().y < 0 && !p.onClimbable()
                && !p.isInWater() && !p.isPassenger() && !p.isSprinting();
    }

    @Override public boolean scoreboardMovable() { return false; }

    @Override
    public Object invStack(int index) {
        LocalPlayer p = mc().player;
        if (p == null) return null;
        ItemStack s = p.getInventory().getItem(index);
        return s.isEmpty() ? null : s;
    }

    // kopanie: pola menedżera interakcji szukamy po typach (pierwszy float = postęp, boolean = czy kopie, BlockPos = blok)
    private static java.lang.reflect.Field fProgress, fBreaking, fPos;
    private static boolean miningLookup;

    private static void lookupMining(Class<?> c, Class<?> posType) {
        miningLookup = true;
        for (java.lang.reflect.Field f : c.getDeclaredFields()) {
            if (java.lang.reflect.Modifier.isStatic(f.getModifiers())) continue;
            if (f.getType() == float.class && fProgress == null) fProgress = f;
            else if (f.getType() == boolean.class && fBreaking == null) fBreaking = f;
            else if (f.getType() == posType && fPos == null) fPos = f;
        }
        for (java.lang.reflect.Field f : new java.lang.reflect.Field[]{fProgress, fBreaking, fPos}) if (f != null) f.setAccessible(true);
    }

    @Override
    public java.util.List<double[]> tntFuses() {
        java.util.List<double[]> out = new java.util.ArrayList<>();
        var w = mc().level;
        if (w == null) return out;
        for (net.minecraft.world.entity.Entity e : w.entitiesForRendering()) {
            if (e instanceof net.minecraft.world.entity.item.PrimedTnt t) out.add(new double[]{t.getX(), t.getY(), t.getZ(), t.getFuse()});
        }
        return out;
    }

    @Override
    public float[] mining() {
        var gm = mc().gameMode;
        if (gm == null) return null;
        try {
            if (!miningLookup) lookupMining(gm.getClass(), net.minecraft.core.BlockPos.class);
            if (fProgress == null || fBreaking == null || fPos == null || !fBreaking.getBoolean(gm)) return null;
            net.minecraft.core.BlockPos p = (net.minecraft.core.BlockPos) fPos.get(gm);
            return p == null ? null : new float[]{fProgress.getFloat(gm), p.getX(), p.getY(), p.getZ()};
        } catch (Throwable t) {
            return null;
        }
    }

    @Override
    public void playSoundAt(java.util.UUID player, String soundId, float volume, float pitch) {
        Minecraft mc = Minecraft.getInstance();
        if (mc.level == null || player == null) return;
        net.minecraft.world.entity.player.Player p = mc.level.getPlayerByUUID(player);
        net.minecraft.resources.Identifier id = net.minecraft.resources.Identifier.tryParse(soundId);
        if (p == null || id == null) return;
        mc.getSoundManager().play(new net.minecraft.client.resources.sounds.SimpleSoundInstance(net.minecraft.sounds.SoundEvent.createVariableRangeEvent(id),
                net.minecraft.sounds.SoundSource.PLAYERS, volume, pitch, net.minecraft.client.resources.sounds.SoundInstance.createUnseededRandom(),
                p.getX(), p.getY() + 1, p.getZ()));
    }

    @Override
    public float saturation() {
        var p = mc().player;
        var gm = mc().gameMode;
        if (p == null || gm == null || !gm.getPlayerMode().isSurvival()) return -1;
        return p.getFoodData().getSaturationLevel();
    }

    @Override
    public int food() {
        var p = mc().player;
        return p == null ? 20 : p.getFoodData().getFoodLevel();
    }

    @Override
    public float health() {
        var p = mc().player;
        return p == null ? -1 : p.getHealth();
    }

    @Override
    public float maxHealth() {
        var p = mc().player;
        return p == null ? 20 : p.getMaxHealth();
    }

    @Override
    public java.util.UUID selfUuid() { return mc().player == null ? null : mc().player.getUUID(); }

    @Override public double px() { return mc().player.getX(); }
    @Override public double py() { return mc().player.getY(); }
    @Override public double pz() { return mc().player.getZ(); }
    @Override public float yaw() { return mc().player == null ? 0 : mc().player.getYRot(); }

    @Override
    public java.util.List<PlayerState> players() {
        Minecraft mc = mc();
        if (mc.level == null) return java.util.Collections.emptyList();
        java.util.List<PlayerState> out = new java.util.ArrayList<>();
        for (net.minecraft.client.player.AbstractClientPlayer p : mc.level.players())
            out.add(new PlayerState(p.getUUID(), p.getX(), p.getY(), p.getZ(), p.isDeadOrDying(), p.swinging));
        return out;
    }

    @Override
    public java.util.UUID lastHitPlayer() {
        LocalPlayer pl = mc().player;
        if (pl == null) return null;
        net.minecraft.world.entity.LivingEntity t = pl.getLastHurtMob();
        if (!(t instanceof net.minecraft.world.entity.player.Player) || pl.tickCount - pl.getLastHurtMobTimestamp() > 60) return null;
        return t.getUUID();
    }

    /** Kopia ciała (efekty zabójstwa): skin od pokonanego, ale własne UUID, żeby nie zablokować jego odrodzenia. */
    static final class Corpse extends net.minecraft.client.player.RemotePlayer {
        private final PlayerInfo src;

        Corpse(net.minecraft.client.multiplayer.ClientLevel w, com.mojang.authlib.GameProfile p, PlayerInfo src) { super(w, p); this.src = src; }

        @Override protected PlayerInfo getPlayerInfo() { return src; }
    }

    private final java.util.Map<Integer, net.minecraft.world.entity.Entity> corpses = new java.util.HashMap<>();
    private int corpseNext = 1;

    @Override
    public int corpseSpawn(java.util.UUID victim, double x, double y, double z, float yaw) {
        Minecraft mc = mc();
        if (mc.level == null || mc.getConnection() == null) return -1;
        PlayerInfo e = mc.getConnection().getPlayerInfo(victim);
        if (e == null) return -1;
        net.minecraft.world.entity.player.Player who = mc.level.getPlayerByUUID(victim);
        String name = who == null ? "" : who.getName().getString();
        Corpse c = new Corpse(mc.level, new com.mojang.authlib.GameProfile(java.util.UUID.randomUUID(), name == null ? "" : name), e);
        int id = corpseNext++;
        c.setId(-2000000 - id);
        c.snapTo(x, y, z, yaw, 0);
        c.setYBodyRot(yaw);
        c.setYHeadRot(yaw);
        c.setHealth(0);
        mc.level.addEntity(c);
        corpses.put(id, c);
        return id;
    }

    @Override
    public void corpseMove(int handle, double x, double y, double z, float bodyYaw) {
        net.minecraft.world.entity.Entity c = corpses.get(handle);
        if (c == null) return;
        c.setPos(x, y, z);
        c.setYRot(bodyYaw);
        if (c instanceof net.minecraft.world.entity.LivingEntity l) { l.setYBodyRot(bodyYaw); l.setYHeadRot(bodyYaw); }
    }

    @Override
    public void corpseRemove(int handle) {
        net.minecraft.world.entity.Entity c = corpses.remove(handle);
        if (c != null) c.discard();
    }

    @Override
    public int mobSpawn(String type, double x, double y, double z, float yaw) {
        Minecraft mc = mc();
        if (mc.level == null) return -1;
        net.minecraft.world.entity.Mob m = switch (type) {
            case "vex" -> new net.minecraft.world.entity.monster.Vex(net.minecraft.world.entity.EntityType.VEX, mc.level);
            case "phantom" -> { net.minecraft.world.entity.monster.Phantom p = new net.minecraft.world.entity.monster.Phantom(net.minecraft.world.entity.EntityType.PHANTOM, mc.level); p.setPhantomSize(6); yield p; }
            default -> null;
        };
        if (m == null) return -1;
        m.setNoGravity(true);
        m.setNoAi(true);
        m.setSilent(true);
        int id = corpseNext++;
        m.setId(-2000000 - id);
        m.snapTo(x, y, z, yaw, 0);
        mc.level.addEntity(m);
        corpses.put(id, m);
        return id;
    }

    @Override
    public int propSpawn(String item, double x, double y, double z, float yaw, String name) {
        Minecraft mc = mc();
        if (mc.level == null) return -1;
        net.minecraft.world.item.Item it = switch (item) {
            case "amethyst_cluster" -> net.minecraft.world.item.Items.AMETHYST_CLUSTER;
            case "packed_ice" -> net.minecraft.world.item.Items.PACKED_ICE;
            case "ice" -> net.minecraft.world.item.Items.ICE;
            case "mossy_stone_brick_wall" -> net.minecraft.world.item.Items.MOSSY_STONE_BRICK_WALL;
            default -> null;
        };
        if (it == null) return -1;
        net.minecraft.world.entity.decoration.ArmorStand s = new net.minecraft.world.entity.decoration.ArmorStand(net.minecraft.world.entity.EntityType.ARMOR_STAND, mc.level);
        s.setInvisible(true);
        s.setNoGravity(true);
        s.setItemSlot(EquipmentSlot.HEAD, new ItemStack(it));
        if (name != null) { s.setCustomName(net.minecraft.network.chat.Component.literal(name)); s.setCustomNameVisible(true); }
        int id = corpseNext++;
        s.setId(-2000000 - id);
        s.snapTo(x, y - 1.62, z, yaw, 0);
        mc.level.addEntity(s);
        corpses.put(id, s);
        return id;
    }

    @Override
    public void dust(int rgb, float size, double x, double y, double z) {
        Minecraft mc = mc();
        if (mc.level != null) mc.level.addParticle(new net.minecraft.core.particles.DustParticleOptions(rgb & 0xFFFFFF, size), x, y, z, 0, 0, 0);
    }

    private final net.minecraft.core.BlockPos.MutableBlockPos blockPos = new net.minecraft.core.BlockPos.MutableBlockPos();

    @Override
    public String blockId(int x, int y, int z) {
        Minecraft mc = mc();
        if (mc.level == null) return "";
        var key = net.minecraft.core.registries.BuiltInRegistries.BLOCK.getKey(mc.level.getBlockState(blockPos.set(x, y, z)).getBlock());
        return key.getPath();
    }

    @Override
    public boolean blockAir(int x, int y, int z) {
        Minecraft mc = mc();
        return mc.level != null && mc.level.getBlockState(blockPos.set(x, y, z)).isAir();
    }

    @Override
    public String playerName(java.util.UUID id) {
        Minecraft mc = mc();
        net.minecraft.world.entity.player.Player p = mc.level == null || id == null ? null : mc.level.getPlayerByUUID(id);
        return p == null ? null : p.getName().getString();
    }

    @Override
    public void lightning(double x, double y, double z) {
        Minecraft mc = mc();
        if (mc.level == null) return;
        net.minecraft.world.entity.LightningBolt b = new net.minecraft.world.entity.LightningBolt(net.minecraft.world.entity.EntityType.LIGHTNING_BOLT, mc.level);
        b.setVisualOnly(true);
        b.setId(-3000000 - (corpseNext++));
        b.snapTo(x, y, z, 0, 0);
        mc.level.addEntity(b);
    }

    @Override
    public void particle(String type, double x, double y, double z, double vx, double vy, double vz) {
        Minecraft mc = mc();
        if (mc.level == null) return;
        net.minecraft.core.particles.ParticleOptions p = switch (type) {
            case "end_rod" -> net.minecraft.core.particles.ParticleTypes.END_ROD;
            case "firework" -> net.minecraft.core.particles.ParticleTypes.FIREWORK;
            case "reverse_portal" -> net.minecraft.core.particles.ParticleTypes.REVERSE_PORTAL;
            case "portal" -> net.minecraft.core.particles.ParticleTypes.PORTAL;
            case "squid_ink" -> net.minecraft.core.particles.ParticleTypes.SQUID_INK;
            case "soul" -> net.minecraft.core.particles.ParticleTypes.SOUL;
            case "sculk_soul" -> net.minecraft.core.particles.ParticleTypes.SCULK_SOUL;
            case "electric_spark" -> net.minecraft.core.particles.ParticleTypes.ELECTRIC_SPARK;
            case "crit" -> net.minecraft.core.particles.ParticleTypes.CRIT;
            case "totem" -> net.minecraft.core.particles.ParticleTypes.TOTEM_OF_UNDYING;
            case "heart" -> net.minecraft.core.particles.ParticleTypes.HEART;
            case "witch" -> net.minecraft.core.particles.ParticleTypes.WITCH;
            case "cherry" -> net.minecraft.core.particles.ParticleTypes.CHERRY_LEAVES;
            case "soul_fire" -> net.minecraft.core.particles.ParticleTypes.SOUL_FIRE_FLAME;
            case "snowflake" -> net.minecraft.core.particles.ParticleTypes.SNOWFLAKE;
            case "enchant" -> net.minecraft.core.particles.ParticleTypes.ENCHANT;
            case "large_smoke" -> net.minecraft.core.particles.ParticleTypes.LARGE_SMOKE;
            case "cloud" -> net.minecraft.core.particles.ParticleTypes.CLOUD;
            case "flame" -> net.minecraft.core.particles.ParticleTypes.FLAME;
            case "lava" -> net.minecraft.core.particles.ParticleTypes.LAVA;
            case "explosion_emitter" -> net.minecraft.core.particles.ParticleTypes.EXPLOSION_EMITTER;
            case "falling_obsidian_tear" -> net.minecraft.core.particles.ParticleTypes.FALLING_OBSIDIAN_TEAR;
            case "poof" -> net.minecraft.core.particles.ParticleTypes.POOF;
            case "item_snowball" -> net.minecraft.core.particles.ParticleTypes.ITEM_SNOWBALL;
            default -> null;
        };
        if (p != null) mc.level.addParticle(p, x, y, z, vx, vy, vz);
    }
}
