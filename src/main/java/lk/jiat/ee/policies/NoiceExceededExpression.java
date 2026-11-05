package lk.jiat.ee.policies;

public class NoiceExceededExpression implements PolicyExpression {
    private int threshold;

    public NoiceExceededExpression(int threshold) {
        this.threshold = threshold;
    }

    @Override
    public boolean interpret(PolicyContext pc) {
        return pc.getNoiceLevel() > threshold;
    }
}
