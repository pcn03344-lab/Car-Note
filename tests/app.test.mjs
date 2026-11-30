import test from "node:test";
import assert from "node:assert/strict";
import {readFile,readdir} from "node:fs/promises";
import {JSDOM} from "jsdom";

const files = ["vehicle-catalog.js","vehicle-photos.js","platform.js","storage.js","app.js"];
const webRoot = process.env.CHAGONOTE_TEST_WEB_DIR || "web";
const html = await readFile(webRoot + "/index.html","utf8");
const scripts = await Promise.all(files.map(file => readFile(webRoot + "/" + file,"utf8")));
function app({data = null,checkpoint = null,native = null} = {}) {
  const dom = new JSDOM(html,{url:"https://example.com",runScripts:"outside-only",pretendToBeVisual:true});
  const w = dom.window;
  w.scrollTo = () => {};
  w.HTMLDialogElement.prototype.showModal = function(){ this.open = true; };
  w.HTMLDialogElement.prototype.close = function(){ this.open = false; };
  if (data !== null) w.localStorage.setItem("garage-note-v1",typeof data === "string" ? data : JSON.stringify(data));
  if (checkpoint !== null) w.localStorage.setItem("garage-note-v1.previous",JSON.stringify(checkpoint));
  if (native) {
    w.GarageFiles = {save(){},openBackup(){},choosePhoto(){}};
    w.GarageStorage = native;
  }
  w.eval(scripts.join("\n") + `
    window.qa={get:()=>state,createSample,validateBackup,vehicleDialog,recordDialog,oilSchedule,allSchedules,
      maintenanceStatus,maintenanceKeys,update,actions,startupError,storageBlocked,vehiclesPage,
      scheduleInfo,scheduleCard,schedulesPage,missingMaintenanceHistory,today};
  `);
  return {dom,w,q:w.qa,d:w.document,close:() => dom.window.close()};
}
function field(a,name) { return a.d.getElementById("field-" + name); }
function choose(a,name,value) {
  field(a,name).value = value;
  field(a,name).dispatchEvent(new a.w.Event("change",{bubbles:true}));
}
function sendForm(a) {
  const form = a.d.getElementById("editor-form");
  assert.equal(form.checkValidity(),true);
  form.dispatchEvent(new a.w.Event("submit",{cancelable:true,bubbles:true}));
}
function submit(a) {
  sendForm(a);
  assert.equal(a.d.getElementById("editor").open,false,a.d.querySelector(".form-error")?.textContent);
}
function create(a,type,brand,model,odometer) {
  a.q.vehicleDialog();
  choose(a,"type",type);
  choose(a,"brand",brand);
  choose(a,"model",model);
  field(a,"odometer").value = String(odometer);
  submit(a);
  return a.q.get().vehicles.at(-1);
}
function dateAfter(date,days) {
  const value = new Date(date + "T12:00:00Z");
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0,10);
}

test("automatic schedules require actual history and restart from confirmed maintenance",() => {
  const a = app();
  const car = create(a,"car","제네시스","GV70",70000);
  assert.equal(a.q.oilSchedule(car),null);
  assert.equal(a.q.allSchedules().filter(row => row.vehicleId === car.id).length,0);
  assert(a.q.missingMaintenanceHistory(car.id)[0].keys.includes("oil"));
  assert.match(a.q.schedulesPage(),/기준 기록이 필요한 항목/);
  a.q.actions["record-maintenance"](car.id + ":oil");
  field(a,"odometer").value = "69000";
  field(a,"date").value = dateAfter(a.q.today(),-10);
  const before = a.q.get().records.length;
  sendForm(a);
  assert.equal(a.q.get().records.length,before);
  assert.match(a.d.querySelector("#record-review").textContent,/69,000 km/);
  submit(a);
  const savedCar = a.q.get().vehicles.find(row => row.id === car.id);
  assert.equal(savedCar.odometer,70000);
  assert.equal(a.q.oilSchedule(savedCar).targetKm,79000);
  assert(!a.q.missingMaintenanceHistory(car.id)[0].keys.includes("oil"));
  const noHistory = {...a.q.get(),records:a.q.get().records.filter(row => row.vehicleId !== car.id)};
  assert.equal(a.q.update(noHistory),true);
  assert.equal(a.q.oilSchedule(a.q.get().vehicles.find(row => row.id === car.id)),null);
  a.close();
});

