package dev.oneonly.voidclient.mojang.mixin;

import dev.oneonly.voidclient.core.BossBars;
import dev.oneonly.voidclient.core.module.Modules;
import dev.oneonly.voidclient.mojang.MojangGfx;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphicsExtractor;
import net.minecraft.client.gui.components.BossHealthOverlay;
import net.minecraft.client.gui.components.LerpingBossEvent;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Pasek bossa w stylu Void (26.1). Gdy metoda się nie znajdzie, zostaje zwykły pasek. */
@Mixin(BossHealthOverlay.class)
public abstract class BossBarMixin {
    @Unique private static final MojangGfx VOIDCLIENT$GFX = new MojangGfx();

    @Inject(method = "extractRenderState(Lnet/minecraft/client/gui/GuiGraphicsExtractor;)V", at = @At("HEAD"), cancellable = true, require = 0)
    private void voidclient$render(GuiGraphicsExtractor g, CallbackInfo ci) {
        try {
            if (!Modules.BOSSBAR.isEnabled()) return;
            Map<?, ?> bars = null;
            for (java.lang.reflect.Field f : BossHealthOverlay.class.getDeclaredFields()) {
                if (Map.class.isAssignableFrom(f.getType())) { f.setAccessible(true); bars = (Map<?, ?>) f.get(this); break; }
            }
            if (bars == null || bars.isEmpty()) return;
            List<Object[]> list = new ArrayList<>();
            for (Object o : bars.values()) {
                if (!(o instanceof LerpingBossEvent)) continue;
                LerpingBossEvent b = (LerpingBossEvent) o;
                list.add(new Object[]{b.getName().getString(), b.getProgress(), b.getColor().ordinal()});
            }
            if (list.isEmpty()) return;
            Minecraft c = Minecraft.getInstance();
            BossBars.draw(VOIDCLIENT$GFX.set(g, c.font), c.getWindow().getGuiScaledWidth(), list);
            ci.cancel();
        } catch (Throwable ignored) {
        }
    }
}
