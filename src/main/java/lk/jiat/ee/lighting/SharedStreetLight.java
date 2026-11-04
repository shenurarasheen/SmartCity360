package lk.jiat.ee.lighting;

public class SharedStreetLight {
    private String model;
    private double wattage;
    private String bulbType;

    public SharedStreetLight(String model, double wattage, String bulbType) {
        this.model = model;
        this.wattage = wattage;
        this.bulbType = bulbType;
    }

    public String getModel() {
        return model;
    }

    public double getWattage() {
        return wattage;
    }

    public String getBulbType() {
        return bulbType;
    }
}
