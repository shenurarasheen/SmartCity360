package lk.jiat.ee.service;

import lk.jiat.ee.policies.*;
import lk.jiat.ee.record.PolicyRecord;
import lk.jiat.ee.record.PolicyRuleRecord;

import java.util.ArrayList;
import java.util.List;

public class PolicyService {

    private List<PolicyRuleRecord> policyRuleRecords;

    public PolicyService() {
        policyRuleRecords = new ArrayList<>(List.of(
                new PolicyRuleRecord("RULE-001", "Residential Night Noise Limit", "ZONE:Residential AND NOISE:50"),
                new PolicyRuleRecord("RULE-002", "School Zone Speed Limit", "ZONE:School AND SPEED:40"),
                new PolicyRuleRecord("RULE-003", "Industrial Air Quality Check", "ZONE:Industrial AND AQI:150"),
                new PolicyRuleRecord("RULE-005", "Commercial Public Bin Overflow", "ZONE:Commercial AND BIN_LEVEL:85"),
                new PolicyRuleRecord("RULE-006", "Reservoir Water pH Safety", "ZONE:Reservoir AND PH_LEVEL:8")
        ));
    }

    public List<PolicyRecord> getPolicyLog(String zone, int currentHour, int noiceLevel, int speed, int aqi, int binLevel, double phLevel) {
        List<PolicyRecord> recordList = new ArrayList<>();

        PolicyContext context = new PolicyContext(zone, currentHour, noiceLevel, speed, aqi, binLevel, phLevel);

        for (PolicyRuleRecord record : policyRuleRecords) {
            PolicyExpression expression = RuleParser.parse(record.dslExpression());

            boolean isViolated = expression.interpret(context);

            if (isViolated) {
                recordList.add(new PolicyRecord(
                        record.ruleId(),
                        record.ruleName(),
                        record.dslExpression(),
                        currentHour,
                        isViolated
                ));
            }

        }
        return recordList;
    }

    public PolicyRuleRecord addPolicyRule(PolicyRuleRecord policyRuleRecord) {
        policyRuleRecords.add(policyRuleRecord);
        return policyRuleRecord;
    }

    public List<PolicyRuleRecord> getPolicyRuleRecords() {
        return policyRuleRecords;
    }
}
