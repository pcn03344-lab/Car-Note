import {cp,mkdir,rm,readdir,readFile,writeFile} from "node:fs/promises";
import path from "node:path";
import {transform} from "esbuild";
import {fileURLToPath} from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
export async function prepareAndroidAssets(assets = path.join(root,"android/app/src/main/assets/web")) {
  await rm(assets,{recursive:true,force:true});
  await mkdir(assets,{recursive:true});
  await cp(path.join(root,"web"),assets,{recursive:true});
  for (const name of await readdir(assets)) {
    if (!name.endsWith(".js")) continue;
    const source = await readFile(path.join(assets,name),"utf8");
    const {code} = await transform(source,{target:"chrome58",charset:"utf8"});
    await writeFile(path.join(assets,name),code);
  }
  console.log("Prepared canonical web/ source for Android WebView.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await prepareAndroidAssets();
}
