package lk.jiat.ee.policies;

public class BinLevelExceedExpression implements PolicyExpression {
    private int threshold;

    public BinLevelExceedExpression(int threshold) {
        this.threshold = threshold;
    }

    @Override
    public boolean interpret(PolicyContext pc) {
        return pc.getNoiceLevel() > threshold;
    }
}
