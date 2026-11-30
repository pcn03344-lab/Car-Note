import {spawnSync} from "node:child_process";
import {readdir,readFile} from "node:fs/promises";
import path from "node:path";
const html = await readFile("web/index.html","utf8");
for (const file of await readdir("web")) {
  if (!file.endsWith(".js")) continue;
  const check = spawnSync(process.execPath,["--check",path.join("web",file)],{stdio:"inherit"});
  if (check.status !== 0) process.exit(check.status || 1);
}
for (const file of ["platform.js","storage.js","vehicle-catalog.js","vehicle-photos.js","app.js"]) {
  if (!html.includes('src="' + file + '"')) throw new Error("Missing script " + file);
}
const app = await readFile("web/app.js","utf8");
if (app.includes("window.GarageFiles")) throw new Error("Native bridge leaked outside platform.js");
console.log("Shared web source checks passed.");
