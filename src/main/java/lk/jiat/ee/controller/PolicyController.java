package lk.jiat.ee.controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lk.jiat.ee.record.PolicyRecord;
import lk.jiat.ee.record.PolicyRuleRecord;
import lk.jiat.ee.service.PolicyService;
import lk.jiat.ee.util.ValidationResult;

import java.io.IOException;
import java.util.List;

@WebServlet("/policy/*")
public class PolicyController extends HttpServlet {
    private PolicyService policyService = new PolicyService();
    private Gson gson = new Gson();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        List<PolicyRuleRecord> policyRuleRecord = policyService.getPolicyRuleRecords();
        resp.getWriter().write(gson.toJson(policyRuleRecord));
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {

        String pathInfo = req.getPathInfo();

        if (pathInfo == null || pathInfo.equals("/")) {
            resp.getWriter().write("Welcome to the Policy Management System");
            return;
        }

        switch (pathInfo) {
            case "/log" -> getViolations(req, resp);
            case "/add" -> addPolicyRule(req, resp);
        }

    }

    private void getViolations(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        JsonObject jsonObject = gson.fromJson(req.getReader(), JsonObject.class);

        String zone = jsonObject.get("zone").getAsString();
        int currentHour = jsonObject.get("currentHour").getAsInt();
        int noiceLevel = jsonObject.get("noiceLevel").getAsInt();
        int speed = jsonObject.get("speed").getAsInt();
        int aqi = jsonObject.get("aqi").getAsInt();
        int binLevel = jsonObject.get("binLevel").getAsInt();
        double phLevel = jsonObject.get("phLevel").getAsDouble();

        ValidationResult validationResult = validate(zone, currentHour, noiceLevel, speed, aqi, binLevel, phLevel);
        if (!validationResult.isValid()) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write(validationResult.getErrorMessage());
            return;
        }

        List<PolicyRecord> policyRecord = this.policyService.getPolicyLog(zone, currentHour, noiceLevel, speed, aqi, binLevel, phLevel);
        resp.getWriter().write(gson.toJson(policyRecord));
    }

    private void addPolicyRule(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        JsonObject jsonObject = gson.fromJson(req.getReader(), JsonObject.class);

        String ruleId =  jsonObject.get("ruleId").getAsString();
        String ruleName = jsonObject.get("ruleName").getAsString();
        String dslExpression = jsonObject.get("dslExpression").getAsString();

        ValidationResult result = validatePolicyFields(ruleId, ruleName, dslExpression);

        if (!result.isValid()) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write(result.getErrorMessage());
            return;
        }
        PolicyRuleRecord policy = this.policyService.addPolicyRule(new PolicyRuleRecord(ruleId, ruleName, dslExpression));
        resp.getWriter().write(gson.toJson(policy));
    }

    private ValidationResult validate(String zone, int currentHour, int noiceLevel, int speed, int aqi, int binLevel, double phLevel) {
        if (zone == null || zone.isEmpty()) {
            return new ValidationResult(false, "zone is empty");
        }
        if (currentHour < 0 || currentHour > 23) {
            return new ValidationResult(false, "currentHour is invalid");
        }
        if (noiceLevel < 0) {
            return new ValidationResult(false, "noiceLevel can't be negative");
        }
        if (speed < 0) {
            return new ValidationResult(false, "speed can't be negative");
        }
        if (aqi < 0) {
            return new ValidationResult(false, "aqi can't be negative");
        }
        if (binLevel < 0) {
            return new ValidationResult(false, "binLevel can't be negative");
        }
        if (phLevel < 0) {
            return new ValidationResult(false, "phLevel can't be negative");
        }
        return new ValidationResult(true, null);
    }

    private ValidationResult validatePolicyFields(String ruleId, String ruleName, String dslExpression) {
        if (ruleId == null || ruleId.isEmpty()) {
            return new ValidationResult(false, "ruleId is empty");
        }
        if (ruleName == null || ruleName.isEmpty()) {
            return new ValidationResult(false, "ruleName is empty");
        }
        if (dslExpression == null || dslExpression.isEmpty()) {
            return new ValidationResult(false, "dslExpression is empty");
        }
        if (!dslExpression.contains("AND")) {
            return new ValidationResult(false, "dslExpression must contain AND");
        }
        return new ValidationResult(true, null);
    }
}
