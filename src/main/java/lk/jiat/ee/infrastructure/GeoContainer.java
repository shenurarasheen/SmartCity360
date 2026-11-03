package lk.jiat.ee.infrastructure;

import lk.jiat.ee.util.PowerLogger;

import java.util.ArrayList;
import java.util.List;

public class GeoContainer implements GeoNode {

    private String nodeName;
    private String zoneId;
    private String zoneType;
    private boolean isPoweredOn = true;
    private List<GeoNode> geoNodes = new ArrayList<>();

    public GeoContainer(String nodeName, String zoneId, String zoneType) {
        this.nodeName = nodeName;
        this.zoneId = zoneId;
        this.zoneType = zoneType;
    }

    public void addGeoNode(GeoNode geoNode) {
        geoNodes.add(geoNode);
    }

    public void removeGeoNode(GeoNode geoNode) {
        geoNodes.remove(geoNode);
    }

    @Override
    public double getTotalEnergyConsumption() {
        double totalConsumption = 0.0;
        for (GeoNode geoNode: geoNodes) {
            totalConsumption += geoNode.getTotalEnergyConsumption();
        }
        return totalConsumption;
    }

    @Override
    public void shutdownPower() {
        this.isPoweredOn = false;
        PowerLogger.addLog("--> [Geo Zone Offline] Power successfully cut off for: " + this.nodeName + " (ID: " + this.zoneId + ", TYPE: " + this.zoneType +")");
        for (GeoNode geoNode: geoNodes) {
            geoNode.shutdownPower();
        }
    }

    @Override
    public String displayDetails() {
        StringBuilder sb = new StringBuilder();
        sb.append("<li class='folder'><strong>📁 ").append(this.nodeName).append("</strong>").append(" - (" +  this.zoneId + ")");
        sb.append("<ul>");
        for (GeoNode node : geoNodes) {
            sb.append(node.displayDetails());
        }
        sb.append("</ul>");
        sb.append("</li>");
        return sb.toString();
    }
}
