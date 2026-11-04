package lk.jiat.ee.lighting;

import java.util.HashMap;
import java.util.Map;

public class SharedStreetLightPool {
    private static Map<String, SharedStreetLight> streetLightPool = new HashMap<>();

    public static SharedStreetLight getSharedStreetLight(String model, double wattage, String bulbType) {
        if (streetLightPool.containsKey(model)) {
            return streetLightPool.get(model);
        } else {
            SharedStreetLight street = new SharedStreetLight(model, wattage, bulbType);
            streetLightPool.put(model, street);
            return street;
        }
    }
}
