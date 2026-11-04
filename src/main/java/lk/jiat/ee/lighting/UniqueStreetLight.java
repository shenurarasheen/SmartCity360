package lk.jiat.ee.lighting;

import lk.jiat.ee.util.LightLogger;

public class UniqueStreetLight implements StreetLight{
    private String poleId; //POL-COL-MAIN-001
    private String street;
    private String operationalStatus; //ON, OFF, DIMMED (50%)

    private SharedStreetLight sharedStreetLight;

    public UniqueStreetLight(String model, double wattage, String bulbType, String poleId, String street, String operationalStatus) {
        this.poleId = poleId;
        this.street = street;
        this.operationalStatus = operationalStatus;
        this.sharedStreetLight = SharedStreetLightPool.getSharedStreetLight(model, wattage, bulbType);
    }

    public String getPoleId() {
        return poleId;
    }

    public String getStreet() {
        return street;
    }

    public String getOperationalStatus() {
        return operationalStatus;
    }

    public SharedStreetLight getSharedStreetLight() {
        return sharedStreetLight;
    }

    @Override
    public String displayStatus() {
        LightLogger.addLog("Pole Id: " + poleId + " Street: " + street + " status: " + operationalStatus);
        return String.format("Pole [%s] at %s | Model: %s (%.0fW) | Status: %s",
                poleId,
                street,
                sharedStreetLight.getModel(),
                sharedStreetLight.getWattage(),
                operationalStatus
        );
    }
}
