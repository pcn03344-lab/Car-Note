import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {apkVersion,readApkBadging,versionedManifest} from "../scripts/android-version.mjs";

const versions = JSON.parse(await readFile("android/versions.json","utf8"));
const manifest = await readFile("android/app/src/main/AndroidManifest.xml","utf8");

test("Android version plans preserve package IDs and use matching versioned filenames",() => {
  const previous = readApkBadging("package: name='app.chagonote.mobile.gv70test' versionCode='6' versionName='1.3.0-test.3'");
  const testBuild = apkVersion("test",versions.test);
  assert.equal(testBuild.packageName,previous.packageName);
  assert(testBuild.versionCode > previous.versionCode);
  assert.equal(testBuild.fileName,"차고노트_Ver" + versions.test.versionName + ".apk");
  assert.match(versionedManifest(manifest,testBuild),/android:label="차고노트 테스트"/);
  assert.match(versionedManifest(manifest,testBuild),/package="app\.chagonote\.mobile\.gv70test"/);
  assert.match(versionedManifest(manifest,testBuild),/android:name="app\.chagonote\.mobile\.MainActivity"/);
  assert.doesNotMatch(versionedManifest(manifest,testBuild),/android:fullBackupContent/);
  const release = apkVersion("release",versions.release);
  assert.equal(release.packageName,"app.chagonote.mobile");
  assert.equal(release.fileName,"차고노트_Ver1.4.0.apk");
  assert.match(versionedManifest(manifest,release),/android:label="차고노트"/);
  assert.match(versionedManifest(manifest,release),/android:versionName="1\.4\.0"/);
  assert.match(versionedManifest(manifest,release),/android:fullBackupContent/);
});

test("Android version planning rejects mismatched channels and stale version numbers",() => {
  assert.throws(() => apkVersion("release",versions.test),/versionName/);
  assert.throws(() => apkVersion("test",{...versions.test,versionCode:versions.test.previousVersionCode}),/versionCode/);
  assert.throws(() => apkVersion("test",{...versions.test,versionName:versions.test.previousVersionName}),/advance/);
  assert.throws(() => apkVersion("test",{...versions.test,versionName:"1.2.0-test.9"}),/advance/);
  assert.throws(() => readApkBadging("broken"),/version missing/);
});
