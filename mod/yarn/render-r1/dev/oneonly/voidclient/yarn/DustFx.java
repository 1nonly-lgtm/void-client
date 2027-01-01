package dev.oneonly.voidclient.yarn;

/** Kolorowy pył – konstruktor zmienił się w 1.21.2 (kolor jako liczba zamiast wektora). */
final class DustFx {
    private DustFx() {}

    static net.minecraft.particle.ParticleEffect make(int rgb, float size) { return new net.minecraft.particle.DustParticleEffect(new org.joml.Vector3f(((rgb >> 16) & 255) / 255f, ((rgb >> 8) & 255) / 255f, (rgb & 255) / 255f), size); }
}
