package lk.jiat.ee.controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lk.jiat.ee.infrastructure.BuildingLeaf;
import lk.jiat.ee.infrastructure.GeoNode;
import lk.jiat.ee.service.InfrastructureService;

import java.io.IOException;
import java.util.List;

@WebServlet("/infra/*")
public class InfrastructureController extends HttpServlet {

    private InfrastructureService infrastructureService = new InfrastructureService();
    private Gson gson = new Gson();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String pathInfo = req.getPathInfo();

        if (pathInfo == null || pathInfo.equals("/")) {
            resp.getWriter().write("Welcome to the Telemeter Dashboard!");
            return;
        }

        switch (pathInfo) {
            case "/display" -> displayZoneTree(req, resp);
            case "/total-consumption" -> getTotalEnergyConsumption(req, resp);
            case "/shutdown" -> shutdownPower(req, resp);
            case "/logs" -> getPowerLogs(req, resp);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String pathInfo = req.getPathInfo();

        if (pathInfo == null || pathInfo.equals("/")) {
            resp.getWriter().write("Welcome to the Telemeter Dashboard!");
            return;
        }
        switch (pathInfo) {
            case "/add" -> addGeoNode(req, resp);
        }
    }

    public void displayZoneTree(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String zoneTree = infrastructureService.displayZoneTree();
        resp.setContentType("text/html;charset=utf-8");
        resp.getWriter().write(zoneTree);
    }

    public void addGeoNode(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        JsonObject jsonObject = gson.fromJson(req.getReader(), JsonObject.class);

        String includeZoneId = jsonObject.get("zoneId").getAsString();
        String geoZoneName = jsonObject.get("zoneName").getAsString();
        double consumption = jsonObject.get("consumption").getAsDouble();
        String geoNodeType = jsonObject.get("nodeType").getAsString();

        infrastructureService.addGeoNode(includeZoneId, geoZoneName, consumption, geoNodeType);
        String zoneTree = infrastructureService.displayZoneTree();
        resp.setContentType("text/html;charset=utf-8");
        resp.getWriter().write(zoneTree);
    }

    public void getTotalEnergyConsumption(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String zoneId = req.getParameter("zId");
        double consumption = infrastructureService.getTotalEnergyConsumption(zoneId);
        resp.getWriter().write(String.valueOf(consumption));
    }

    public void shutdownPower(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String zoneId = req.getParameter("zId");
        infrastructureService.shutdownPower(zoneId);

        String zoneTree = infrastructureService.displayZoneTree();
        resp.setContentType("text/html;charset=utf-8");
        resp.getWriter().write(zoneTree);
    }

    public void getPowerLogs(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        List<String> logs = infrastructureService.getPowerLogs();
        resp.getWriter().write(gson.toJson(logs));
    }
}
