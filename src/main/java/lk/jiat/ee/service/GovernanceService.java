package lk.jiat.ee.service;

import com.google.gson.Gson;
import lk.jiat.ee.governance.*;
import lk.jiat.ee.util.ComplaintLogger;

import java.util.List;

public class GovernanceService {
    private LocalStaff localStaff;
    private Supervisor supervisor;
    private CityManager cityManager;

    public GovernanceService() {
        this.localStaff = new LocalStaff();
        this.supervisor = new Supervisor();
        this.cityManager = new CityManager();

        localStaff.setComplaintHandler(supervisor);
        supervisor.setComplaintHandler(cityManager);
    }

    public List<String> makeComplaint(String name, String location, IssueType issueType, String complaint) {
        Resident resident = new Resident(name, location, issueType, complaint);
        localStaff.handle(resident);

        return ComplaintLogger.getLogs();
    }
}
