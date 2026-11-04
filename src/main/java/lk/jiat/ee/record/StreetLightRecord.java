package lk.jiat.ee.record;

public record StreetLightRecord(
        String poleId,
        String street,
        String operationalStatus,
        String model,
        double wattage,
        String bulbType,
        String sharedHashCode
) {}