test("vehicle detail shows remaining oil life against the relevant distance or calendar interval",() => {
  const a = app();
  const bike = a.q.get().vehicles.find(vehicle => vehicle.id === "demo-rebel");
  function oilMeter() {
    const details = a.d.createElement("div");
    details.innerHTML = a.q.vehiclesPage(bike.id);
    return details.querySelector('meter[aria-label^="엔진오일"]');
  }
  const initial = oilMeter();
  assert.equal(initial.max,3000);
  assert.equal(initial.value,1380);
  assert.equal(initial.getAttribute("aria-valuetext"),"1,380 km 남음");

  function setRule(changes) {
    const data = a.q.get();
    assert(a.q.update({...data,vehicles:data.vehicles.map(v => v.id === bike.id ? {...v,...changes} : v)}));
  }
  setRule({odometer:9300});
  assert.equal(oilMeter().value,0);
  assert.equal(oilMeter().getAttribute("aria-valuetext"),"100 km 초과");
  setRule({odometer:7820,oilRule:{km:3000,months:1,alertDays:10,alertKm:300}});
  assert.match(oilMeter().getAttribute("aria-valuetext"),/일 초과$/);
  const data = a.q.get();
  assert(a.q.update({...data,records:data.records.map(r => r.vehicleId === bike.id && r.oilChange ? {...r,date:a.q.today()} : r)}));
  setRule({oilRule:{km:null,months:1,alertDays:10,alertKm:0}});
  const fresh = oilMeter();
  assert.equal(fresh.value,fresh.max);
  assert(fresh.max >= 28 && fresh.max <= 31);
  setRule({oilAuto:false});
  assert.equal(oilMeter(),null);
  setRule({oilAuto:true});
  assert(a.q.update({...a.q.get(),records:a.q.get().records.filter(r => r.vehicleId !== bike.id || !r.oilChange)}));
  assert.equal(oilMeter(),null);
  a.close();
});

test("distance and date thresholds distinguish upcoming, due and overdue using the earlier limit",() => {
  const a = app();
  const vehicle = a.q.get().vehicles[0];
  const base = {vehicleId:vehicle.id,targetKm:vehicle.odometer + 501,dueDate:"",automatic:true,alertKm:500,alertDays:30,completionRecordId:null};
  const status = values => a.q.scheduleInfo({...base,...values}).status;
  assert.equal(status({}),"planned");
  assert.equal(status({targetKm:vehicle.odometer + 500}),"soon");
  assert.equal(status({targetKm:vehicle.odometer}),"due");
  assert.equal(status({targetKm:vehicle.odometer - 1}),"overdue");
  assert.equal(status({targetKm:null,dueDate:dateAfter(a.q.today(),31)}),"planned");
  assert.equal(status({targetKm:null,dueDate:dateAfter(a.q.today(),30)}),"soon");
  assert.equal(status({targetKm:null,dueDate:a.q.today()}),"due");
  assert.equal(status({targetKm:null,dueDate:dateAfter(a.q.today(),-1)}),"overdue");
  assert.equal(status({dueDate:dateAfter(a.q.today(),1)}),"soon");
  assert.equal(status({targetKm:vehicle.odometer - 1,dueDate:dateAfter(a.q.today(),100)}),"overdue");
  assert.equal(status({dueDate:dateAfter(a.q.today(),-1),completionRecordId:"done"}),"done");
  assert.equal(status({automatic:false,targetKm:vehicle.odometer + 1000}),"soon");
  assert.equal(status({automatic:false,targetKm:vehicle.odometer + 1001}),"planned");
  a.close();
});

