package lk.jiat.ee.governance;

import lk.jiat.ee.util.ComplaintLogger;

public class Supervisor extends ComplaintHandler {

    @Override
    public void handle(Resident resident) {
        IssueType issueType = resident.getIssueCategory();

        switch (issueType) {
            case WATER_SUPPLY_LEAK, TRAFFIC_SIGNAL_MALFUNCTION,PARK_FACILITY_DAMAGE ->
            {
                ComplaintLogger.addLog("[Supervisor] Handled complaint from " + resident.getName() +
                        " regarding " + issueType + " at " + resident.getLocation());
            }
            default -> {
                ComplaintLogger.addLog("[Supervisor] Issue '" + issueType + "' exceeds local scope. Escalating to Zone Supervisor...");

                if (this.getComplaintHandler() != null) {
                    this.getComplaintHandler().handle(resident);
                } else {
                    ComplaintLogger.addLog("[Error] No higher authority found to handle this complaint.");
                }
            }
        }
    }
}
