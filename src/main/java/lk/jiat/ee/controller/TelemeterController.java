package lk.jiat.ee.controller;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lk.jiat.ee.service.TelemeterService;

import java.io.IOException;

@WebServlet("/telemeter/*")
public class TelemeterController extends HttpServlet {

    private TelemeterService telemeterService = new TelemeterService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String pathInfo = req.getPathInfo();

        if (pathInfo == null || pathInfo.equals("/")) {
            resp.getWriter().write("Welcome to the Telemeter Dashboard!");
            return;
        }

        switch (pathInfo) {
            case "/encrypt" -> encryption(req, resp);
            case "/decrypt" -> decryption(req, resp);
            case "/compress" -> compress(req, resp);
            case "/decompress" -> decompress(req, resp);
            case "/auth" -> saveData(req, resp);
        }
    }


    public void encryption(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String encrypted = this.telemeterService.encryptData();
        resp.getWriter().write(encrypted);
    }

    public void decryption(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String decrypted = this.telemeterService.decryptData();
        resp.getWriter().write(decrypted);
    }

    public void compress(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String compressed = this.telemeterService.compressData();
        resp.getWriter().write(compressed);
    }

    public void decompress(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String decompresses = this.telemeterService.decompressData();
        resp.getWriter().write(decompresses);
    }

    public void saveData(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String authenticated = this.telemeterService.saveData("TOKEN-EWI2JS4D3R4D6V8");
        resp.getWriter().write(authenticated);
    }
}
