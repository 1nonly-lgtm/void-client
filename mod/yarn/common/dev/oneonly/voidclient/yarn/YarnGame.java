package dev.oneonly.voidclient.yarn;

import dev.oneonly.voidclient.core.Game;
import net.fabricmc.loader.api.FabricLoader;
import net.minecraft.client.MinecraftClient;
import net.minecraft.client.network.ClientPlayNetworkHandler;
import net.minecraft.client.network.ClientPlayerEntity;
import net.minecraft.client.network.PlayerListEntry;
import net.minecraft.client.option.KeyBinding;
import net.minecraft.client.option.Perspective;
import net.minecraft.entity.EquipmentSlot;
import net.minecraft.item.ItemStack;

import java.nio.file.Path;

/** Dostęp do gry dla wersji 1.20.1 – 1.21.11 (mapowania Yarn). */
public final class YarnGame implements Game {
    private static final EquipmentSlot[] SLOTS = {EquipmentSlot.HEAD, EquipmentSlot.CHEST, EquipmentSlot.LEGS, EquipmentSlot.FEET, EquipmentSlot.MAINHAND};

    private MinecraftClient mc() { return MinecraftClient.getInstance(); }

    @Override public int fps() { return mc().getCurrentFps(); }

    @Override
    public int ping() {
        MinecraftClient mc = mc();
        ClientPlayNetworkHandler h = mc.getNetworkHandler();
        if (h == null || mc.player == null) return -1;
        PlayerListEntry e = h.getPlayerListEntry(mc.player.getUuid());
        return e == null ? -1 : e.getLatency();
    }

    @Override public boolean hasPlayer() { return mc().player != null; }

    @Override public int x() { return mc().player.getBlockX(); }

    @Override public int y() { return mc().player.getBlockY(); }

    @Override public int z() { return mc().player.getBlockZ(); }

    @Override
    public String facing() {
        switch (mc().player.getHorizontalFacing()) {
            case NORTH: return "N";
            case SOUTH: return "S";
            case EAST: return "E";
            case WEST: return "W";
            default: return "";
        }
    }

    private KeyBinding binding(Key k) {
        var o = mc().options;
        switch (k) {
            case FORWARD: return o.forwardKey;
            case LEFT: return o.leftKey;
            case BACK: return o.backKey;
            case RIGHT: return o.rightKey;
            case JUMP: return o.jumpKey;
            case ATTACK: return o.attackKey;
            default: return o.useKey;
        }
    }

    @Override public boolean key(Key k) { return binding(k).isPressed(); }

    @Override public boolean leftMouse() { return mc().options.attackKey.isPressed(); }

    @Override public boolean rightMouse() { return mc().options.useKey.isPressed(); }

    @Override
    public Slot slot(int index) {
        ClientPlayerEntity p = mc().player;
        if (p == null) return Slot.EMPTY;
        ItemStack s = p.getEquippedStack(SLOTS[index]);
        if (s.isEmpty()) return Slot.EMPTY;
        return new Slot(s, false, s.isDamageable(), s.getMaxDamage() - s.getDamage(), s.getMaxDamage(), s.getCount());
    }

    @Override
    public boolean canSprint() {
        ClientPlayerEntity p = mc().player;
        return p != null && mc().options.forwardKey.isPressed() && !p.isSneaking() && !p.horizontalCollision && !p.isUsingItem();
    }

    @Override public void sprint() { if (mc().player != null) mc().player.setSprinting(true); }

    @Override public int fov() { return mc().options.getFov().getValue(); }