test("completion confirms actual date and odometer, supports editing and cancel, and saves exactly once",() => {
  const a = app();
  const vehicle = a.q.get().vehicles[0];
  const schedule = {id:"qa-manual",vehicleId:vehicle.id,title:"엔진오일 교체",category:"oil",dueDate:a.q.today(),targetKm:vehicle.odometer + 1000,note:"",completionRecordId:null,sample:false};
  assert.equal(a.q.update({...a.q.get(),schedules:[...a.q.get().schedules,schedule]}),true);
  const before = a.q.get().records.length;
  a.q.actions["complete-schedule"](schedule.id);
  field(a,"date").value = dateAfter(a.q.today(),-2);
  field(a,"odometer").value = String(vehicle.odometer - 100);
  field(a,"cost").value = "85000";
  sendForm(a);
  assert.equal(a.q.get().records.length,before);
  assert.equal(a.q.get().schedules.at(-1).completionRecordId,null);
  a.d.querySelector("#record-review-back").click();
  assert.equal(a.d.querySelector("#record-review").hidden,true);
  field(a,"odometer").value = String(vehicle.odometer + 50);
  sendForm(a);
  assert.match(a.d.querySelector("#record-review").textContent,/85,000원/);
  a.q.actions["close-dialog"]();
  assert.equal(a.q.get().records.length,before);
  assert.equal(a.q.get().schedules.at(-1).completionRecordId,null);
  a.q.actions["complete-schedule"](schedule.id);
  field(a,"date").value = dateAfter(a.q.today(),-2);
  field(a,"odometer").value = String(vehicle.odometer + 50);
  field(a,"cost").value = "85000";
  sendForm(a);
  submit(a);
  const record = a.q.get().records.at(-1);
  assert.equal(a.q.get().records.length,before + 1);
  assert.equal(record.date,dateAfter(a.q.today(),-2));
  assert.equal(record.odometer,vehicle.odometer + 50);
  assert.equal(record.cost,85000);
  assert.equal(a.q.get().schedules.at(-1).completionRecordId,record.id);
  assert.equal(a.q.get().vehicles[0].odometer,record.odometer);
  const card = a.q.scheduleCard(a.q.get().schedules.at(-1));
  assert.match(card,/직접 등록/);
  assert.match(card,/실제 정비일/);
  assert.match(card,/정비 당시 주행거리/);
  assert.match(card,/<footer class="actions schedule-card-actions">/);
  assert.match(a.q.scheduleCard(a.q.oilSchedule(a.q.get().vehicles[0])),/자동 계산/);
  a.close();
});

test("brand/model, image, maintenance, cost, and schema survive browser reload",() => {
  const a = app();
  const car = create(a,"car","제네시스","GV70",70000);
  const bike = create(a,"bike","혼다","레블 1100 DCT SE",8000);
  assert.match(a.q.vehiclesPage(car.id),/assets\/gv70.webp/);
  assert.match(a.q.vehiclesPage(bike.id),/체인 점검·윤활/);
  a.q.actions["record-maintenance"](car.id + ":tires");
  field(a,"odometer").value = "69000";
  field(a,"cost").value = "15000";
  sendForm(a);
  assert.equal(a.d.querySelector("#record-review").hidden,false);
  submit(a);
  const schedule = a.q.maintenanceStatus(a.q.get().vehicles.find(v => v.id === car.id),"tires").schedule;
  assert.equal(schedule.targetKm,79000);
  const before = JSON.parse(a.w.localStorage.getItem("garage-note-v1"));
  assert.equal(before.schemaVersion,2);
  const b = app({data:before});
  assert.equal(b.q.get().records.at(-1).cost,15000);
  assert.equal(b.q.maintenanceStatus(b.q.get().vehicles.find(v => v.id === car.id),"tires").schedule.targetKm,79000);
  a.close();
  b.close();
});

test("legacy v1 migration keeps IDs, photos, maintenance rules and records",() => {
  const a = app();
  const old = JSON.parse(JSON.stringify(a.q.get()));
  delete old.schemaVersion;
  old.vehicles[0].maintenanceRules = {tires:{enabled:true,km:5000,months:null}};
  const b = app({data:old});
  assert.equal(b.q.get().schemaVersion,2);
  assert.equal(b.q.get().vehicles[0].id,old.vehicles[0].id);
  assert.equal(b.q.get().vehicles[0].maintenanceRules.tires.km,5000);
  assert.equal(b.q.get().records.length,old.records.length);
  assert.equal(b.q.get().schedules.length,old.schedules.length);
  a.close();
  b.close();
});

