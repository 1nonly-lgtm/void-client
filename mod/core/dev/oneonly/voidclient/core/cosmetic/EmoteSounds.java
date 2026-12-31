package dev.oneonly.voidclient.core.cosmetic;

import dev.oneonly.voidclient.core.Game;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Dźwięki emotek. Każdy klient Void sam odtwarza dźwięk w miejscu gracza, który tańczy,
 * więc słyszą go tylko gracze Void. Używamy wyłącznie dźwięków wbudowanych w Minecrafta
 * (bloki nut, fajerwerki, poziom…), więc nic nie trzeba pobierać.
 */
public final class EmoteSounds {
    private EmoteSounds() {}

    public static boolean enabled = true;
    /** Głośność 0–100. */
    public static int volume = 70;

    private static final Map<String, String> SND = new HashMap<>();
    static {
        String[][] s = {
            {"harp", "block.note_block.harp"}, {"bass", "block.note_block.bass"}, {"bd", "block.note_block.basedrum"},
            {"sn", "block.note_block.snare"}, {"hat", "block.note_block.hat"}, {"bell", "block.note_block.bell"},
            {"chime", "block.note_block.chime"}, {"pling", "block.note_block.pling"}, {"flute", "block.note_block.flute"},
            {"xylo", "block.note_block.xylophone"}, {"guitar", "block.note_block.guitar"}, {"banjo", "block.note_block.banjo"},
            {"bit", "block.note_block.bit"}, {"didg", "block.note_block.didgeridoo"}, {"cow", "block.note_block.cow_bell"},
            {"iron", "block.note_block.iron_xylophone"}, {"lvl", "entity.player.levelup"}, {"orb", "entity.experience_orb.pickup"},
            {"no", "entity.villager.no"}, {"cel", "entity.villager.celebrate"}, {"chick", "entity.chicken.ambient"},
            {"sweep", "entity.player.attack.sweep"}, {"strong", "entity.player.attack.strong"}, {"rocket", "entity.firework_rocket.launch"},
            {"blast", "entity.firework_rocket.blast"}, {"twinkle", "entity.firework_rocket.twinkle"}, {"toast", "ui.toast.challenge_complete"},
            {"splash", "entity.generic.splash"}, {"swim", "entity.player.swim"}, {"throw", "entity.fishing_bobber.throw"},
            {"bob", "entity.fishing_bobber.splash"}, {"ame", "block.amethyst_block.chime"}, {"zomb", "entity.zombie.ambient"},
            {"wool", "block.wool.step"}, {"whoosh", "item.trident.throw"}, {"flap", "entity.phantom.flap"},
            {"sleep", "entity.fox.sleep"}, {"dig", "block.grass.break"},
        };
        for (String[] p : s) SND.put(p[0], "minecraft:" + p[1]);
    }

    /** Jeden dźwięk: czas w pętli (s), id, wysokość, głośność. */
    record Cue(float t, String id, float pitch, float vol) {}
    record Track(boolean once, Cue[] cues) {}

