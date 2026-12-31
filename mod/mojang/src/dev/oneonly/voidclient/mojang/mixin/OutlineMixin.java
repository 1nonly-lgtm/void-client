package dev.oneonly.voidclient.mojang.mixin;

import dev.oneonly.voidclient.core.Look;
import dev.oneonly.voidclient.core.module.Modules;
import net.minecraft.client.renderer.LevelRenderer;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.ModifyVariable;

/** Kolor ramki wskazanego bloku (26.1): kolor ARGB to pierwszy parametr int metody renderHitOutline. */
@Mixin(LevelRenderer.class)
public abstract class OutlineMixin {
    @ModifyVariable(method = "renderHitOutline", at = @At("HEAD"), argsOnly = true, ordinal = 0, require = 0)
    private int voidclient$argb(int color) { return Modules.OUTLINE.isEnabled() ? Look.outlineArgb() : color; }
}
