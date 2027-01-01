package dev.oneonly.voidclient.yarn;

/** Kolorowy pył – konstruktor zmienił się w 1.21.2 (kolor jako liczba zamiast wektora). */
final class DustFx {
    private DustFx() {}

    static net.minecraft.particle.ParticleEffect make(int rgb, float size) { return new net.minecraft.particle.DustParticleEffect(rgb & 0xFFFFFF, size); }
}