    private static final Map<String, String> T = new HashMap<>();
    static {
        T.put("machanie", "! 0.1@chime/12 0.4@chime/16 0.7@chime/19");
        T.put("uklon", "! 0.4@bell/19 1.0@bell/12");
        T.put("facepalm", "! 0.9@strong/0*.5 1.2@bass/6*0.7 1.55@bass/5*0.7 1.9@bass/4*0.7");
        T.put("klaskanie", "0.0@hat/20*0.8 0.5@hat/20*0.8 1.0@hat/20*0.8 1.5@hat/20*0.8 2.0@hat/20*0.8 2.5@hat/20*0.8 3.0@hat/20*0.8 3.5@hat/20*0.8 0@sn*0.4 1@sn*0.4 2@sn*0.4 3@sn*0.4");
        T.put("taniec", "0@bd*0.5 1@bd*0.5 2@bd*0.5 3@bd*0.5 0.5@sn*0.4 1.5@sn*0.4 2.5@sn*0.4 3.5@sn*0.4 0.25@hat*0.25 0.75@hat*0.25 1.25@hat*0.25 1.75@hat*0.25 2.25@hat*0.25 2.75@hat*0.25 3.25@hat*0.25 3.75@hat*0.25 0.0@bit/12*0.35 0.5@bit/16*0.35 1.0@bit/19*0.35 1.5@bit/16*0.35 2.0@bit/14*0.35 2.5@bit/17*0.35 3.0@bit/21*0.35 3.5@bit/17*0.35");
        T.put("robot", "0.0@bit/6*0.45 0.5@bit/6*0.45 1.0@bit/13*0.45 1.5@bit/6*0.45 2.0@bit/8*0.45 2.5@bit/8*0.45 3.0@bit/15*0.45 3.5@bit/8*0.45 0.25@iron/1*0.3 1.25@iron/1*0.3 2.25@iron/1*0.3 3.25@iron/1*0.3");
        T.put("dab", "! 0.5@sweep/0*.6 0.55@pling/18*.6 0.8@pling/24*.6");
        T.put("krecio", "0.0@chime/12*0.35 0.25@chime/14*0.35 0.5@chime/16*0.35 0.75@chime/17*0.35 1.0@chime/19*0.35 1.25@chime/21*0.35 1.5@chime/23*0.35 1.75@chime/24*0.35");
        T.put("salto", "! 0.2@whoosh/0*.6 1.4@wool/0*.8 1.45@lvl/0*.3");
        T.put("pajacyki", "0.0@wool*0.6 0.5@wool*0.6 1.0@wool*0.6 1.5@wool*0.6 2.0@wool*0.6 2.5@wool*0.6 3.0@wool*0.6 3.5@wool*0.6 0.0@xylo/12*0.35 0.5@xylo/19*0.35 1.0@xylo/12*0.35 1.5@xylo/19*0.35 2.0@xylo/14*0.35 2.5@xylo/21*0.35 3.0@xylo/14*0.35 3.5@xylo/21*0.35");
        T.put("wzruszenie", "! 0.3@bass/12*0.6 0.6@bass/9*0.6");
        T.put("medytacja", "0@didg/6*.4 2@didg/6*.4 1@ame/18*.4 3@ame/21*.4");
        T.put("salut", "! 0.0@flute/12*0.5 0.25@flute/12*0.5 0.5@flute/17*0.5 0.75@flute/21*0.5 1.0@flute/24*0.5 1.3@toast/0*.25");
        T.put("pompki", "0.5@wool*0.7 1.5@wool*0.7 2.5@wool*0.7 3.5@wool*0.7 0.0@hat/12*0.3 1.0@hat/12*0.3 2.0@hat/12*0.3 3.0@hat/12*0.3");
        T.put("gitara", "0.0@guitar/6*0.55 0.25@guitar/10*0.55 0.5@guitar/13*0.55 0.75@guitar/10*0.55 1.0@guitar/8*0.55 1.25@guitar/11*0.55 1.5@guitar/15*0.55 1.75@guitar/11*0.55 2.0@guitar/6*0.55 2.25@guitar/10*0.55 2.5@guitar/13*0.55 2.75@guitar/10*0.55 3.0@guitar/4*0.55 3.25@guitar/8*0.55 3.5@guitar/11*0.55 3.75@guitar/8*0.55");
        T.put("zombie", "0.2@zomb/0*.5 2.2@zomb/0*.4");
        T.put("hura", "! 0.1@cel/0*.6 0.4@rocket/0*.5 1.5@blast/0*.5 1.9@twinkle/0*.4");
        T.put("imprezka", "0@bd*0.55 1@bd*0.55 2@bd*0.55 3@bd*0.55 0.5@sn*0.44000000000000006 1.5@sn*0.44000000000000006 2.5@sn*0.44000000000000006 3.5@sn*0.44000000000000006 0.25@hat*0.275 0.75@hat*0.275 1.25@hat*0.275 1.75@hat*0.275 2.25@hat*0.275 2.75@hat*0.275 3.25@hat*0.275 3.75@hat*0.275 0.0@pling/12*0.35 0.5@pling/16*0.35 1.0@pling/19*0.35 1.5@pling/24*0.35 2.0@pling/19*0.35 2.5@pling/16*0.35 3.0@pling/14*0.35 3.5@pling/17*0.35");
        T.put("zwyciestwo", "! 0@lvl/0*.6 0.5@pling/12*0.5 0.7@pling/16*0.5 0.9@pling/19*0.5 1.1@pling/24*0.5 1.5@twinkle/0*.4");
        T.put("serce", "! 0.2@ame/12*.6 0.5@ame/16*.6 0.9@orb/0*.5");
        T.put("zegnaj", "! 0.1@chime/19*0.5 0.4@chime/16*0.5 0.7@chime/12*0.5");
        T.put("wskazuje", "! 0.3@pling/19*.5");
        T.put("myslenie", "0.0@xylo/12*0.35 1.0@xylo/14*0.35 2.0@xylo/12*0.35 3.0@xylo/10*0.35");
        T.put("placz", "0.2@no/0*.5 0.8@flute/12*0.35 1.2@flute/11*0.35 1.6@flute/10*0.35 2.0@flute/9*0.35 2.8@no/0*.4");
        T.put("boks", "0.0@strong*0.4 0.5@strong*0.4 1.0@strong*0.4 1.5@strong*0.4 2.0@strong*0.4 2.5@strong*0.4 3.0@strong*0.4 3.5@strong*0.4");
        T.put("karate", "0.4@sweep/0*.6 1.2@strong/0*.5 2.4@sweep/0*.6 3.2@strong/0*.5");
        T.put("przysiad", "1@wool*0.6 3@wool*0.6 0@hat/12*0.3 2@hat/12*0.3");
        T.put("joga", "0@ame/12*.35 2@ame/19*.35");
        T.put("plywanie", "0@swim*0.4 1@swim*0.4 2@swim*0.4 3@swim*0.4 0.5@splash/0*.25");
        T.put("moonwalk", "0@bass/6*.5 0.5@bass/6*.5 0.75@bass/13*.4 1@bass/9*.5 1.5@bass/11*.5 2@bass/6*.5 2.5@bass/6*.5 2.75@bass/13*.4 3@bass/9*.5 3.5@pling/18*.3 0.25@hat*0.25 0.75@hat*0.25 1.25@hat*0.25 1.75@hat*0.25 2.25@hat*0.25 2.75@hat*0.25 3.25@hat*0.25 3.75@hat*0.25");
        T.put("headbang", "0.0@bd*0.6 0.5@bd*0.6 1.0@bd*0.6 1.5@bd*0.6 2.0@bd*0.6 2.5@bd*0.6 3.0@bd*0.6 3.5@bd*0.6 0.25@sn*0.4 0.75@sn*0.4 1.25@sn*0.4 1.75@sn*0.4 2.25@sn*0.4 2.75@sn*0.4 3.25@sn*0.4 3.75@sn*0.4 0.0@guitar/0*0.45 0.5@guitar/0*0.45 1.0@guitar/3*0.45 1.5@guitar/0*0.45 2.0@guitar/5*0.45 2.5@guitar/3*0.45 3.0@guitar/0*0.45 3.5@guitar/0*0.45");
        T.put("lasso", "0.0@whoosh*0.3 0.8@whoosh*0.3 1.6@whoosh*0.3 2.4@whoosh*0.3 3.2@whoosh*0.3");
        T.put("samolot", "0@flap/0*.4 1@flap/0*.4 2@flap/0*.4 3@flap/0*.4");
        T.put("drzemka", "0.5@sleep/0*.5 2.5@sleep/0*.5");
        T.put("biodra", "0@bd*0.5 1@bd*0.5 2@bd*0.5 3@bd*0.5 0.25@hat*0.25 0.75@hat*0.25 1.25@hat*0.25 1.75@hat*0.25 2.25@hat*0.25 2.75@hat*0.25 3.25@hat*0.25 3.75@hat*0.25 0.0@banjo/12*0.4 0.5@banjo/15*0.4 1.0@banjo/17*0.4 1.5@banjo/15*0.4 2.0@banjo/12*0.4 2.5@banjo/10*0.4 3.0@banjo/12*0.4");
        T.put("kolysanie", "0.0@harp/12*0.35 0.5@harp/16*0.35 1.0@harp/19*0.35 1.5@harp/16*0.35 2.0@harp/11*0.35 2.5@harp/14*0.35 3.0@harp/19*0.35 3.5@harp/14*0.35");
        T.put("shuffle", "0@bd*0.5 1@bd*0.5 2@bd*0.5 3@bd*0.5 0.5@sn*0.4 1.5@sn*0.4 2.5@sn*0.4 3.5@sn*0.4 0.25@hat*0.25 0.75@hat*0.25 1.25@hat*0.25 1.75@hat*0.25 2.25@hat*0.25 2.75@hat*0.25 3.25@hat*0.25 3.75@hat*0.25 0.0@bit/12*0.3 0.25@bit/12*0.3 0.5@bit/19*0.3 0.75@bit/12*0.3 1.0@bit/17*0.3 1.25@bit/12*0.3 1.5@bit/15*0.3 1.75@bit/12*0.3 2.0@bit/12*0.3 2.25@bit/12*0.3 2.5@bit/19*0.3 2.75@bit/12*0.3 3.0@bit/17*0.3 3.25@bit/12*0.3 3.5@bit/15*0.3 3.75@bit/12*0.3");
        T.put("robot2", "0.0@bit/0*0.35 0.25@bit/12*0.35 0.5@bit/0*0.35 0.75@bit/12*0.35 1.0@bit/3*0.35 1.25@bit/15*0.35 1.5@bit/3*0.35 1.75@bit/15*0.35 2.0@bit/5*0.35 2.25@bit/17*0.35 2.5@bit/5*0.35 2.75@bit/17*0.35 3.0@bit/3*0.35 3.25@bit/15*0.35 3.5@bit/3*0.35 3.75@bit/15*0.35");
        T.put("fala", "! 0.0@harp/12*0.45 0.12@harp/14*0.45 0.24@harp/16*0.45 0.36@harp/17*0.45 0.48@harp/19*0.45 0.6@harp/21*0.45 0.72@harp/23*0.45 0.84@harp/24*0.45");
        T.put("klaskanie2", "0.0@hat/20*0.6 0.25@hat/20*0.6 0.5@hat/18*0.6 0.75@hat/20*0.6 1.0@hat/20*0.6 1.25@hat/20*0.6 1.5@hat/18*0.6 1.75@hat/20*0.6 2.0@hat/20*0.6 2.25@hat/20*0.6 2.5@hat/18*0.6 2.75@hat/20*0.6 3.0@hat/20*0.6 3.25@hat/20*0.6 3.5@hat/18*0.6 3.75@hat/20*0.6");
        T.put("breakdance", "0@bd*0.6 1@bd*0.6 2@bd*0.6 3@bd*0.6 0.5@sn*0.48 1.5@sn*0.48 2.5@sn*0.48 3.5@sn*0.48 0.25@hat*0.3 0.75@hat*0.3 1.25@hat*0.3 1.75@hat*0.3 2.25@hat*0.3 2.75@hat*0.3 3.25@hat*0.3 3.75@hat*0.3 0.2@whoosh*0.25 1.2@whoosh*0.25 2.2@whoosh*0.25 3.2@whoosh*0.25 0.0@bass/0*0.5 0.5@bass/0*0.5 1.0@bass/7*0.5 1.5@bass/0*0.5 2.0@bass/5*0.5 2.5@bass/5*0.5 3.0@bass/3*0.5 3.5@bass/5*0.5");
        T.put("reka", "! 0.3@pling/12*.5");
        T.put("solowka", "0.0@guitar/12*0.5 0.125@guitar/15*0.5 0.25@guitar/17*0.5 0.375@guitar/19*0.5 0.5@guitar/22*0.5 0.625@guitar/24*0.5 0.75@guitar/22*0.5 0.875@guitar/19*0.5 1.0@guitar/17*0.5 1.125@guitar/15*0.5 1.25@guitar/17*0.5 1.375@guitar/19*0.5 1.5@guitar/15*0.5 1.625@guitar/12*0.5 1.75@guitar/10*0.5 1.875@guitar/12*0.5 2.0@guitar/12*0.5 2.125@guitar/15*0.5 2.25@guitar/17*0.5 2.375@guitar/19*0.5 2.5@guitar/22*0.5 2.625@guitar/24*0.5 2.75@guitar/22*0.5 2.875@guitar/19*0.5 3.0@guitar/17*0.5 3.125@guitar/15*0.5 3.25@guitar/17*0.5 3.375@guitar/19*0.5 3.5@guitar/15*0.5 3.625@guitar/12*0.5 3.75@guitar/10*0.5 3.875@guitar/12*0.5");
        T.put("rycerz", "! 0.2@strong/0*.5 0.6@sweep/0*.6 1.2@bell/7*.5");
        T.put("hulajnoga", "! 0@bell/14*.5 0.25@bell/19*.5");
        T.put("buziak", "! 0.4@pling/24*.5 0.6@orb/0*.4");
        T.put("chodztu", "! 0.0@xylo/12*0.5 0.2@xylo/16*0.5");
        T.put("kciuk", "! 0.3@orb/0*.5 0.35@pling/19*.4");
        T.put("tadam", "! 0.2@lvl/0*.5 0.1@pling/12*0.45 0.25@pling/16*0.45 0.4@pling/19*0.45 0.55@pling/24*0.45");
        T.put("medal", "! 0.3@toast/0*.4");
        T.put("kibic", "0@cel*0.5 2@cel*0.5 0@bd*0.4 1@bd*0.4 2@bd*0.4 3@bd*0.4 0.5@sn*0.32000000000000006 1.5@sn*0.32000000000000006 2.5@sn*0.32000000000000006 3.5@sn*0.32000000000000006");
        T.put("ziewanie", "! 0.3@sleep/0*.5");
        T.put("rozciaganie", "0.5@xylo/12*.3 2.5@xylo/16*.3");
        T.put("zawrot", "0.0@chime/24*0.3 0.2@chime/23*0.3 0.4@chime/22*0.3 0.6@chime/21*0.3 0.8@chime/20*0.3 1.0@chime/19*0.3 1.2@chime/18*0.3 1.4@chime/17*0.3 1.6@chime/16*0.3 1.8@chime/15*0.3 2.0@chime/14*0.3 2.2@chime/13*0.3 2.4@chime/12*0.3 2.6@chime/11*0.3 2.8@chime/10*0.3 3.0@chime/9*0.3 3.2@chime/8*0.3 3.4@chime/7*0.3 3.6@chime/6*0.3 3.8@chime/5*0.3");
        T.put("disco", "0@bd*0.6 1@bd*0.6 2@bd*0.6 3@bd*0.6 0.5@sn*0.48 1.5@sn*0.48 2.5@sn*0.48 3.5@sn*0.48 0.25@hat*0.3 0.75@hat*0.3 1.25@hat*0.3 1.75@hat*0.3 2.25@hat*0.3 2.75@hat*0.3 3.25@hat*0.3 3.75@hat*0.3 0.0@pling/12*0.35 0.5@pling/19*0.35 1.0@pling/17*0.35 1.5@pling/19*0.35 2.0@pling/12*0.35 2.5@pling/19*0.35 3.0@pling/21*0.35 3.5@pling/19*0.35 0.75@cow/12*0.3 1.75@cow/12*0.3 2.75@cow/12*0.3 3.75@cow/12*0.3");
        T.put("krab", "0.0@xylo/18*0.3 0.25@xylo/22*0.3 0.5@xylo/18*0.3 0.75@xylo/22*0.3 1.0@xylo/18*0.3 1.25@xylo/22*0.3 1.5@xylo/18*0.3 1.75@xylo/22*0.3 2.0@xylo/18*0.3 2.25@xylo/22*0.3 2.5@xylo/18*0.3 2.75@xylo/22*0.3 3.0@xylo/18*0.3 3.25@xylo/22*0.3 3.5@xylo/18*0.3 3.75@xylo/22*0.3");
        T.put("kurczak", "0.2@chick/0*.6 1.4@chick/0*.6 2.6@chick/0*.6");
        T.put("wiatrak", "0.0@whoosh*0.25 0.5@whoosh*0.25 1.0@whoosh*0.25 1.5@whoosh*0.25 2.0@whoosh*0.25 2.5@whoosh*0.25 3.0@whoosh*0.25 3.5@whoosh*0.25");
        T.put("skakanka", "0.0@wool*0.6 0.5@wool*0.6 1.0@wool*0.6 1.5@wool*0.6 2.0@wool*0.6 2.5@wool*0.6 3.0@wool*0.6 3.5@wool*0.6 0.25@hat*0.2 0.75@hat*0.2 1.25@hat*0.2 1.75@hat*0.2 2.25@hat*0.2 2.75@hat*0.2 3.25@hat*0.2 3.75@hat*0.2");
        T.put("zonglerka", "0.0@xylo/12*0.35 0.33@xylo/16*0.35 0.66@xylo/19*0.35 0.99@xylo/12*0.35 1.32@xylo/16*0.35 1.65@xylo/19*0.35 1.98@xylo/12*0.35 2.31@xylo/16*0.35 2.64@xylo/19*0.35 2.97@xylo/12*0.35 3.3@xylo/16*0.35 3.63@xylo/19*0.35");
        T.put("wedka", "! 0.3@throw/0*.6 2@bob/0*.5");
        T.put("kopanie", "0.0@dig*0.5 0.5@dig*0.5 1.0@dig*0.5 1.5@dig*0.5 2.0@dig*0.5 2.5@dig*0.5 3.0@dig*0.5 3.5@dig*0.5");
        T.put("surfer", "0@splash/0*.3 2@splash/0*.3 0.0@banjo/12*0.35 0.5@banjo/16*0.35 1.0@banjo/19*0.35 1.5@banjo/16*0.35 2.0@banjo/14*0.35 2.5@banjo/17*0.35 3.0@banjo/21*0.35 3.5@banjo/17*0.35");
        T.put("gwiazda", "! 0.2@whoosh/0*.5 1.2@twinkle/0*.4");
    }

