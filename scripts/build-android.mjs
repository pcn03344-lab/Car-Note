import {spawnSync} from "node:child_process";
import {mkdir,mkdtemp,readdir,access,rm,readFile,writeFile,copyFile,stat} from "node:fs/promises";
import {constants} from "node:fs";
import {createHash} from "node:crypto";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {apkVersion,versionedManifest,readApkBadging} from "./android-version.mjs";
import {prepareAndroidAssets} from "./prepare-android.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
process.chdir(root);
const args = process.argv.slice(2);
if (args.length > 1 || (args.length && args[0] !== "--test")) {
  throw new Error("Usage: npm run build:apk [-- --test]");
}
const channel = args.length ? "test" : "release";
const versions = JSON.parse(await readFile("android/versions.json","utf8"));
const version = apkVersion(channel,versions[channel]);
const windows = process.platform === "win32";
const toolRoot = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || path.join(root,"android/toolchain");
async function exists(file) { try { await access(file); return true; } catch { return false; } }
function run(command,args) {
  const result = spawnSync(command,args,{stdio:"inherit"});
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(command + " failed with exit " + result.status);
}
function capture(command,args) {
  const result = spawnSync(command,args,{encoding:"utf8"});
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(command + " failed: " + result.stderr.trim());
  return result.stdout;
}
async function sdkTool(name) {
  const candidates = [path.join(toolRoot,"android-15",name)];
  if (await exists(path.join(toolRoot,"build-tools"))) {
    const versions = (await readdir(path.join(toolRoot,"build-tools"))).sort((a,b) => b.localeCompare(a,undefined,{numeric:true}));
    for (const version of versions) candidates.push(path.join(toolRoot,"build-tools",version,name));
  }
  for (const base of candidates) {
    for (const suffix of windows ? [".exe",".bat",""] : [""]) {
      if (await exists(base + suffix)) return base + suffix;
    }
  }
  throw new Error("Android SDK tool missing: " + name + ". Run npm run android:setup or set ANDROID_HOME.");
}
const java = process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME,"bin",windows ? "java.exe" : "java") : "java";
const app = path.join(root,"android/app/src/main");
const output = path.join(root,"release",version.fileName);
const metadataPath = output + ".json";
if (await exists(output) || await exists(metadataPath)) throw new Error("Build already archived: " + version.fileName);
const platform = [
  path.join(toolRoot,"platforms/android-35/android.jar"),path.join(toolRoot,"android-35/android.jar")
].find(file => spawnSync(process.execPath,["-e","process.exit(require('fs').existsSync(process.argv[1])?0:1)",file]).status === 0);
if (!platform) throw new Error("Android API 35 missing. Run npm run android:setup or set ANDROID_HOME.");
const keystore = process.env.ANDROID_KEYSTORE || path.join(root,"android/signing",channel === "test" ? "test.p12" : "chagonote.p12");
const passwordFile = process.env.ANDROID_KEYSTORE_PASSWORD_FILE || path.join(root,"android/signing",channel === "test" ? "test-password" : "password");
if (!await exists(keystore)) throw new Error("Original signing key missing. Restore your private signing backup to android/signing/.");
if (!process.env.CHAGONOTE_KEYSTORE_PASSWORD && !await exists(passwordFile)) throw new Error("Signing password missing.");
const aapt2 = await sdkTool("aapt2");
await mkdir(path.dirname(output),{recursive:true});
for (const name of await readdir(path.dirname(output))) {
  if (!name.endsWith(".apk")) continue;
  const current = readApkBadging(capture(aapt2,["dump","badging",path.join(path.dirname(output),name)]));
  if (current.packageName === version.packageName && current.versionCode >= version.versionCode) {
    throw new Error("Increase Android versionCode. Archive contains " + name);
  }
}
const gitCommit = capture("git",["rev-parse","HEAD"]).trim();
const workingTreeDirty = Boolean(capture("git",["status","--porcelain"]).trim());
const buildRoot = path.join(root,"android/build");
await mkdir(buildRoot,{recursive:true});
const stage = await mkdtemp(path.join(buildRoot,"apk-"));
try {
  const manifest = path.join(stage,"AndroidManifest.xml");
  await writeFile(manifest,versionedManifest(await readFile(path.join(app,"AndroidManifest.xml"),"utf8"),version));
  const assets = path.join(stage,"assets");
  await prepareAndroidAssets(path.join(assets,"web"));
  await mkdir(path.join(stage,"classes"),{recursive:true});
  await mkdir(path.join(stage,"dex"),{recursive:true});
  const javaDir = path.join(app,"java/app/chagonote/mobile");
  const sourceFiles = (await readdir(javaDir)).filter(name => name.endsWith(".java")).map(name => path.join(javaDir,name));
  run(java,["-m","jdk.compiler/com.sun.tools.javac.Main","-source","8","-target","8","-Xlint:-options",
    "-encoding","UTF-8","-classpath",platform,"-d",path.join(stage,"classes"),...sourceFiles]);
  async function classes(directory) {
    const result = [];
    for (const entry of await readdir(directory,{withFileTypes:true})) {
      const filename = path.join(directory,entry.name);
      if (entry.isDirectory()) result.push(...await classes(filename));
      else if (entry.name.endsWith(".class")) result.push(filename);
    }
    return result;
  }
  const d8Jar = path.join(path.dirname(await sdkTool("d8")),"lib/d8.jar");
  run(java,["-cp",d8Jar,"com.android.tools.r8.D8","--release","--min-api","26","--lib",platform,
    "--output",path.join(stage,"dex"),...await classes(path.join(stage,"classes"))]);
  run(aapt2,["compile","--dir",path.join(app,"res"),"-o",path.join(stage,"resources.zip")]);
  run(aapt2,["link","-I",platform,"--manifest",manifest,
    "-A",assets,"-o",path.join(stage,"unsigned.apk"),path.join(stage,"resources.zip")]);
  run(java,["-m","jdk.jartool/sun.tools.jar.Main","--update","--file",path.join(stage,"unsigned.apk"),"-C",path.join(stage,"dex"),"classes.dex"]);
  const zipalign = await sdkTool("zipalign");
  run(zipalign,["-f","4",path.join(stage,"unsigned.apk"),path.join(stage,"aligned.apk")]);
  const apksigner = await sdkTool("apksigner");
  const apksignerJar = path.join(path.dirname(apksigner),"lib/apksigner.jar");
  const signed = path.join(stage,"signed.apk");
  run(java,["-jar",apksignerJar,"sign","--ks",keystore,"--ks-pass",process.env.CHAGONOTE_KEYSTORE_PASSWORD ?
    "env:CHAGONOTE_KEYSTORE_PASSWORD" : "file:" + passwordFile,
    "--ks-key-alias","chagonote","--v1-signing-enabled","false","--v2-signing-enabled","true",
    "--v3-signing-enabled","true","--v4-signing-enabled","false","--out",signed,path.join(stage,"aligned.apk")]);
  const signature = capture(java,["-jar",apksignerJar,"verify","--verbose","--print-certs",signed]);
  if (version.signerSha256 && !signature.split(/\r?\n/).includes("Signer #1 certificate SHA-256 digest: " + version.signerSha256)) {
    throw new Error("Signing certificate differs from the previous Android build.");
  }
  run(zipalign,["-c","4",signed]);
  const actual = readApkBadging(capture(aapt2,["dump","badging",signed]));
  for (const key of ["versionName","versionCode","packageName","label"]) {
    if (actual[key] !== version[key]) throw new Error("Unexpected APK " + key);
  }
  const metadata = {
    fileName:version.fileName,channel,...actual,sizeBytes:(await stat(signed)).size,
    sha256:createHash("sha256").update(await readFile(signed)).digest("hex"),
    builtAt:new Date().toISOString(),gitCommit,workingTreeDirty
  };
  await copyFile(signed,output,constants.COPYFILE_EXCL);
  try {
    await writeFile(metadataPath,JSON.stringify(metadata,null,2) + "\n",{flag:"wx"});
  } catch (error) {
    await rm(output);
    throw error;
  }
  console.log("APK ready at " + output);
  console.log(JSON.stringify(metadata,null,2));
} finally {
  await rm(stage,{recursive:true,force:true});
}
