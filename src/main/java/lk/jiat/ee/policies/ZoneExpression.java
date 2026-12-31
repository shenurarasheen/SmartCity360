package lk.jiat.ee.policies;

public class ZoneExpression implements PolicyExpression {
    private String targetZone;

    public ZoneExpression(String targetZone) {
        this.targetZone = targetZone;
    }

    @Override
    public boolean interpret(PolicyContext pc) {
        return pc.getZone().equalsIgnoreCase(targetZone);
    }
}
