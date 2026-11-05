package lk.jiat.ee.policies;

public class PhLevelExceedExpression implements PolicyExpression {
    private double threshold;

    public PhLevelExceedExpression(double threshold) {
        this.threshold = threshold;
    }

    @Override
    public boolean interpret(PolicyContext pc) {
        return pc.getNoiceLevel() > threshold;
    }
}
