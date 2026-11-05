package lk.jiat.ee.policies;

public class RuleParser {

    public static PolicyExpression parse(String dslExpression) {
        if (dslExpression.contains(" AND ")) {
            String[] parts = dslExpression.split(" AND ");
            PolicyExpression expr1 = parseSingle(parts[0].trim());
            PolicyExpression expr2 = parseSingle(parts[1].trim());
            return new AndExpression(expr1, expr2);
        }
        return parseSingle(dslExpression);
    }

    private static PolicyExpression parseSingle(String rulePart) {
        String[] tokens = rulePart.split(":");
        String key = tokens[0].trim();
        String val = tokens[1].trim();

        switch (key) {
            case "ZONE":
                return new ZoneExpression(val);
            case "NOISE":
                return new NoiceExceededExpression(Integer.parseInt(val));
            case "SPEED":
                return new SpeedExceedExpression(Integer.parseInt(val));
            case "AQI":
                return new AqiExceedExpression(Integer.parseInt(val));
            case "BIN_LEVEL":
                return new BinLevelExceedExpression(Integer.parseInt(val));
            case "PH_LEVEL":
                return new PhLevelExceedExpression(Double.parseDouble(val));
            default:
                throw new IllegalArgumentException("Unknown DSL key: " + key);
        }
    }
}
