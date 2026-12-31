package dev.oneonly.voidclient.yarn.mixin;

import dev.oneonly.voidclient.core.BossBars;
import dev.oneonly.voidclient.core.module.Modules;
import dev.oneonly.voidclient.yarn.YarnGfx;
import net.minecraft.client.MinecraftClient;
import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.hud.BossBarHud;
import net.minecraft.client.gui.hud.ClientBossBar;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Pasek bossa w stylu Void (moduł „Pasek bossa Void”). Listę pasków czytamy refleksją – nazwa pola bywa różna. */
@Mixin(BossBarHud.class)
public abstract class BossBarMixin {
    @Unique private static final YarnGfx VOIDCLIENT$GFX = new YarnGfx();

    @Inject(method = "render(Lnet/minecraft/client/gui/DrawContext;)V", at = @At("HEAD"), cancellable = true, require = 0)
    private void voidclient$render(DrawContext ctx, CallbackInfo ci) {
        try {
            if (!Modules.BOSSBAR.isEnabled()) return;
            Map<?, ?> bars = null;
            for (java.lang.reflect.Field f : BossBarHud.class.getDeclaredFields()) {
                if (Map.class.isAssignableFrom(f.getType())) { f.setAccessible(true); bars = (Map<?, ?>) f.get(this); break; }
            }
            if (bars == null || bars.isEmpty()) return;
            List<Object[]> list = new ArrayList<>();
            for (Object o : bars.values()) {
                if (!(o instanceof ClientBossBar)) continue;
                ClientBossBar b = (ClientBossBar) o;
                list.add(new Object[]{b.getName().getString(), b.getPercent(), b.getColor().ordinal()});
            }
            if (list.isEmpty()) return;
            MinecraftClient c = MinecraftClient.getInstance();
            BossBars.draw(VOIDCLIENT$GFX.set(ctx, c.textRenderer), ctx.getScaledWindowWidth(), list);
            ci.cancel();
        } catch (Throwable ignored) {
            // zostaje zwykły pasek gry
        }
    }
}
