import java.net.URI;
import java.nio.file.*;
import java.security.MessageDigest;
import java.util.HexFormat;

// Verify the official wrapper even when pre-provisioned on an offline build host.
class Bootstrap {
    public static void main(String[] args) throws Exception {
        Path jar = Path.of("gradle/wrapper/gradle-wrapper.jar");
        byte[] bytes;
        if (Files.isRegularFile(jar)) {
            bytes = Files.readAllBytes(jar);
        } else {
            var url = URI.create("https://raw.githubusercontent.com/gradle/gradle/v8.9.0/gradle/wrapper/gradle-wrapper.jar").toURL();
            var conn = url.openConnection();
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(30000);
            try (var input = conn.getInputStream()) { bytes = input.readNBytes(200000); }
        }
        String actual = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        if (!actual.equals("498495120a03b9a6ab5d155f5de3c8f0d986a449153702fb80fc80e134484f17"))
            throw new SecurityException("Unexpected Gradle 8.9 wrapper checksum");
        if (!Files.exists(jar)) Files.write(jar, bytes, StandardOpenOption.CREATE_NEW);
    }
}
