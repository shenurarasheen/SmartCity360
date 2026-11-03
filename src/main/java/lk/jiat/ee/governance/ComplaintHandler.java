package lk.jiat.ee.governance;

public abstract class ComplaintHandler {
    private ComplaintHandler complaintHandler;

    public void setComplaintHandler(ComplaintHandler complaintHandler) {
        this.complaintHandler = complaintHandler;
    }

    public ComplaintHandler getComplaintHandler() {
        return complaintHandler;
    }

    public abstract void handle(Resident resident);
}
