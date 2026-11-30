import {createReadStream} from "node:fs";
import {mkdir,access,rm} from "node:fs/promises";
import {createHash} from "node:crypto";
import {spawnSync} from "node:child_process";
import path from "node:path";

if (process.platform !== "linux" || process.arch !== "x64") {
  throw new Error("Install Android Studio SDK API 35 and Build Tools 35 on this OS, then set ANDROID_HOME. See README.md.");
}
const root = path.resolve("android/toolchain");
await mkdir(root,{recursive:true});
const items = [
  {file:"platform-35_r02.zip",sha1:"0bb560a90a7a2cbd0dd8348224d518b638fe7949",probe:"android-35/android.jar"},
  {file:"build-tools_r35_linux.zip",sha1:"2cfaa0bbb2336e9ec18ed3ecea84fa2e2af607bc",probe:"android-15/aapt2"}
];
for (const item of items) {
  try { await access(path.join(root,item.probe)); continue; } catch {}
  const zip = path.join(root,item.file);
  // curl honors configured enterprise HTTPS proxies and uses the system trust store.
  const result = spawnSync("curl",["-fL","--retry","2","--connect-timeout","15","--max-time","240",
    "https://dl.google.com/android/repository/" + item.file,"-o",zip],{stdio:"inherit"});
  if (result.status !== 0) throw new Error("SDK download failed");
  const hash = createHash("sha1");
  for await (const chunk of createReadStream(zip)) hash.update(chunk);
  if (hash.digest("hex") !== item.sha1) throw new Error("SDK checksum mismatch");
  const unzip = spawnSync("unzip",["-q","-o",zip,"-d",root],{stdio:"inherit"});
  if (unzip.status !== 0) throw new Error("SDK unzip failed");
  await rm(zip);
}
console.log("Android build tools ready. The original signing key is required for updates.");