    private static final Map<String, Track> PARSED = new HashMap<>();

    static Track track(String emote) {
        if (PARSED.containsKey(emote)) return PARSED.get(emote);
        String src = T.get(emote);
        Track tr = null;
        if (src != null) {
            boolean once = false;
            List<Cue> cues = new ArrayList<>();
            for (String tok : src.trim().split("\\s+")) {
                if (tok.equals("!")) { once = true; continue; }
                try {
                    int at = tok.indexOf('@');
                    float t = Float.parseFloat(tok.substring(0, at));
                    String rest = tok.substring(at + 1);
                    float vol = 0.6f, pitch = 1f;
                    int star = rest.indexOf('*');
                    if (star >= 0) { vol = Float.parseFloat(rest.substring(star + 1)); rest = rest.substring(0, star); }
                    int sl = rest.indexOf('/');
                    String key = rest;
                    if (sl >= 0) {
                        key = rest.substring(0, sl);
                        int n = Integer.parseInt(rest.substring(sl + 1));
                        // nuta jak w bloku nut: 0–24, 12 = brzmienie podstawowe
                        pitch = key.startsWith("lvl") || SND.get(key) == null || !SND.get(key).contains("note_block") && n == 0 ? 1f : (float) Math.pow(2, (n - 12) / 12.0);
                    }
                    String id = SND.get(key);
                    if (id != null) cues.add(new Cue(t, id, pitch, vol));
                } catch (Throwable ignored) {}
            }
            tr = new Track(once, cues.toArray(new Cue[0]));
        }
        PARSED.put(emote, tr);
        return tr;
    }

