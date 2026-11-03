package lk.jiat.ee.governance;

import lk.jiat.ee.util.ComplaintLogger;

public class CityManager extends ComplaintHandler {

    @Override
    public void handle(Resident resident) {
        IssueType issueType = resident.getIssueCategory();

        switch (issueType) {
            case MAJOR_GRID_FAILURE, PUBLIC_SAFETY_HAZARD ->
            {
                ComplaintLogger.addLog("[City Manager] Handled complaint from " + resident.getName() +
                        " regarding " + issueType + " at " + resident.getLocation());
            }
            default -> {
                ComplaintLogger.addLog("[City Manager] Issue '" + issueType + "' exceeds local scope. Escalating to Zone Supervisor...");

                if (this.getComplaintHandler() != null) {
                    this.getComplaintHandler().handle(resident);
                } else {
                    ComplaintLogger.addLog("[Error] No higher authority found to handle this complaint.");
                }
            }
        }
    }
}
