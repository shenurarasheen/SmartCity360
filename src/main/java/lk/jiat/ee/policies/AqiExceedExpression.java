package lk.jiat.ee.policies;

public class AqiExceedExpression implements PolicyExpression{
    private int threshold;

    public AqiExceedExpression(int threshold) {
        this.threshold = threshold;
    }

    @Override
    public boolean interpret(PolicyContext pc) {
        return pc.getNoiceLevel() > threshold;
    }
}
