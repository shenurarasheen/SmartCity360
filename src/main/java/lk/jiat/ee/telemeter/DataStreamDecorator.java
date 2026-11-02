package lk.jiat.ee.telemeter;

public abstract class DataStreamDecorator implements DataStream {
    protected DataStream wrappedStream;

    public DataStreamDecorator(DataStream wrappedStream) {
        this.wrappedStream = wrappedStream;
    }

    @Override
    public String writeData() {
        return this.wrappedStream.writeData();
    }

    @Override
    public String readData() {
        return this.wrappedStream.readData();
    }
}
