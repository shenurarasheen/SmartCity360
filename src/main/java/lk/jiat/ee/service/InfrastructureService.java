package lk.jiat.ee.service;

import lk.jiat.ee.infrastructure.BuildingLeaf;
import lk.jiat.ee.infrastructure.GeoContainer;
import lk.jiat.ee.infrastructure.GeoNode;
import lk.jiat.ee.util.PowerLogger;

import java.security.InvalidParameterException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public class InfrastructureService {

    private Map<String, GeoContainer> zoneMap = new HashMap<>();

    public InfrastructureService() {
        zoneMap.put("CITY-COL-00", new GeoContainer("Colombo City", "CITY-COL-00", "CITY"));
        zoneMap.put("DIST-COL-01", new GeoContainer("Colombo District", "DIST-COL-01", "DISTRICT"));
        zoneMap.put("STR-MAIN-01", new GeoContainer("Main Street Zone", "STR-MAIN-01", "STREET"));
        zoneMap.put("STR-PARK-02", new GeoContainer("Park Avenue Zone", "STR-PARK-02", "STREET"));

        attachGeoNodes();
    }

    public String displayZoneTree() {
        GeoContainer cityZone = zoneMap.get("CITY-COL-00");
        return cityZone.displayDetails();
    }

    public void addGeoNode(String zoneId, String nodeName, double consumption, String nodeType) {
        GeoContainer geoContainer = zoneMap.get(zoneId);
        if (geoContainer == null) {
            throw new InvalidParameterException("Invalid Zone ID: " + zoneId);
        }
        // here need to do the change
        String newZoneId = generateZoneId(nodeType);

        if (nodeType.equals("BUILDING")) {
            BuildingLeaf building = new BuildingLeaf(nodeName, consumption, newZoneId, nodeType);
            geoContainer.addGeoNode(building);
        } else {
            GeoContainer container = new GeoContainer(nodeName, newZoneId, nodeType);
            zoneMap.put(newZoneId, container);
            geoContainer.addGeoNode(container);
        }
    }

    public List<GeoContainer> retrieveContainerNodes() {
        return zoneMap.values().stream().toList();
    }

    public double getTotalEnergyConsumption(String zoneId) {
        GeoContainer geoContainer = zoneMap.get(zoneId);
        if (geoContainer == null) {
            throw new InvalidParameterException("Invalid Zone ID: " + zoneId);
        }
        return geoContainer.getTotalEnergyConsumption();
    }

    public void shutdownPower(String zoneId) {
        GeoContainer geoContainer = zoneMap.get(zoneId);
        if (geoContainer == null) {
            throw new InvalidParameterException("Invalid Zone ID: " + zoneId);
        }
        geoContainer.shutdownPower();

    }

    public List<String> getPowerLogs() {
        return PowerLogger.getLogs();
    }

    private void attachGeoNodes() {
        GeoContainer city = this.zoneMap.get("CITY-COL-00");
        GeoContainer district = this.zoneMap.get("DIST-COL-01");

        GeoContainer mainStreet = this.zoneMap.get("STR-MAIN-01");
        GeoContainer parkStreet = this.zoneMap.get("STR-PARK-02");

        GeoNode building1 = new BuildingLeaf("Central Tower A", 450.5, "STR-MAIN-01", "BUILDING");
        GeoNode building2 = new BuildingLeaf("Metro Plaza B", 320.0, "STR-MAIN-01", "BUILDING");
        GeoNode building3 = new BuildingLeaf("Tech Hub C", 610.2, "STR-COL-01", "BUILDING");
        GeoNode building4 = new BuildingLeaf("Grand Hotel D", 890.0, "STR-PARK-02", "BUILDING");
        GeoNode building5 = new BuildingLeaf("Civic Center E", 215.4, "STR-PARK-02", "BUILDING");
        GeoNode building6 = new BuildingLeaf("Municipal Office F", 530.1, "STR-MAIN-01", "BUILDING");

        mainStreet.addGeoNode(building1);
        mainStreet.addGeoNode(building2);
        mainStreet.addGeoNode(building3);
        mainStreet.addGeoNode(building4);

        parkStreet.addGeoNode(building5);
        parkStreet.addGeoNode(building6);

        district.addGeoNode(mainStreet);
        district.addGeoNode(parkStreet);

        city.addGeoNode(district);
    }

    private String generateZoneId(String nodeType) {
        String finalNum = String.valueOf(UUID.randomUUID()).substring(0,4);
        return switch (nodeType) {
            case "CITY" -> "CITY-COL-" + finalNum;
            case "DISTRICT" -> "DIST-COL-" + finalNum;
            default -> "STR-MAIN-" + finalNum;
        };
    }
}
