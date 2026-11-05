package lk.jiat.ee.policies;

public class SpeedExceedExpression implements PolicyExpression {
    private int threshold;

    public SpeedExceedExpression(int threshold) {
        this.threshold = threshold;
    }

    @Override
    public boolean interpret(PolicyContext pc) {
        return pc.getNoiceLevel() > threshold;
    }
}
