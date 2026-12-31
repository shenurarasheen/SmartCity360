package lk.jiat.ee.record;

public record PolicyRuleRecord(
        String ruleId,
        String ruleName,
        String dslExpression
) {}
