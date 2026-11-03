package lk.jiat.ee.util;

import java.util.ArrayList;
import java.util.List;

public class PowerLogger {
    private static List<String> logs = new ArrayList<>();

    public static void addLog(String message) {
        logs.add(message);
        System.out.println(message);
    }

    public static List<String> getLogs() {
        return logs;
    }
}
