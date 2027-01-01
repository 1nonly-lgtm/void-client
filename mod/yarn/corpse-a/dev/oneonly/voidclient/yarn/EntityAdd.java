package dev.oneonly.voidclient.yarn;

/** Dodanie bytu tylko po stronie klienta – 1.20.1 (addEntity z numerem). */
final class EntityAdd {
    private EntityAdd() {}

    static void add(net.minecraft.client.world.ClientWorld w, net.minecraft.entity.Entity e) { w.addEntity(e.getId(), e); }
}
