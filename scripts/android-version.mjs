const semver = "(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)";
const productionName = new RegExp("^" + semver + "$");
const testName = new RegExp("^" + semver + "-test\\.([1-9][0-9]*)$");
const productionPackage = "app.chagonote.mobile";

export function apkVersion(channel,version) {
  if (!["release","test"].includes(channel)) throw new Error("Unknown Android build channel.");
  const test = channel === "test";
  const pattern = test ? testName : productionName;
  const match = pattern.exec(version.versionName);
  if (!match) throw new Error("Invalid Android versionName for " + channel + ".");
  const {versionCode,previousVersionCode} = version;
  if (!Number.isInteger(previousVersionCode) || previousVersionCode < 0 ||
      !Number.isInteger(versionCode) || versionCode <= previousVersionCode || versionCode > 2100000000) {
    throw new Error("Android versionCode must be greater than the previous build in this channel.");
  }
  if (test && version.previousVersionName) {
    const previous = testName.exec(version.previousVersionName);
    if (!previous) throw new Error("Invalid previous test versionName.");
    const difference = match.slice(1).map((part,index) => BigInt(part) - BigInt(previous[index + 1])).find(part => part !== 0n);
    if (!difference || difference < 0n) throw new Error("The test version must advance.");
  }
  return {
    ...version,
    fileName:"차고노트_Ver" + version.versionName + ".apk",
    packageName:test ? productionPackage + ".gv70test" : productionPackage,
    label:test ? "차고노트 테스트" : "차고노트"
  };
}

export function versionedManifest(source,version) {
  const attributes = {
    package:version.packageName,
    "android:versionName":version.versionName,
    "android:versionCode":version.versionCode,
    "android:label":version.label,
    "android:name":productionPackage + ".MainActivity"
  };
  let manifest = source;
  for (const [attribute,value] of Object.entries(attributes)) {
    const pattern = new RegExp(attribute + '="[^"]*"');
    if (!pattern.test(manifest)) throw new Error("Missing manifest attribute: " + attribute);
    manifest = manifest.replace(pattern,attribute + '="' + value + '"');
  }
  if (version.packageName !== productionPackage) {
    manifest = manifest.replace('android:allowBackup="true"','android:allowBackup="false"')
      .replace(/^.*android:(?:fullBackupContent|dataExtractionRules)="[^"]*"\r?\n/gm,"");
  }
  return manifest;
}

export function readApkBadging(output) {
  const match = /^package: name='([^']+)' versionCode='([0-9]+)' versionName='([^']+)'/m.exec(output);
  if (!match) throw new Error("Android package or version missing from APK.");
  const [,packageName,versionCode,versionName] = match;
  return {packageName,versionCode:Number(versionCode),versionName,label:/^application-label:'([^']+)'/m.exec(output)?.[1]};
}
