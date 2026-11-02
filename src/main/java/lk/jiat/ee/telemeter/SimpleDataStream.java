package lk.jiat.ee.telemeter;

public class SimpleDataStream implements DataStream {
    private String storedData;

    public SimpleDataStream(String storedData) {
        this.storedData = storedData;
    }

    @Override
    public String writeData() {
        System.out.println("[Raw Energy Meter] Writing data: " + storedData);
        return storedData;
    }

    @Override
    public String readData() {
        System.out.println("[Raw Energy Meter] Reading data: " + storedData);
        return storedData;
    }

    public void updateData(String data) {
        this.storedData = data;
    }
}
