package lk.jiat.ee.governance;

public class Resident {
    private String name;
    private String location;
    private IssueType issueCategory;
    private String complaint;

    public Resident(String name, String location, IssueType issueCategory, String complaint) {
        this.name = name;
        this.location = location;
        this.issueCategory = issueCategory;
        this.complaint = complaint;
    }

    public String getName() {
        return name;
    }

    public String getLocation() {
        return location;
    }

    public IssueType getIssueCategory() {
        return issueCategory;
    }

    public String getComplaint() {
        return complaint;
    }
}
