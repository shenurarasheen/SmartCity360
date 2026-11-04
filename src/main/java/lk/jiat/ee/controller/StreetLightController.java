package lk.jiat.ee.controller;

import com.google.gson.Gson;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lk.jiat.ee.record.StreetLightRecord;
import lk.jiat.ee.service.StreetLightService;
import lk.jiat.ee.util.ValidationResult;

import java.io.IOException;
import java.util.List;

@WebServlet("/lights/*")
public class StreetLightController extends HttpServlet {
    private StreetLightService streetLightService = new StreetLightService();
    private Gson gson = new Gson();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String pathInfo = req.getPathInfo();

        if (pathInfo == null || pathInfo.equals("/")) {
            resp.getWriter().write("Welcome to Street Light Dashboard");
            return;
        }
        switch (pathInfo) {
            case "/all" -> getAllLightDetails(req, resp);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String pathInfo = req.getPathInfo();

        if (pathInfo == null || pathInfo.equals("/")) {
            resp.getWriter().write("Welcome to Street Light Dashboard");
            return;
        }
        switch (pathInfo) {
            case "/add" -> addLight(req, resp);
        }
    }

    public void getAllLightDetails(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        List<StreetLightRecord> lightRecords = this.streetLightService.getAllStreetLights();
        resp.setStatus(200);
        resp.getWriter().write(gson.toJson(lightRecords));
    }

    public void addLight(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        StreetLightRecord lightRecord = gson.fromJson(req.getReader(), StreetLightRecord.class);

        if (lightRecord == null) {
            resp.setStatus(400);
            resp.getWriter().write("Invalid request");
            return;
        }

        ValidationResult validationResult = isValidateRecord(lightRecord);
        if (!validationResult.isValid()) {
            resp.setStatus(400);
            resp.getWriter().write("Invalid request: " + validationResult.getErrorMessage());
            return;
        }

        StreetLightRecord strLightRecord = this.streetLightService.addStreetLight(lightRecord);
        resp.getWriter().write(gson.toJson(strLightRecord));
    }

    private ValidationResult isValidateRecord(StreetLightRecord record) {
        String poleId = record.poleId();
        String street = record.street();
        String operationalStatus = record.operationalStatus();
        String model = record.model();
        double wattage = record.wattage();
        String bulbType = record.bulbType();

        if (poleId == null || poleId.equals("")) {
            return new ValidationResult(false, "Pole ID is required");
        }
        if (street == null || street.equals("")) {
            return new ValidationResult(false, "Street is required");
        }
        if (operationalStatus == null || operationalStatus.equals("")) {
            return new ValidationResult(false, "Operational Status is required");
        }
        if (model == null || model.equals("")) {
            return new ValidationResult(false, "Model is required");
        }
        if (wattage <= 0) {
            return new ValidationResult(false, "Wattage must be greater than 0");
        }
        if (bulbType == null) {
            return new ValidationResult(false, "BulbType is required");
        }

        return new ValidationResult(true, null);
    }

    public List<String> getLightLogs() {
        return this.streetLightService.getLightLogs();
    }
}
