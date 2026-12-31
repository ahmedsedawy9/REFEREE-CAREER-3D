"""Install only the Gradle 8.9 wrapper matching the official release checksum."""
import hashlib, io, os, tempfile, urllib.request, zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
target = root / "gradle/wrapper/gradle-wrapper.jar"
url = "https://raw.githubusercontent.com/gradle/gradle/v8.9.0/gradle/wrapper/gradle-wrapper.jar"
expected = "498495120a03b9a6ab5d155f5de3c8f0d986a449153702fb80fc80e134484f17"

def verify(data):
    if hashlib.sha256(data).hexdigest() != expected:
        raise SystemExit("Gradle 8.9 wrapper checksum mismatch. Stopping.")
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        archive.getinfo("org/gradle/wrapper/GradleWrapperMain.class")
        if archive.testzip():
            raise SystemExit("Wrapper archive is damaged.")

if __name__ == "__main__":
    if target.exists():
        verify(target.read_bytes())
    else:
        with urllib.request.urlopen(url, timeout=35) as response:
            data = response.read(200000)
        verify(data)
        with tempfile.NamedTemporaryFile(dir=target.parent,delete=False) as tmp:
            tmp.write(data)
        os.replace(tmp.name, target)
    print("Verified Gradle 8.9 wrapper:", expected)
