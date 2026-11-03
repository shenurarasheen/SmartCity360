package lk.jiat.ee.controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.ws.rs.NotFoundException;
import lk.jiat.ee.governance.IssueType;
import lk.jiat.ee.service.GovernanceService;

import java.io.IOException;
import java.util.List;

@WebServlet("/govern/*")
public class GovernanceController extends HttpServlet {
    private GovernanceService governanceService = new GovernanceService();
    private Gson gson = new Gson();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String pathInfo = req.getPathInfo();

        if (pathInfo == null || pathInfo.equals("/")) {
            resp.getWriter().write("Welcome to the Governance Dashboard!");
            return;
        }

        switch (pathInfo) {
            case "/complain" -> handleComplaint(req, resp);
            default -> throw new NotFoundException("Path not found!");
        }
    }

    private void handleComplaint(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        JsonObject jsonObject = gson.fromJson(req.getReader(), JsonObject.class);

        String residentName = jsonObject.get("name").getAsString();
        String location = jsonObject.get("location").getAsString();
        String complaintType = jsonObject.get("issueType").getAsString();
        String complaint = jsonObject.get("complaint").getAsString();

        IssueType issueType;
        try {
            issueType = IssueType.valueOf(complaintType.toUpperCase());
        } catch (Exception e) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write("Invalid complaint type: " + complaintType);
            return;
        }

        List<String> complaintLogs = this.governanceService.makeComplaint(residentName, location, issueType, complaint);
        resp.getWriter().write(gson.toJson(complaintLogs));
    }
}