    /** Ostatnio sprawdzona chwila (s od startu) dla każdego gracza – żeby nie zagrać dwa razy. */
    private static final Map<UUID, float[]> LAST = new HashMap<>();
    private static final Map<UUID, Emotes.Playing> SEEN = new HashMap<>();

    public static void tick(Game game) {
        if (!game.hasPlayer()) { LAST.clear(); SEEN.clear(); return; }
        java.util.Set<UUID> alive = new java.util.HashSet<>();
        float loop = CosmeticModel.FRAMES / (float) CosmeticModel.FPS;
        for (Map.Entry<UUID, Emotes.Playing> e : Emotes.playingAll()) {
            UUID who = e.getKey();
            Emotes.Playing p = e.getValue();
            alive.add(who);
            float now = (System.currentTimeMillis() - p.start) / 1000f;
            if (SEEN.get(who) != p) { // nowa emotka – emotki innych mogły zacząć się wcześniej
                SEEN.put(who, p);
                LAST.put(who, new float[]{now > 0.3f ? now : -0.001f});
                if (now > 0.3f) continue;
            }
            float[] last = LAST.get(who);
            float prev = last[0];
            last[0] = now;
            if (!enabled || volume <= 0) continue;
            Track tr = track(p.id);
            if (tr == null) continue;
            for (Cue c : tr.cues) {
                // każda pętla: czasy c.t, c.t + loop, c.t + 2*loop…
                int kFrom = (int) Math.floor((prev - c.t) / loop) + 1, kTo = (int) Math.floor((now - c.t) / loop);
                if (kFrom < 0) kFrom = 0;
                if (tr.once) kTo = Math.min(kTo, 0);
                if (kTo >= kFrom && kTo - kFrom < 3) {
                    try { game.playSoundAt(who, c.id, c.vol * volume / 100f, c.pitch); } catch (Throwable ignored) {}
                }
            }
        }
        LAST.keySet().retainAll(alive);
        SEEN.keySet().retainAll(alive);
    }
}
