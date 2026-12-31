package lk.jiat.ee.telemeter;

public class EncryptionDecorator extends DataStreamDecorator {

    public EncryptionDecorator(DataStream wrappedStream) {
        super(wrappedStream);
    }

    @Override
    public String writeData() {
        String encrypt = "ENC(" + wrappedStream.writeData() + ")";
        System.out.println("[Encryption] Encrypted payload.");
        return encrypt;
    }

    @Override
    public String readData() {
        //String data = super.readData();
        System.out.println("[Encryption] Decrypted payload.");
        return wrappedStream.readData().replace("ENC(", "").replace(")", "");
    }
}
