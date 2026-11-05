package lk.jiat.ee.policies;

public interface PolicyExpression {
    boolean interpret(PolicyContext pc);
}
