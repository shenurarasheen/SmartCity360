package lk.jiat.ee.telemeter;

public class AuthenticationDecorator extends DataStreamDecorator{
    private String authToken;

    public AuthenticationDecorator(DataStream dataStream, String authToken){
        super(dataStream);
        this.authToken = authToken;
    }

    @Override
    public String writeData() {
        if (authToken == null || authToken.trim().isEmpty()) {
            throw new SecurityException("[Authentication Error] Access Denied: Invalid or missing token.");
        }
        System.out.println("[Authentication] Token verified successfully.");
        String authenticatedPayload = "AUTH<" + authToken + ">{" + wrappedStream.writeData() + "}";

        return authenticatedPayload;
    }

    @Override
    public String readData() {
        System.out.println("[Authentication] Validating incoming data stream credentials.");

        return super.readData();
    }
}
