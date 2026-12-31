package dev.oneonly.voidclient.core;

import java.util.Locale;

/**
 * Kalkulator w grze (menu → Kalkulator): + − × ÷ ^ %, nawiasy, sqrt, przecinek albo kropka.
 * Do tego przeliczniki pod Minecrafta: stacki, shulkery, Nether ↔ Overworld.
 */
public final class Calc {
    private Calc() {}

    private static String src;
    private static int pos;

    /** Wynik albo NaN, gdy wyrażenie jest niepoprawne / niepełne. */
    public static double eval(String expr) {
        if (expr == null) return Double.NaN;
        src = expr.replace(',', '.').replace('×', '*').replace('x', '*').replace('÷', '/').replace(':', '/').replace(" ", "").toLowerCase(Locale.ROOT);
        pos = 0;
        if (src.isEmpty()) return Double.NaN;
        try {
            double v = sum();
            return pos == src.length() ? v : Double.NaN;
        } catch (RuntimeException e) {
            return Double.NaN;
        }
    }

    private static boolean eat(char c) {
        if (pos < src.length() && src.charAt(pos) == c) { pos++; return true; }
        return false;
    }

    private static double sum() {
        double v = product();
        while (true) {
            if (eat('+')) v += product();
            else if (eat('-')) v -= product();
            else return v;
        }
    }

    private static double product() {
        double v = power();
        while (true) {
            if (eat('*')) v *= power();
            else if (eat('/')) v /= power();
            else if (eat('%')) v %= power();
            else return v;
        }
    }

    private static double power() {
        double b = unary();
        return eat('^') ? Math.pow(b, power()) : b;
    }

    private static double unary() {
        if (eat('-')) return -unary();
        if (eat('+')) return unary();
        if (src.startsWith("sqrt", pos)) { pos += 4; return Math.sqrt(unary()); }
        if (src.startsWith("pi", pos)) { pos += 2; return Math.PI; }
        if (eat('(')) {
            double v = sum();
            if (!eat(')')) throw new IllegalStateException();
            return v;
        }
        int start = pos;
        while (pos < src.length() && (Character.isDigit(src.charAt(pos)) || src.charAt(pos) == '.')) pos++;
        if (start == pos) throw new IllegalStateException();
        double v = Double.parseDouble(src.substring(start, pos));
        if (pos < src.length() && src.charAt(pos) == 'k') { pos++; v *= 1000; } // 5k = 5000
        return v;
    }

    /** Liczba ładnie: bez „.0”, maks. 4 miejsca po przecinku, z odstępami tysięcy. */
    public static String fmt(double v) {
        if (Double.isNaN(v)) return "–";
        if (Double.isInfinite(v)) return "∞";
        if (Math.abs(v - Math.rint(v)) < 1e-9 && Math.abs(v) < 1e15) return String.format(Locale.ROOT, "%,d", (long) Math.rint(v)).replace(',', ' ');
        String s = String.format(Locale.ROOT, "%.4f", v);
        s = s.replaceAll("0+$", "").replaceAll("\\.$", "");
        return s.replace('.', ',');
    }

    /** „1000” → „15 stacków + 40”. */
    public static String stacks(long n, int per) {
        if (n <= 0) return "0";
        long st = n / per, r = n % per;
        String s = st == 0 ? "" : st + (st == 1 ? " stack" : st % 10 >= 2 && st % 10 <= 4 && (st % 100 < 10 || st % 100 >= 20) ? " stacki" : " stacków");
        return r == 0 ? s : s.isEmpty() ? r + " szt." : s + " + " + r;
    }
}
