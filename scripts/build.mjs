import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, createWriteStream, existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pipeline } from "node:stream/promises";

const windows = process.platform === "win32";
const environment = { ...process.env };
const installed = spawnSync("java", ["-version"], { encoding: "utf8", env: environment });
const javaVersion = /version "(?:1\.)?(\d+)/.exec(`${installed.stderr ?? ""}${installed.stdout ?? ""}`);

if (!javaVersion || Number(javaVersion[1]) < 17) {
  if (process.platform !== "linux" && process.platform !== "darwin") {
    throw new Error("Java 17 or newer is required to build the Kotlin site.");
  }
  const os = process.platform === "darwin" ? "mac" : "linux";
  const architecture = process.arch === "arm64" ? "aarch64" : "x64";
  const destination = resolve(".jdk");
  const java = join(destination, "bin", "java");
  if (!existsSync(java)) {
    mkdirSync(destination, { recursive: true });
    const endpoint = `https://api.adoptium.net/v3/assets/latest/21/hotspot?architecture=${architecture}&image_type=jdk&os=${os}&vendor=eclipse`;
    const metadataResponse = await fetch(endpoint);
    if (!metadataResponse.ok) throw new Error(`Could not locate a JDK: ${metadataResponse.status}`);
    const [asset] = await metadataResponse.json();
    const archive = join(destination, "jdk.tar.gz");
    console.log("Downloading Eclipse Temurin 21 for the Kotlin build...");
    const response = await fetch(asset.binary.package.link);
    if (!response.ok || !response.body) throw new Error(`Could not download the JDK: ${response.status}`);
    await pipeline(response.body, createWriteStream(archive));
    const hash = createHash("sha256");
    for await (const chunk of createReadStream(archive)) hash.update(chunk);
    if (hash.digest("hex") !== asset.binary.package.checksum) {
      throw new Error("JDK checksum verification failed.");
    }
    const extracted = spawnSync("tar", ["-xzf", archive, "-C", destination, "--strip-components=1"], { stdio: "inherit" });
    if (extracted.status !== 0) throw new Error("Could not extract the JDK.");
  }
  environment.JAVA_HOME = destination;
  environment.PATH = `${join(destination, "bin")}${process.platform === "win32" ? ";" : ":"}${environment.PATH ?? ""}`;
}

const result = spawnSync(windows ? "gradlew.bat" : "sh", windows
  ? ["assembleSite", "--no-daemon"]
  : ["./gradlew", "assembleSite", "--no-daemon"], {
  cwd: process.cwd(),
  stdio: "inherit",
  shell: windows,
  env: environment,
});
process.exit(result.status ?? 1);
