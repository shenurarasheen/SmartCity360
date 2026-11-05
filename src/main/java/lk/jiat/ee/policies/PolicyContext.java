package lk.jiat.ee.policies;

public class PolicyContext {
    private String zone;
    private int currentHour;
    private int noiceLevel;
    private int speed;
    private int aqi;
    private int binLevel;
    private double phLevel;

    public PolicyContext(String zone, int currentHour, int noiceLevel, int speed, int aqi, int binLevel, double phLevel) {
        this.zone = zone;
        this.currentHour = currentHour;
        this.noiceLevel = noiceLevel;
        this.speed = speed;
        this.aqi = aqi;
        this.binLevel = binLevel;
        this.phLevel = phLevel;
    }

    public String getZone() {
        return zone;
    }

    public int getCurrentHour() {
        return currentHour;
    }

    public int getNoiceLevel() {
        return noiceLevel;
    }
}
