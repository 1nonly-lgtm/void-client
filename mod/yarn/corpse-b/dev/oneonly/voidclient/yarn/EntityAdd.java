package dev.oneonly.voidclient.yarn;

/** Dodanie bytu tylko po stronie klienta – 1.20.2+ (addEntity bez numeru). */
final class EntityAdd {
    private EntityAdd() {}

    static void add(net.minecraft.client.world.ClientWorld w, net.minecraft.entity.Entity e) { w.addEntity(e); }
}
