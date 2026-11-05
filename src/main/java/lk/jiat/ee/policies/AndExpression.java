package lk.jiat.ee.policies;

public class AndExpression implements PolicyExpression {
    private PolicyExpression exp1;
    private PolicyExpression exp2;

    public AndExpression(PolicyExpression exp1, PolicyExpression exp2) {
        this.exp1 = exp1;
        this.exp2 = exp2;
    }

    @Override
    public boolean interpret(PolicyContext pc) {
        return exp1.interpret(pc) && exp2.interpret(pc);
    }
}