test("valid checkpoint recovers corrupted current, fully corrupt data blocks accidental overwrite",() => {
  const source = app();
  const valid = JSON.parse(JSON.stringify(source.q.get()));
  const recovered = app({data:"{broken",checkpoint:valid});
  assert.equal(recovered.q.get().vehicles.length,valid.vehicles.length);
  assert.match(recovered.q.startupError,/복구/);
  const broken = app({data:"{broken"});
  assert.equal(broken.q.storageBlocked,true);
  assert.equal(broken.q.update(valid),false);
  assert.equal(broken.w.localStorage.getItem("garage-note-v1"),"{broken");
  broken.w.reviewGarageBackup(JSON.stringify(valid));
  submit(broken);
  assert.equal(broken.q.get().vehicles.length,valid.vehicles.length);
  source.close();
  recovered.close();
  broken.close();
});

test("newer schema is preserved until a compatible app or explicit import is used",() => {
  const a = app({data:{version:1,schemaVersion:99,vehicles:[],records:[],schedules:[]}});
  assert.equal(a.q.storageBlocked,true);
  assert.equal(a.q.update({version:1,vehicles:[],records:[],schedules:[]}),false);
  assert.equal(JSON.parse(a.w.localStorage.getItem("garage-note-v1")).schemaVersion,99);
  a.close();
});

test("web JSON file chooser and CSV exporter work through the browser adapter",async () => {
  const a = app();
  const valid = JSON.stringify(a.q.get());
  a.q.actions["import-backup"]();
  const picker = a.d.querySelector('input[type="file"]');
  assert(picker);
  Object.defineProperty(picker,"files",{value:[{size:valid.length,text:async () => valid}]});
  picker.dispatchEvent(new a.w.Event("change"));
  await new Promise(resolve => setTimeout(resolve,0));
  assert.equal(a.d.getElementById("editor").open,true);
  submit(a);
  let blob;
  a.w.URL.createObjectURL = value => { blob = value; return "blob:test"; };
  a.w.URL.revokeObjectURL = () => {};
  a.w.HTMLAnchorElement.prototype.click = function(){};
  a.q.actions["export-csv"]();
  assert.equal(blob.type,"text/csv;charset=utf-8");
  assert(blob.size > 0);
  a.close();
});

test("web photo picker uses the same image callback as Android",async () => {
  const a = app();
  const vehicle = a.q.get().vehicles[0];
  a.w.Image = class {
    naturalWidth = 100; naturalHeight = 70;
    set src(value) { queueMicrotask(() => this.onload()); }
  };
  a.w.URL.createObjectURL = () => "blob:photo";
  a.w.URL.revokeObjectURL = () => {};
  a.w.HTMLCanvasElement.prototype.getContext = () => ({fillRect(){},drawImage(){},fillStyle:""});
  a.w.HTMLCanvasElement.prototype.toDataURL = () => "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
  a.q.actions["pick-vehicle-photo"](vehicle.id);
  const picker = a.d.querySelector('input[type="file"]');
  Object.defineProperty(picker,"files",{value:[{type:"image/jpeg"}]});
  picker.dispatchEvent(new a.w.Event("change"));
  await new Promise(resolve => setTimeout(resolve,0));
  assert.match(a.q.get().vehicles[0].photoData,/^data:image\/jpeg/);
  a.close();
});

test("Android bridge migrates legacy WebView storage once, then uses canonical native data",() => {
  const source = app();
  const old = JSON.parse(JSON.stringify(source.q.get()));
  delete old.schemaVersion;
  let current = null;
  const native = {
    loadData:() => JSON.stringify({current,previous:null}),
    saveData(value){current = value; return "ok";}
  };
  const a = app({data:old,native});
  assert.equal(JSON.parse(current).schemaVersion,2);
  const vehicle = create(a,"car","기아","쏘렌토",50000);
  const b = app({native});
  assert(b.q.get().vehicles.some(v => v.id === vehicle.id));
  source.close();
  a.close();
  b.close();
});
