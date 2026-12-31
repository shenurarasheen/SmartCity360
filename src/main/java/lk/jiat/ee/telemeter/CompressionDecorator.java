package lk.jiat.ee.telemeter;

public class CompressionDecorator extends DataStreamDecorator {

    public CompressionDecorator(DataStream dataStream) {
        super(dataStream);
    }

    @Override
    public String writeData() {
        String compress = "ZIP[" + wrappedStream.writeData() + "]";
        System.out.println("[Compression] Compressed Payload");

        return compress;
    }

    @Override
    public String readData() {
//        String data = super.readData();
        System.out.println("[Decompression] Decompressed Payload");
        return wrappedStream.readData().replace("ZIP[", "").replace("]", "");
    }
}
