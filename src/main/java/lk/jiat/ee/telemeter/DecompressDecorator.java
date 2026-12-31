package lk.jiat.ee.telemeter;

public class DecompressDecorator extends DataStreamDecorator {
    public DecompressDecorator(DataStream wrappedStream) {
        super(wrappedStream);
    }

    @Override
    public String writeData() {
        String data = wrappedStream.writeData();
        System.out.println("[Decompression] Decompressed payload.");
        if (data.startsWith("ZIP[") && data.endsWith("]")) {
            return data.substring(4, data.length() - 1);
        }
        return data; // nothing to decompress at the outer layer
    }

    @Override
    public String readData() {
        return writeData();
    }
}
