package lk.jiat.ee.service;

import lk.jiat.ee.record.StreetLightRecord;
import lk.jiat.ee.lighting.UniqueStreetLight;
import lk.jiat.ee.util.LightLogger;

import java.util.ArrayList;
import java.util.List;

public class StreetLightService {

    private List<UniqueStreetLight> streetLightList;

    public StreetLightService() {
        UniqueStreetLight light1 = new UniqueStreetLight("Model-A", 100, "LED", "POL-COL-MAIN-001", "Main Street", "ON");
        UniqueStreetLight light2 = new UniqueStreetLight("Model-B", 150, "Halogen", "POL-COL-MAIN-002", "Park Avenue", "OFF");
        UniqueStreetLight light3 = new UniqueStreetLight("Model-C", 200, "Fluorescent", "POL-COL-MAIN-003", "Broadway", "DIMMED (50%)");
        UniqueStreetLight light4 = new UniqueStreetLight("Model-A", 120, "LED", "POL-COL-MAIN-004", "Elm Street", "ON");
        UniqueStreetLight light5 = new UniqueStreetLight("Model-B", 180, "Halogen", "POL-COL-MAIN-005", "5th Avenue", "OFF");
        UniqueStreetLight light6 = new UniqueStreetLight("Model-C", 250, "Fluorescent", "POL-COL-MAIN-006", "Oak Street", "DIMMED (50%)");

        this.streetLightList = new ArrayList<>(List.of(light1, light2, light3, light4, light5, light6));
    }

    public List<StreetLightRecord> getAllStreetLights() {

        return streetLightList.stream().map(l -> new StreetLightRecord(
                l.getPoleId(),
                l.getStreet(),
                l.getOperationalStatus(),
                l.getSharedStreetLight().getModel(),
                l.getSharedStreetLight().getWattage(),
                l.getSharedStreetLight().getBulbType(),
                l.getSharedStreetLight().toString().substring(l.getSharedStreetLight().toString().indexOf("@") + 1)
        )).toList();
    }

    public StreetLightRecord addStreetLight(StreetLightRecord record) {
        UniqueStreetLight light = new UniqueStreetLight(
                record.model(),
                record.wattage(),
                record.bulbType(),
                record.poleId(),
                record.street(),
                record.operationalStatus()
        );
        streetLightList.add(light);
        return record;
    }

    public List<String> getLightLogs() {
        return LightLogger.getLogs();
    }
}
