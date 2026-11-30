import test from "node:test";
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {writeFile,unlink} from "node:fs/promises";

test("development server serves shared files and reload events without exposing project files",async () => {
  const child = spawn(process.execPath,["scripts/dev-server.mjs","--host","127.0.0.1","--port","0"],{stdio:["ignore","pipe","pipe"]});
  let output = "";
  const port = await new Promise((resolve,reject) => {
    child.stdout.on("data",chunk => {
      output += chunk;
      const match = output.match(/http:\/\/localhost:(\d+)/);
      if (match) resolve(Number(match[1]));
    });
    child.on("error",reject);
    child.on("exit",code => { if (code) reject(new Error("Server failed")); });
  });
  const base = "http://127.0.0.1:" + port;
  const controller = new AbortController();
  try {
    const html = await fetch(base).then(r => r.text());
    assert.match(html,/__dev\/client.js/);
    const forbidden = await fetch(base + "/package.json");
    assert.equal(forbidden.status,404);
    const result = await fetch(base + "/__dev/events",{signal:controller.signal});
    const reader = result.body.getReader();
    await reader.read();
    await writeFile("web/.reload-test","test");
    const event = await Promise.race([
      reader.read().then(r => new TextDecoder().decode(r.value)),
      new Promise((resolve,reject) => setTimeout(() => reject(new Error("No reload event")),3000))
    ]);
    assert.match(event,/event: change/);
  } finally {
    controller.abort();
    await unlink("web/.reload-test").catch(() => {});
    child.kill();
    await once(child,"exit");
  }
});
