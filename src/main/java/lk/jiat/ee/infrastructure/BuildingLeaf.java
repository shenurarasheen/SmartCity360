package lk.jiat.ee.infrastructure;

import lk.jiat.ee.util.PowerLogger;

public class BuildingLeaf implements GeoNode {

    private String nodeName;
    private double consumption;
    private String zoneId;
    private String zoneType;
    private boolean isPoweredOn = true;

    public BuildingLeaf(String nodeName, double consumption, String zoneId, String zoneType) {
        this.nodeName = nodeName;
        this.consumption = consumption;
        this.zoneId = zoneId;
        this.zoneType = zoneType;
    }

    @Override
    public double getTotalEnergyConsumption() {
        return this.isPoweredOn ? this.consumption : 0.0;
    }

    @Override
    public void shutdownPower() {
        this.isPoweredOn = false;
        this.consumption = 0.0;
        PowerLogger.addLog("--> [Building Offline] Power successfully cut off for: " + this.nodeName + " (ID: " + this.zoneId + ", TYPE: " + this.zoneType +")");
    }

    @Override
    public String displayDetails() {
        return "<li class='file'>🏢 " + this.nodeName + " <span class='badge bg-info'>" + " - " + this.consumption + " kWh</span></li>";
    }
}
