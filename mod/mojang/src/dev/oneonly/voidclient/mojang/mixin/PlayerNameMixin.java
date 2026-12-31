package dev.oneonly.voidclient.mojang.mixin;

import dev.oneonly.voidclient.core.VoidNet;
import net.minecraft.ChatFormatting;
import net.minecraft.network.chat.Component;
import net.minecraft.world.entity.player.Player;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

/** Logo Void przed nickiem nad głową gracza – 26.1+. */
@Mixin(Player.class)
public abstract class PlayerNameMixin {
    @Inject(method = "getDisplayName", at = @At("RETURN"), cancellable = true, require = 0)
    private void voidclient$icon(CallbackInfoReturnable<Component> cir) {
        try {
            java.util.UUID id = ((Player) (Object) this).getUUID();
            Component name = cir.getReturnValue();
            // animowany nametag (kosmetyk) – kolorujemy tylko sam nick, ranga serwera zostaje jak była
            String full = name.getString();
            int[] cols = dev.oneonly.voidclient.core.Nametag.colors(id, full, ((Player) (Object) this).getName().getString());
            if (cols != null) {
                final net.minecraft.network.chat.MutableComponent out = Component.literal("");
                final int[] at = {0};
                name.visit((st, part) -> {
                    for (int k = 0; k < part.length(); k++) {
                        int c = at[0] < cols.length ? cols[at[0]] : -1;
                        at[0]++;
                        out.append(Component.literal(String.valueOf(part.charAt(k))).setStyle(c < 0 ? st : st.withColor(c)));
                    }
                    return java.util.Optional.empty();
                }, net.minecraft.network.chat.Style.EMPTY);
                name = out;
                cir.setReturnValue(name);
            }
            // własny status nad głową (kosmetyk „status”, np. „AFK”, „szukam drużyny”)
            String status = dev.oneonly.voidclient.core.Nametag.status(id);
            if (status != null) {
                name = name.copy().append(Component.literal("  " + status).withStyle(ChatFormatting.GRAY));
                cir.setReturnValue(name);
            }
            if (VoidNet.isVoid(id)) {
                cir.setReturnValue(Component.literal(VoidNet.ICON + " ").withStyle(ChatFormatting.WHITE).append(name));
            }
        } catch (Throwable ignored) {
            // zostaje zwykły nick
        }
    }
}
