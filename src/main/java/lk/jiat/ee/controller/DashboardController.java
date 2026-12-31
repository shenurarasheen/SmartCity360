package lk.jiat.ee.controller;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.util.Map;

@WebServlet("/dashboard/*")
public class DashboardController extends HttpServlet {

    private record Page(String view, String title, String subtitle) {}

    private static final Map<String, Page> PAGES = Map.of(
            "telemeter", new Page("telemeter", "Telemeter",
                    "Secure data-stream pipeline: encrypt, compress and authenticate meter payloads."),
            "infrastructure", new Page("infrastructure", "Infrastructure",
                    "City > district > street zone hierarchy with live energy load and power control."),
            "governance", new Page("governance", "Governance",
                    "Resident complaint intake and automatic escalation across the city hierarchy."),
            "lightning", new Page("lightning", "Lightning",
                    "Street-light inventory, operational status and shared fixture models."),
            "policies", new Page("policies", "Policies",
                    "Rule catalogue and policy-violation evaluation against live sensor readings.")
    );

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String path = req.getPathInfo();
        String key = path == null ? "" : path.replaceAll("^/+|/+$", "");

        if (key.isEmpty()) {
            resp.sendRedirect(req.getContextPath() + "/dashboard/telemeter");
            return;
        }

        Page page = PAGES.get(key);
        if (page == null) {
            resp.sendError(HttpServletResponse.SC_NOT_FOUND, "Unknown dashboard page: " + key);
            return;
        }

        req.setAttribute("activePage", key);
        req.setAttribute("pageTitle", page.title());
        req.setAttribute("pageSubtitle", page.subtitle());
        req.getRequestDispatcher("/WEB-INF/views/" + page.view() + ".jsp").forward(req, resp);
    }
}
