package lk.jiat.ee.service;

import jdk.jfr.DataAmount;
import lk.jiat.ee.telemeter.*;

public class TelemeterService {

    SimpleDataStream simpleDataStream;
    private DataStream currentStream;

    public TelemeterService() {
        this.simpleDataStream = new SimpleDataStream("My name is Shenura.");
        this.currentStream = simpleDataStream;
    }

    // ---- methods for encryption ---------------------------------------
    public String encryptData() {
        currentStream = new EncryptionDecorator(currentStream);
        String encryptedData = currentStream.writeData();
        //simpleDataStream.updateData(encryptedData);
        return encryptedData;
    }

    public String decryptData() {
        currentStream = new EncryptionDecorator(currentStream);

        return currentStream.readData();
    }

    // ---- methods for compression --------------------------------------
    public String compressData() {
        currentStream = new CompressionDecorator(currentStream);
        String compressedData = currentStream.writeData();
        //simpleDataStream.updateData(compressedData);
        return compressedData;
    }

    public String decompressData() {
        currentStream = new CompressionDecorator(currentStream);

        return currentStream.readData();
    }

    // ---- methods for authentication ------------------------------------
    public String saveData(String token) {
        currentStream = new AuthenticationDecorator(currentStream, token);
        String authData = currentStream.writeData();
        //simpleDataStream.updateData(authData);
        return authData;
    }
}
