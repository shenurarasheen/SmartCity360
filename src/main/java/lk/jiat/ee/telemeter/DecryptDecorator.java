package lk.jiat.ee.telemeter;

public class DecryptDecorator extends DataStreamDecorator {

    public DecryptDecorator(DataStream wrappedStream) {
        super(wrappedStream);
    }

    @Override
    public String writeData() {
        String data = wrappedStream.writeData();
        System.out.println("[Decryption] Decrypted payload.");
        if (data.startsWith("ENC(") && data.endsWith(")")) {
            return data.substring(4, data.length() - 1);
        }
        return data;
    }

    @Override
    public String readData() {
        return writeData();
    }
}
