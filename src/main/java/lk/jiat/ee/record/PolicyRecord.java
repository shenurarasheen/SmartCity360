package lk.jiat.ee.record;

public record PolicyRecord(
        String resultId,
        String resultName,
        String dslExpression,
        int currentHour,
        boolean isViolation
)
{}
