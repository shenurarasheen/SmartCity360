package lk.jiat.ee.governance;

import lk.jiat.ee.util.ComplaintLogger;

public class LocalStaff extends ComplaintHandler{

    @Override
    public void handle(Resident resident) {
        IssueType issueType = resident.getIssueCategory();

        switch (issueType) {
            case GARBAGE_COLLECTION_DELAY, STREET_LIGHT_OUTAGE ->
            {
                ComplaintLogger.addLog("[Local Staff] Handled complaint from " + resident.getName() +
                        " regarding " + issueType + " at " + resident.getLocation());
            }
            default -> {
                ComplaintLogger.addLog("[Local Staff] Issue '" + issueType + "' exceeds local scope. Escalating to Zone Supervisor...");

                if (this.getComplaintHandler() != null) {
                    this.getComplaintHandler().handle(resident);
                } else {
                    ComplaintLogger.addLog("[Error] No higher authority found to handle this complaint.");
                }
            }
        }
    }
}