    @Override public void setFov(int value) {
        var opt = mc().options.getFov();
        if (value >= 30 && value <= 110) { opt.setValue(value); return; }
        try {
            forceOption(opt, opt.getValue(), value);
        } catch (Throwable t) {
            opt.setValue(Math.max(30, Math.min(110, value)));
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

    @Override public boolean smoothCamera() { return mc().options.smoothCameraEnabled; }

    @Override public void setSmoothCamera(boolean value) { mc().options.smoothCameraEnabled = value; }

    @Override public Object gammaOption() { return mc().options.getGamma(); }

    @Override public double gamma() { return mc().options.getGamma().getValue(); }

    @Override public void setGamma(double value) { mc().options.getGamma().setValue(value); }

    @Override public boolean screenOpen() { return mc().currentScreen != null; }

    @Override public boolean hudHidden() { return mc().options.hudHidden; }

    @Override public Path configDir() { return FabricLoader.getInstance().getConfigDir(); }

    @Override public String accessToken() { return mc().getSession().getAccessToken(); }

    @Override
    public void sendChat(String text) {
        ClientPlayerEntity p = mc().player;
        if (p == null || p.networkHandler == null) return;
        if (text.startsWith("/")) p.networkHandler.sendChatCommand(text.substring(1));
        else p.networkHandler.sendChatMessage(text);
    }

    @Override
    public String autoTextKey(int slot) {
        KeyBinding k = VoidClientMod.autoKeys[slot];
        return k == null || k.isUnbound() ? "-" : k.getBoundKeyLocalizedText().getString();
    }

    @Override public String clipboard() { return mc().keyboard.getClipboard(); }

    @Override
    public void applyFpsPreset() {
        var o = mc().options;
        // Enumy bez importów – nazwy klas różnią się między wersjami, kolejność wartości nie.
        var particles = o.getParticles();
        var pModes = particles.getValue().getDeclaringClass().getEnumConstants();
        particles.setValue(pModes[pModes.length - 1]);          // MINIMAL
        var clouds = o.getCloudRenderMode();
        var cModes = clouds.getValue().getDeclaringClass().getEnumConstants();
        clouds.setValue(cModes[0]);                             // OFF
        o.getEntityShadows().setValue(false);
        o.getBiomeBlendRadius().setValue(0);
        o.getEnableVsync().setValue(false);
        o.getMaxFps().setValue(260);                             // bez limitu
        o.getEntityDistanceScaling().setValue(0.75);
        o.write();
    }

    @Override public float playerYaw() { return mc().player.getYaw(); }

    @Override public float playerPitch() { return mc().player.getPitch(); }

    @Override public int perspective() { return mc().options.getPerspective().ordinal(); }

    @Override public void setPerspective(int index) { mc().options.setPerspective(Perspective.values()[index]); }

    @Override
    public String server() {
        MinecraftClient mc = mc();
        if (mc.world == null) return "";
        if (mc.isIntegratedServerRunning()) return "sp";
        net.minecraft.client.network.ServerInfo info = mc.getCurrentServerEntry();
        return info == null ? "mp" : info.address;
    }
    @Override
    public double[] eye() {
        var p = mc().player;
        return p == null ? new double[3] : new double[]{p.getX(), p.getEyeY(), p.getZ()};
    }

    @Override
    public String dimension() {
        return mc().world == null ? "" : String.valueOf(mc().world.getRegistryKey());
    }

    // ───────────── nowe: HUD, niebo, czat, shulker ─────────────

    @Override
    public java.util.List<Effect> effects() {
        var p = mc().player;
        java.util.List<Effect> out = new java.util.ArrayList<>();
        if (p == null) return out;
        for (net.minecraft.entity.effect.StatusEffectInstance e : p.getStatusEffects()) {
            String name = net.minecraft.text.Text.translatable(e.getTranslationKey()).getString();
            out.add(new Effect(name, e.getAmplifier(), e.getDuration(), e.isInfinite()));
        }
        out.sort(java.util.Comparator.comparingInt(Effect::ticks));
        return out;
    }

    @Override
    public Slot countItems(java.util.function.Predicate<String> match, boolean blocks) {
        var p = mc().player;
        if (p == null) return Slot.EMPTY;
        var inv = p.getInventory();
        ItemStack first = null;
        int total = 0;
        for (int i = 0; i < inv.size(); i++) {
            ItemStack s = inv.getStack(i);
            if (s.isEmpty()) continue;
            boolean ok;
            if (blocks) ok = s.getItem() instanceof net.minecraft.item.BlockItem;
            else ok = match.test(net.minecraft.registry.Registries.ITEM.getId(s.getItem()) + "|" + s.getName().getString());
            if (!ok) continue;
            total += s.getCount();
            if (first == null) first = s;
        }
        return first == null ? Slot.EMPTY : new Slot(first, false, false, 0, 0, total);
    }

    @Override
    public String biome() {
        var m = mc();
        if (m.world == null || m.player == null) return "";
        return m.world.getBiome(m.player.getBlockPos()).getKey()
                .map(k -> net.minecraft.text.Text.translatable("biome." + k.getValue().getNamespace() + "." + k.getValue().getPath()).getString())
                .orElse("");
    }

    @Override public Path gameDir() { return FabricLoader.getInstance().getGameDir(); }

    @Override public boolean modLoaded(String id) { return FabricLoader.getInstance().isModLoaded(id); }

    @Override
    public void reloadPack(String packId, boolean enabled) {
        MinecraftClient m = mc();
        var mgr = m.getResourcePackManager();
        mgr.scanPacks();
        boolean changed = enabled ? mgr.enable(packId) : mgr.disable(packId);
        if (changed) m.options.refreshResourcePacks(mgr);
        else m.reloadResources();
    }

    @Override
    public void chatInfo(String text) {
        MinecraftClient m = mc();
        if (m.inGameHud != null) m.inGameHud.getChatHud().addMessage(net.minecraft.text.Text.literal(text));
    }

    @Override
    public java.util.List<Object> containerItems(Object stack) {
        java.util.List<Object> out = new java.util.ArrayList<>();
        for (ItemStack s : Contents.of((ItemStack) stack)) out.add(s.isEmpty() ? null : s);
        return out;
    }

    @Override
    public boolean outlineSupported() {
        // 1.20 – 1.21.1: 4 liczby przy drawCuboidShapeOutline; 1.21.2+: int ARGB w drawBlockOutline (też 1.21.9+, obok OutlineRenderState)
        return true;
    }

    @Override
    public java.util.List<java.util.UUID> tabUuids() {
        ClientPlayNetworkHandler h = mc().getNetworkHandler();
        return h == null ? java.util.List.of() : new java.util.ArrayList<>(h.getPlayerUuids());
    }

    @Override
    public int armorPoints() {
        ClientPlayerEntity p = mc().player;
        return p == null ? 0 : p.getArmor();
    }

    @Override
    public float attackCooldown() {
        ClientPlayerEntity p = mc().player;
        return p == null ? 0f : p.getAttackCooldownProgress(0.5f);
    }

    @Override
    public boolean critReady() {
        ClientPlayerEntity p = mc().player;
        return p != null && !p.isOnGround() && p.getVelocity().y < 0 && !p.isClimbing()
                && !p.isTouchingWater() && !p.hasVehicle() && !p.isSprinting();
    }

    @Override public boolean scoreboardMovable() { return true; }

    @Override
    public Object invStack(int index) {
        var p = mc().player;
        if (p == null) return null;
        ItemStack s = p.getInventory().getStack(index);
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
        var w = mc().world;
        if (w == null) return out;
        for (net.minecraft.entity.Entity e : w.getEntities()) {
            if (e instanceof net.minecraft.entity.TntEntity t) out.add(new double[]{t.getX(), t.getY(), t.getZ(), t.getFuse()});
        }
        return out;
    }

    @Override
    public float[] mining() {
        var im = mc().interactionManager;
        if (im == null) return null;
        try {
            if (!miningLookup) lookupMining(im.getClass(), net.minecraft.util.math.BlockPos.class);
            if (fProgress == null || fBreaking == null || fPos == null || !fBreaking.getBoolean(im)) return null;
            net.minecraft.util.math.BlockPos p = (net.minecraft.util.math.BlockPos) fPos.get(im);
            return p == null ? null : new float[]{fProgress.getFloat(im), p.getX(), p.getY(), p.getZ()};
        } catch (Throwable t) {
            return null;
        }
    }

    @Override
    public void playSoundAt(java.util.UUID player, String soundId, float volume, float pitch) {
        MinecraftClient mc = MinecraftClient.getInstance();
        if (mc.world == null || player == null) return;
        net.minecraft.entity.player.PlayerEntity p = mc.world.getPlayerByUuid(player);
        net.minecraft.util.Identifier id = net.minecraft.util.Identifier.tryParse(soundId);
        if (p == null || id == null) return;
        mc.getSoundManager().play(new net.minecraft.client.sound.PositionedSoundInstance(net.minecraft.sound.SoundEvent.of(id),
                net.minecraft.sound.SoundCategory.PLAYERS, volume, pitch, net.minecraft.client.sound.SoundInstance.createRandom(),
                p.getX(), p.getY() + 1, p.getZ()));
    }

    @Override
    public float saturation() {
        var p = mc().player;
        var im = mc().interactionManager;
        if (p == null || im == null || !im.getCurrentGameMode().isSurvivalLike()) return -1;
        return p.getHungerManager().getSaturationLevel();
    }

    @Override
    public int food() {
        var p = mc().player;
        return p == null ? 20 : p.getHungerManager().getFoodLevel();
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
    public java.util.UUID selfUuid() { return mc().player == null ? null : mc().player.getUuid(); }

    @Override public double px() { return mc().player.getX(); }
    @Override public double py() { return mc().player.getY(); }
    @Override public double pz() { return mc().player.getZ(); }
    @Override public float yaw() { return mc().player == null ? 0 : mc().player.getYaw(); }

    @Override
    public java.util.List<PlayerState> players() {
        MinecraftClient mc = mc();
        if (mc.world == null) return java.util.Collections.emptyList();
        java.util.List<PlayerState> out = new java.util.ArrayList<>();
        for (net.minecraft.client.network.AbstractClientPlayerEntity p : mc.world.getPlayers())
            out.add(new PlayerState(p.getUuid(), p.getX(), p.getY(), p.getZ(), p.isDead() || p.getHealth() <= 0, p.handSwinging));
        return out;
    }

    @Override
    public java.util.UUID lastHitPlayer() {
        ClientPlayerEntity pl = mc().player;
        if (pl == null) return null;
        net.minecraft.entity.LivingEntity t = pl.getAttacking();
        if (!(t instanceof net.minecraft.entity.player.PlayerEntity) || pl.age - pl.getLastAttackTime() > 60) return null;
        return t.getUuid();
    }

    /** Kopia ciała (efekty zabójstwa): skin i peleryna od pokonanego, ale własne UUID, żeby nie zablokować jego odrodzenia. */
    static final class Corpse extends net.minecraft.client.network.OtherClientPlayerEntity {
        private final PlayerListEntry src;

        Corpse(net.minecraft.client.world.ClientWorld w, com.mojang.authlib.GameProfile p, PlayerListEntry src) { super(w, p); this.src = src; }

        @Override protected PlayerListEntry getPlayerListEntry() { return src; }
    }

    private final java.util.Map<Integer, net.minecraft.entity.Entity> corpses = new java.util.HashMap<>();
    private int corpseNext = 1;

    @Override
    public int corpseSpawn(java.util.UUID victim, double x, double y, double z, float yaw) {
        MinecraftClient mc = mc();
        if (mc.world == null || mc.getNetworkHandler() == null) return -1;
        PlayerListEntry e = mc.getNetworkHandler().getPlayerListEntry(victim);
        if (e == null) return -1;
        net.minecraft.entity.player.PlayerEntity who = mc.world.getPlayerByUuid(victim);
        String name = who == null ? "" : who.getName().getString();
        Corpse c = new Corpse(mc.world, new com.mojang.authlib.GameProfile(java.util.UUID.randomUUID(), name == null ? "" : name), e);
        int id = corpseNext++;
        c.setId(-2000000 - id);
        c.refreshPositionAndAngles(x, y, z, yaw, 0);
        c.setBodyYaw(yaw);
        c.setHeadYaw(yaw);
        c.setHealth(0);
        EntityAdd.add(mc.world, c);
        corpses.put(id, c);
        return id;
    }

    @Override
    public void corpseMove(int handle, double x, double y, double z, float bodyYaw) {
        net.minecraft.entity.Entity c = corpses.get(handle);
        if (c == null) return;
        c.setPosition(x, y, z);
        c.setYaw(bodyYaw);
        if (c instanceof net.minecraft.entity.LivingEntity l) { l.setBodyYaw(bodyYaw); l.setHeadYaw(bodyYaw); }
    }

    @Override
    public void corpseRemove(int handle) {
        net.minecraft.entity.Entity c = corpses.remove(handle);
        if (c != null) c.discard();
    }

    @Override
    public int mobSpawn(String type, double x, double y, double z, float yaw) {
        MinecraftClient mc = mc();
        if (mc.world == null) return -1;
        net.minecraft.entity.mob.MobEntity m = switch (type) {
            case "vex" -> new net.minecraft.entity.mob.VexEntity(net.minecraft.entity.EntityType.VEX, mc.world);
            case "phantom" -> { net.minecraft.entity.mob.PhantomEntity p = new net.minecraft.entity.mob.PhantomEntity(net.minecraft.entity.EntityType.PHANTOM, mc.world); p.setPhantomSize(6); yield p; }
            default -> null;
        };
        if (m == null) return -1;
        m.setNoGravity(true);
        m.setAiDisabled(true);
        m.setSilent(true);
        int id = corpseNext++;
        m.setId(-2000000 - id);
        m.refreshPositionAndAngles(x, y, z, yaw, 0);
        EntityAdd.add(mc.world, m);
        corpses.put(id, m);
        return id;
    }

    @Override
    public int propSpawn(String item, double x, double y, double z, float yaw, String name) {
        MinecraftClient mc = mc();
        if (mc.world == null) return -1;
        net.minecraft.item.Item it = switch (item) {
            case "amethyst_cluster" -> net.minecraft.item.Items.AMETHYST_CLUSTER;
            case "packed_ice" -> net.minecraft.item.Items.PACKED_ICE;
            case "ice" -> net.minecraft.item.Items.ICE;
            case "mossy_stone_brick_wall" -> net.minecraft.item.Items.MOSSY_STONE_BRICK_WALL;
            default -> null;
        };
        if (it == null) return -1;
        net.minecraft.entity.decoration.ArmorStandEntity s = new net.minecraft.entity.decoration.ArmorStandEntity(net.minecraft.entity.EntityType.ARMOR_STAND, mc.world);
        s.setInvisible(true);
        s.setNoGravity(true);
        s.equipStack(EquipmentSlot.HEAD, new ItemStack(it));
        if (name != null) { s.setCustomName(net.minecraft.text.Text.literal(name)); s.setCustomNameVisible(true); }
        int id = corpseNext++;
        s.setId(-2000000 - id);
        s.refreshPositionAndAngles(x, y - 1.62, z, yaw, 0);
        EntityAdd.add(mc.world, s);
        corpses.put(id, s);
        return id;
    }

    @Override
    public void dust(int rgb, float size, double x, double y, double z) {
        MinecraftClient mc = mc();
        if (mc.world != null) mc.particleManager.addParticle(DustFx.make(rgb, size), x, y, z, 0, 0, 0);
    }

    private final net.minecraft.util.math.BlockPos.Mutable blockPos = new net.minecraft.util.math.BlockPos.Mutable();

    @Override
    public String blockId(int x, int y, int z) {
        MinecraftClient mc = mc();
        if (mc.world == null) return "";
        return net.minecraft.registry.Registries.BLOCK.getId(mc.world.getBlockState(blockPos.set(x, y, z)).getBlock()).getPath();
    }

    @Override
    public boolean blockAir(int x, int y, int z) {
        MinecraftClient mc = mc();
        return mc.world != null && mc.world.getBlockState(blockPos.set(x, y, z)).isAir();
    }

    @Override
    public String playerName(java.util.UUID id) {
        MinecraftClient mc = mc();
        net.minecraft.entity.player.PlayerEntity p = mc.world == null || id == null ? null : mc.world.getPlayerByUuid(id);
        return p == null ? null : p.getName().getString();
    }

    @Override
    public void lightning(double x, double y, double z) {
        MinecraftClient mc = mc();
        if (mc.world == null) return;
        net.minecraft.entity.LightningEntity b = new net.minecraft.entity.LightningEntity(net.minecraft.entity.EntityType.LIGHTNING_BOLT, mc.world);
        b.setCosmetic(true);
        b.setId(-3000000 - (corpseNext++));
        b.refreshPositionAndAngles(x, y, z, 0, 0);
        EntityAdd.add(mc.world, b);
    }

    @Override
    public void particle(String type, double x, double y, double z, double vx, double vy, double vz) {
        MinecraftClient mc = mc();
        if (mc.world == null) return;
        net.minecraft.particle.ParticleEffect p = switch (type) {
            case "end_rod" -> net.minecraft.particle.ParticleTypes.END_ROD;
            case "firework" -> net.minecraft.particle.ParticleTypes.FIREWORK;
            case "reverse_portal" -> net.minecraft.particle.ParticleTypes.REVERSE_PORTAL;
            case "portal" -> net.minecraft.particle.ParticleTypes.PORTAL;
            case "squid_ink" -> net.minecraft.particle.ParticleTypes.SQUID_INK;
            case "soul" -> net.minecraft.particle.ParticleTypes.SOUL;
            case "sculk_soul" -> net.minecraft.particle.ParticleTypes.SCULK_SOUL;
            case "electric_spark" -> net.minecraft.particle.ParticleTypes.ELECTRIC_SPARK;
            case "crit" -> net.minecraft.particle.ParticleTypes.CRIT;
            case "totem" -> net.minecraft.particle.ParticleTypes.TOTEM_OF_UNDYING;
            case "heart" -> net.minecraft.particle.ParticleTypes.HEART;
            case "witch" -> net.minecraft.particle.ParticleTypes.WITCH;
            case "cherry" -> net.minecraft.particle.ParticleTypes.CHERRY_LEAVES;
            case "soul_fire" -> net.minecraft.particle.ParticleTypes.SOUL_FIRE_FLAME;
            case "snowflake" -> net.minecraft.particle.ParticleTypes.SNOWFLAKE;
            case "enchant" -> net.minecraft.particle.ParticleTypes.ENCHANT;
            case "large_smoke" -> net.minecraft.particle.ParticleTypes.LARGE_SMOKE;
            case "cloud" -> net.minecraft.particle.ParticleTypes.CLOUD;
            case "flame" -> net.minecraft.particle.ParticleTypes.FLAME;
            case "lava" -> net.minecraft.particle.ParticleTypes.LAVA;
            case "explosion_emitter" -> net.minecraft.particle.ParticleTypes.EXPLOSION_EMITTER;
            case "falling_obsidian_tear" -> net.minecraft.particle.ParticleTypes.FALLING_OBSIDIAN_TEAR;
            case "poof" -> net.minecraft.particle.ParticleTypes.POOF;
            case "item_snowball" -> net.minecraft.particle.ParticleTypes.ITEM_SNOWBALL;
            default -> null;
        };
        if (p != null) mc.particleManager.addParticle(p, x, y, z, vx, vy, vz);
    }
}
