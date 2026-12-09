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
      maintenanceStatus,maintenanceKeys,maintenanceGroups,update,actions,render,startupError,storageBlocked,vehiclesPage,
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
function create(a,type,brand,model,odometer,engine = "unknown") {
  a.q.vehicleDialog();
  choose(a,"type",type);
  choose(a,"brand",brand);
  choose(a,"model",model);
  if (field(a,"gv70Engine").required) choose(a,"gv70Engine",engine);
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

test("vehicle detail shows consumed oil life against the relevant distance or calendar interval",() => {
  const a = app();
  const bike = a.q.get().vehicles.find(vehicle => vehicle.id === "demo-rebel");
  function oilMeter() {
    const details = a.d.createElement("div");
    details.innerHTML = a.q.vehiclesPage(bike.id);
    return details.querySelector('meter[aria-label^="엔진오일"]');
  }
  const initial = oilMeter();
  assert.equal(initial.max,3000);
  assert.equal(initial.value,1620);
  assert.equal(initial.getAttribute("aria-valuetext"),"54% 사용 · 9,200km");

  function setRule(changes) {
    const data = a.q.get();
    assert(a.q.update({...data,vehicles:data.vehicles.map(v => v.id === bike.id ? {...v,...changes} : v)}));
  }
  setRule({odometer:9300});
  assert.equal(oilMeter().value,3000);
  assert.equal(oilMeter().getAttribute("aria-valuetext"),"100% 사용 · 100km 초과");
  setRule({odometer:7820,oilRule:{km:3000,months:1,alertDays:10,alertKm:300}});
  assert.match(oilMeter().getAttribute("aria-valuetext"),/일 초과$/);
  const data = a.q.get();
  assert(a.q.update({...data,records:data.records.map(r => r.vehicleId === bike.id && r.oilChange ? {...r,date:a.q.today()} : r)}));
  setRule({oilRule:{km:null,months:1,alertDays:10,alertKm:0}});
  const fresh = oilMeter();
  assert.equal(fresh.value,0);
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
  assert.match(a.q.vehiclesPage(bike.id),/체인 윤활/);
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

test("Rebel 1100 DCT registers ordered maintenance and retains changes across reload",() => {
  const a = app();
  const original = JSON.parse(JSON.stringify(a.q.get()));
  const bike = create(a,"bike","혼다","레블 1100 DCT",1000);
  assert.equal(bike.engineCc,1084);
  function details(instance) {
    const el = instance.d.createElement("div");
    el.innerHTML = instance.q.vehiclesPage(bike.id);
    return el;
  }
  const screen = details(a);
  assert.match(screen.textContent,/HONDA Rebel 1100 DCT \(CMX1100D\)/);
  const [primary,other] = screen.querySelectorAll(".maintenance-list");
  const titles = list => Array.from(list.querySelectorAll(".maintenance-title strong"),node => node.textContent);
  assert.deepEqual(titles(primary),[
    "엔진오일 교체","엔진오일 필터 교체","DCT 클러치 오일필터 교체","체인 윤활","앞 타이어","뒤 타이어","앞 브레이크 패드","뒤 브레이크 패드","엔진 에어필터 교체","점화플러그 점검","점화플러그 교체","냉각수 교체","브레이크액 교체","구동 체인 장력 점검","구동 체인 교체","앞 스프로킷","뒤 스프로킷","앞 브레이크 디스크","뒤 브레이크 디스크","DCT 주차 브레이크 점검","밸브 간극 점검"
  ]);
  assert.deepEqual(titles(other),[
    "초기 정비","체인 슬라이더 점검","배터리","앞 타이어 공기압","뒤 타이어 공기압","연료호스","스로틀 작동 상태","엔진 공회전 상태","크랭크케이스 브리더 청소","냉각 계통","앞 서스펜션","뒤 서스펜션","스티어링 베어링","앞 포크 오일·오일씰","앞 휠 베어링","뒤 휠 베어링","전조등","방향지시등","후미등·제동등","경음기","사이드스탠드","볼트·너트 체결 상태"
  ]);
  assert.deepEqual(Array.from(screen.querySelectorAll('[data-priority="highest"]')),Array.from(primary.querySelectorAll(".maintenance-row")).slice(0,8));
  const keys = a.q.maintenanceKeys(bike);
  assert.equal(new Set(keys).size,43);
  const intervals = keys.map(key => {
    const {km,months} = a.q.maintenanceStatus(bike,key).rule;
    return [km,months];
  });
  const distanceOnly = km => [km,null];
  const monthsOnly = months => [null,months];
  const none = [null,null];
  const both = [12000,12];
  assert.deepEqual(Array.from(intervals),[
    ...[3000,6000,6000,1000].map(distanceOnly),none,none,none,none,
    ...[24000,24000,48000].map(distanceOnly),monthsOnly(36),monthsOnly(24),distanceOnly(1000),
    none,none,none,none,none,distanceOnly(12000),distanceOnly(24000),
    distanceOnly(1000),distanceOnly(12000),none,none,none,both,both,both,distanceOnly(12000),
    both,both,both,both,none,none,none,none,none,none,none,both,both
  ]);
  a.q.actions["view-maintenance"](bike.id + ":rebelInitial");
  assert.match(a.d.querySelector("#editor").textContent,/최초 1,000 km/);
  a.q.actions["close-dialog"]();
  assert.match(other.children[2].textContent,/상태 기준/);
  assert.match(other.children[3].textContent,/주행 전/);
  assert.match(other.children[4].textContent,/주행 전/);

  const ref = key => bike.id + ":" + key;
  const schedule = key => a.q.allSchedules().find(row => row.vehicleId === bike.id && row.maintenanceKey === key);
  assert.equal(a.q.scheduleInfo(schedule("rebelInitial")).status,"due");
  a.q.actions["record-maintenance"](ref("rebelInitial"));
  field(a,"odometer").value = "1000";
  sendForm(a);
  submit(a);
  assert.equal(schedule("rebelInitial"),undefined);
  assert.match(details(a).querySelectorAll(".maintenance-list")[1].children[0].textContent,/완료/);

  a.q.actions["record-maintenance"](ref("rebelFuelHose"));
  field(a,"odometer").value = "1000";
  sendForm(a);
  submit(a);
  assert.equal(schedule("rebelFuelHose").targetKm,13000);
  assert.ok(schedule("rebelFuelHose").dueDate);
  assert.equal(a.q.scheduleInfo({...schedule("rebelFuelHose"),dueDate:a.q.today()}).status,"due");

  a.q.actions["edit-maintenance-rule"](ref("rebelDctFilter"));
  field(a,"km").value = "6500";
  submit(a);
  a.q.actions["edit-maintenance-rule"](ref("rebelBattery"));
  field(a,"months").value = "6";
  submit(a);
  a.q.actions["edit-maintenance-rule"](ref("rebelBattery"));
  field(a,"months").value = "";
  submit(a);
  a.q.vehicleDialog(bike.id);
  submit(a);
  const reloaded = app({data:a.w.localStorage.getItem("garage-note-v1")});
  const saved = reloaded.q.get().vehicles.find(row => row.id === bike.id);
  assert.equal(reloaded.q.maintenanceStatus(saved,"rebelDctFilter").rule.km,6500);
  assert.equal(reloaded.q.maintenanceStatus(saved,"rebelBattery").rule.months,null);
  assert.deepEqual(Array.from(reloaded.q.maintenanceKeys(saved)),Array.from(keys));
  assert.equal(details(reloaded).querySelectorAll(".maintenance-row").length,43);
  assert.equal(reloaded.q.allSchedules().some(row => row.vehicleId === bike.id && row.maintenanceKey === "rebelInitial"),false);
  assert.deepEqual(JSON.parse(JSON.stringify(reloaded.q.get().vehicles.filter(row => row.id !== bike.id))),original.vehicles);
  assert.deepEqual(JSON.parse(JSON.stringify(reloaded.q.get().records.filter(row => row.vehicleId !== bike.id))),original.records);
  reloaded.close();
  a.close();
});

test("GV70 gasoline applies the ordered 42-item catalog only to confirmed specifications",() => {
  const a = app();
  const baseline = JSON.parse(JSON.stringify(a.q.get()));
  const legacy = baseline.vehicles.find(row => row.model === "GV70");
  const keysBefore = Array.from(a.q.maintenanceKeys(legacy));
  a.q.vehicleDialog(legacy.id);
  choose(a,"gv70Engine","3.5T");
  field(a,"gv70InService").value = "2020-01-15";
  for (const key of ["awd","elsd","rotation","severe"]) field(a,"gv70-" + key).checked = true;
  submit(a);
  const vehicle = a.q.get().vehicles.find(row => row.id === legacy.id);
  const screen = a.d.createElement("div");
  screen.innerHTML = a.q.vehiclesPage(vehicle.id);
  const lists = Array.from(screen.querySelectorAll(".maintenance-list"));
  const titles = list => Array.from(list.querySelectorAll(".maintenance-title strong"),node => node.textContent);
  assert.deepEqual(titles(lists[0]),[
    "엔진오일·오일필터 교체","엔진 에어필터","에어컨 필터","타이어 공기압","앞 타이어 교체","뒤 타이어 교체",
    "앞 브레이크 패드","뒤 브레이크 패드","브레이크액","점화플러그","엔진 냉각수","미션오일","앞 디퍼렌셜 오일",
    "뒤 디퍼렌셜 오일","트랜스퍼 케이스 오일","앞 와이퍼","뒤 와이퍼","엔진 구동벨트"
  ]);
  assert.deepEqual(titles(lists[1]),[
    "배터리","앞 브레이크 디스크","뒤 브레이크 디스크","타이어 위치 교환","휠 얼라인먼트","휠 밸런스","연료필터",
    "연료탱크 에어필터","서스펜션","볼 조인트 및 스태빌라이저 링크","드라이브 샤프트 및 부트","프로펠러 샤프트",
    "조향장치","브레이크 호스 및 라인","배기장치","등화장치 및 전기장치","각종 오일 누유 및 냉각수 누수","에어컨 냉매",
    "e-LSD 오일","휠 너트 조임 상태","캐니스터","연료 호스 및 연결부","도어 힌지 및 잠금장치","워셔액"
  ]);
  const keys = Array.from(a.q.maintenanceKeys(vehicle));
  assert.equal(new Set(keys).size,42);
  for (const [key,expected] of [
    ["gvFrontTire",/50,000 km.*차고앱 권장/],["gvRearTire",/50,000 km.*차고앱 권장/],
    ["gvBattery",/60,000 km 또는 48개월.*차고앱 권장/],["gvFrontDiff",/60,000 km 점검 \/ 120,000 km 교체 \(가혹 조건\)/]
  ]) {
    a.q.actions["view-maintenance"](vehicle.id + ":" + key);
    assert.match(a.d.querySelector("#editor").textContent,expected);
    a.q.actions["close-dialog"]();
  }

  const withoutOptions = {...vehicle,gv70:{engine:"2.5T"}};
  const excluded = ["gvFrontDiff","gvTransfer","gvRotation","gvElsd"];
  assert.deepEqual(Array.from(a.q.maintenanceKeys(withoutOptions)),keys.filter(key => !excluded.includes(key)));
  assert.deepEqual(Array.from(a.q.maintenanceKeys({...vehicle,gv70:{engine:"diesel"}})),keysBefore);
  assert(!a.q.maintenanceKeys({...vehicle,model:"GV70 전동화 모델"}).some(key => key.startsWith("gv")));
  assert.equal(a.q.maintenanceStatus(withoutOptions,"gvTransmission").schedule,null);
  assert.deepEqual(JSON.parse(JSON.stringify(a.q.get().records)),baseline.records);
  for (const original of baseline.vehicles.filter(row => row.id !== legacy.id)) {
    assert.deepEqual(JSON.parse(JSON.stringify(a.q.get().vehicles.find(row => row.id === original.id))),original);
  }
  a.close();
});

test("GV70 first and repeat schedules preserve independent inspection and replacement histories on reload",() => {
  const a = app();
  const legacy = a.q.get().vehicles.find(row => row.model === "GV70");
  a.q.vehicleDialog(legacy.id);
  choose(a,"gv70Engine","2.5T");
  field(a,"gv70InService").value = "2020-01-15";
  field(a,"gv70-severe").checked = true;
  submit(a);
  const schedule = (key,action) => a.q.allSchedules().find(row => row.vehicleId === legacy.id &&
    row.maintenanceKey === key && (!action || action === row.maintenanceAction));
  assert.equal(schedule("gvCoolant").targetKm,200000);
  assert.equal(schedule("gvCoolant").dueDate,"2030-01-15");
  assert.equal(schedule("gvBelt").targetKm,90000);
  assert.equal(schedule("gvBelt").dueDate,"2026-01-15");
  assert.equal(schedule("gvRearDiff","replace").targetKm,120000);

  function record(key,action,km,date) {
    a.q.actions["record-maintenance"](legacy.id + ":" + key);
    choose(a,"maintenanceAction",action);
    field(a,"odometer").value = String(km);
    field(a,"date").value = date;
    sendForm(a);
    submit(a);
  }
  record("gvCoolant","replace",60000,"2024-05-16");
  record("gvCoolant","check",69000,"2024-10-10");
  assert.equal(schedule("gvCoolant").targetKm,100000);
  assert.equal(schedule("gvCoolant").dueDate,"2026-05-16");
  record("gvBelt","check",68000,"2024-08-20");
  assert.equal(schedule("gvBelt").targetKm,98000);
  assert.equal(schedule("gvBelt").dueDate,"2026-08-20");
  record("gvRearDiff","replace",61000,"2024-06-02");
  record("gvRearDiff","check",69500,"2024-10-11");
  assert.equal(schedule("gvRearDiff","replace").targetKm,181000);
  assert.equal(schedule("gvRearDiff","check").targetKm,129500);
  record("gvFrontTire","replace",70000,"2024-10-12");
  assert.equal(schedule("gvFrontTire").targetKm,120000);
  assert.equal(schedule("gvRearTire"),undefined);
  assert.equal(a.q.scheduleInfo({...schedule("gvCoolant"),dueDate:a.q.today()}).status,"due");
  assert.equal(a.q.scheduleInfo({...schedule("gvCoolant"),targetKm:a.q.get().vehicles.find(row => row.id === legacy.id).odometer,
    dueDate:dateAfter(a.q.today(),90)}).status,"due");
  const reloaded = app({data:a.w.localStorage.getItem("garage-note-v1")});
  const saved = reloaded.q.get().vehicles.find(row => row.id === legacy.id);
  assert.equal(saved.gv70.engine,"2.5T");
  assert.equal(reloaded.q.maintenanceStatus(saved,"gvCoolant").schedule.targetKm,100000);
  assert.equal(reloaded.q.maintenanceStatus(saved,"gvRearDiff","replace").schedule.targetKm,181000);
  assert.deepEqual(JSON.parse(JSON.stringify(reloaded.q.get().records)),JSON.parse(JSON.stringify(a.q.get().records)));
  reloaded.close();
  a.close();
});

test("legacy vehicle labels apply presets without changing IDs, mileage, records or custom rules",() => {
  const sample = app();
  const old = JSON.parse(JSON.stringify(sample.q.get()));
  delete old.schemaVersion;
  const [car,bike] = old.vehicles;
  Object.assign(car,{name:"Genesis GV70 2.5T",brand:null,model:null,
    maintenanceRules:{tires:{km:5000,months:null,enabled:true}}});
  Object.assign(bike,{name:"Honda Rebel 1100 DCT SE",brand:null,model:null,
    oilRule:{km:3500,months:null,alertKm:300,alertDays:30}});
  const a = app({data:old});
  const [savedCar,savedBike] = a.q.get().vehicles;
  assert.equal(savedCar.gv70.engine,"2.5T");
  assert.equal(a.q.maintenanceKeys(savedCar).length,39);
  assert.equal(a.q.maintenanceKeys(savedBike).length,43);
  assert.equal(a.q.maintenanceKeys({...savedBike,name:"Honda Rebel 1100 Manual"}).includes("rebelDctFilter"),false);
  assert.equal(a.q.maintenanceKeys({...savedBike,name:"CMX1100D"}).length,43);
  assert.equal(a.q.maintenanceStatus(savedBike,"oil").rule.km,3500);
  assert.equal(a.q.maintenanceStatus(savedBike,"rebelChainLube").last.id,"demo-r2");
  assert.equal(savedCar.maintenanceRules.tires.km,5000);
  assert(a.q.maintenanceGroups(savedCar)[1].includes("tires"));
  assert(a.q.allSchedules().some(schedule => schedule.vehicleId === savedCar.id && schedule.maintenanceKey === "tires"));
  assert.deepEqual(JSON.parse(JSON.stringify(a.q.get().records)),old.records);
  assert.deepEqual(JSON.parse(JSON.stringify(a.q.get().schedules)),old.schedules);
  assert.deepEqual(Array.from(a.q.get().vehicles,({id,odometer}) => [id,odometer]),old.vehicles.map(({id,odometer}) => [id,odometer]));
  const restored = a.q.validateBackup(a.q.get());
  const reloaded = app({data:restored});
  assert.deepEqual(JSON.parse(JSON.stringify(reloaded.q.get())),JSON.parse(JSON.stringify(restored)));
  assert.equal(new Set(reloaded.q.maintenanceKeys(reloaded.q.get().vehicles[1])).size,43);
  reloaded.close();
  a.close();
  sample.close();
});

test("compact maintenance lists open the correct detail and preserve record and interval actions",() => {
  const a = app();
  const car = a.q.get().vehicles.find(vehicle => vehicle.model === "GV70");
  const page = a.d.querySelector("main");
  page.innerHTML = a.q.vehiclesPage(car.id);
  page.querySelector(".maintenance-spec button").click();
  choose(a,"gv70Engine","3.5T");
  for (const key of ["awd","elsd","rotation"]) field(a,"gv70-" + key).checked = true;
  submit(a);
  const renderCar = () => { page.innerHTML = a.q.vehiclesPage(car.id); };
  renderCar();
  const [primary,other] = page.querySelectorAll(".maintenance-group");
  assert.equal(primary.open,true);
  assert.equal(other.open,false);
  assert.match(primary.querySelector("summary").textContent,/필수 정비 항목 18/);
  assert.match(other.querySelector("summary").textContent,/기타 정비 항목 24/);
  other.querySelector("summary").click();
  assert.equal(other.open,true);
  other.querySelector("summary").click();
  assert.equal(other.open,false);
  const row = () => page.querySelector('[data-action="view-maintenance"][data-id="' + car.id + ':gvFrontTire"]');
  assert.match(row().textContent,/정비 기록 없음/);
  assert.match(row().textContent,/기록 필요/);
  assert.equal(page.querySelector(".maintenance-row [data-action]"),null);
  row().click();
  const editor = a.d.getElementById("editor");
  assert.match(editor.textContent,/앞 타이어 교체/);
  assert.match(editor.textContent,/마지막 정비 주행거리/);
  editor.querySelector('[data-action="record-maintenance"]').click();
  field(a,"odometer").value = "69000";
  field(a,"date").value = a.q.today();
  sendForm(a);
  submit(a);
  renderCar();
  assert.match(row().textContent,/69,000km/);
  assert.match(row().textContent,/119,000km/);
  row().click();
  assert.match(editor.textContent,/정비 이력/);
  assert.match(editor.textContent,/남은 거리/);
  editor.querySelector('[data-action="edit-maintenance-rule"]').click();
  field(a,"km").value = "48000";
  submit(a);
  renderCar();
  assert.match(row().textContent,/117,000km/);
  page.querySelector(".maintenance-footer button").click();
  assert.equal(field(a,"vehicle").value,car.id);
  a.close();
});

test("GV70 registration confirms the powertrain and recognizes legacy gasoline, diesel and electric labels",() => {
  const a = app();
  a.q.vehicleDialog();
  choose(a,"brand","제네시스");
  choose(a,"model","GV70");
  assert.equal(field(a,"gv70Engine").required,true);
  assert.equal(a.d.querySelector("#editor-form").checkValidity(),false);
  a.q.actions["close-dialog"]();
  for (const engine of ["2.5T","3.5T"]) {
    const car = create(a,"car","제네시스","GV70",0,engine);
    assert.equal(car.gv70.engine,engine);
    assert.deepEqual(Array.from(a.q.maintenanceGroups(car),group => group.length),[16,22]);
  }
  const diesel = create(a,"car","제네시스","GV70",0,"diesel");
  assert.deepEqual(Array.from(a.q.maintenanceGroups(diesel),group => group.length),[5,2]);
  const electric = create(a,"car","제네시스","GV70 전동화 모델",0);
  assert(!a.q.maintenanceKeys(electric).includes("oil"));
  const pcx = create(a,"bike","혼다","PCX 125",0);
  assert(a.q.maintenanceGroups(pcx)[1].includes("cvtBelt"));

  const source = JSON.parse(JSON.stringify(a.q.get()));
  const [demo] = source.vehicles;
  const legacy = (name,model) => a.q.validateBackup({...source,vehicles:source.vehicles.map(row =>
    row.id === demo.id ? {...row,name,model,gv70:undefined} : row)}).vehicles[0];
  const turbo = legacy("제네시스 GV70 가솔린 3.5 터보 AWD","GV70 3.5 터보 AWD");
  assert.equal(turbo.gv70.engine,"3.5T");
  assert(turbo.gv70.awd && a.q.maintenanceKeys(turbo).includes("gvFrontDiff"));
  assert.equal(legacy("제네시스 GV70 2.2 디젤","GV70 2.2 디젤").gv70.engine,"diesel");
  assert(!a.q.maintenanceKeys(legacy("Genesis Electrified GV70","Electrified GV70")).includes("oil"));
  assert.match(a.q.vehiclesPage(demo.id),/GV70 사양 확인/);
  a.close();
});

test("vehicle maintenance deletion, restoration, grouping and backup preserve records and rules",() => {
  const a = app();
  const [car,bike] = a.q.get().vehicles;
  const original = JSON.parse(JSON.stringify(a.q.get()));
  a.w.location.hash = "vehicles/" + car.id;
  a.q.render();
  const click = (action,key) => a.d.querySelector('[data-action="' + action + '"]' +
    (key ? '[data-id="' + car.id + ":" + key + '"]' : "")).click();
  const edit = () => click("toggle-maintenance-edit");
  const snapshot = () => a.q.get().vehicles.find(row => row.id === car.id);
  const group = index => a.d.querySelectorAll(".maintenance-group")[index];
  const auto = () => a.q.allSchedules().filter(row => row.automatic && row.vehicleId === car.id).map(row => row.maintenanceKey);
  const editor = a.d.querySelector("#editor");

  assert.equal(a.d.querySelector('[data-action="delete-maintenance"]'),null);
  edit();
  group(1).querySelector("summary").click();
  assert(group(1).open);
  click("delete-maintenance","oil");
  assert(editor.open);
  a.q.actions["close-dialog"]();
  assert(auto().includes("oil"));
  click("delete-maintenance","oil");
  submit(a);
  assert(!auto().includes("oil"));
  assert(!a.q.maintenanceKeys(snapshot()).includes("oil"));
  click("delete-maintenance","cabinFilter");
  submit(a);
  assert(!auto().includes("cabinFilter"));
  assert(group(1).open);
  for (const key of ["oil","cabinFilter"]) {
    click("restore-maintenance-menu");
    choose(a,"restoreKey",key);
    submit(a);
    assert(auto().includes(key));
  }

  click("move-maintenance","oil");
  assert(a.q.maintenanceGroups(snapshot())[1].includes("oil"));
  assert.match(group(0).querySelector("summary").textContent,/필수 정비 항목 4/);
  click("move-maintenance","cabinFilter");
  assert(a.q.maintenanceGroups(snapshot())[0].includes("cabinFilter"));
  assert.match(group(0).querySelector("summary").textContent,/필수 정비 항목 5/);
  click("shift-maintenance","cabinFilter:-1");
  assert.equal(a.q.maintenanceGroups(snapshot())[0][3],"cabinFilter");
  click("delete-maintenance","cooling");
  submit(a);
  edit();
  assert.equal(a.d.querySelector('[data-action="delete-maintenance"]'),null);

  const restored = app({data:a.w.localStorage.getItem("garage-note-v1")});
  const [saved,otherVehicle] = restored.q.get().vehicles;
  assert.deepEqual(JSON.parse(JSON.stringify(saved.maintenanceList)),JSON.parse(JSON.stringify(snapshot().maintenanceList)));
  assert.deepEqual(Array.from(restored.q.maintenanceGroups(saved)[0]),Array.from(a.q.maintenanceGroups(snapshot())[0]));
  assert(!restored.q.maintenanceKeys(saved).includes("cooling"));
  assert.equal(new Set(restored.q.maintenanceKeys(saved)).size,restored.q.maintenanceKeys(saved).length);
  assert.deepEqual(JSON.parse(JSON.stringify(restored.q.get().records)),original.records);
  assert.deepEqual(JSON.parse(JSON.stringify(restored.q.get().schedules)),original.schedules);
  assert.deepEqual(JSON.parse(JSON.stringify(otherVehicle)),original.vehicles.find(row => row.id === bike.id));
  assert.deepEqual(JSON.parse(JSON.stringify(saved.maintenanceRules)),original.vehicles[0].maintenanceRules);
  assert.equal(saved.odometer,car.odometer);
  restored.close();
  a.close();
});

test("maintenance long press suppresses details, cancels safely and saves movement after activation",async () => {
  const a = app();
  const car = a.q.get().vehicles[0];
  a.w.location.hash = "vehicles/" + car.id;
  a.q.render();
  await new Promise(resolve => setTimeout(resolve,20));
  const entries = () => Array.from(a.d.querySelectorAll('.maintenance-list[data-group="0"] .maintenance-entry'));
  const first = () => entries()[0].querySelector(".maintenance-row");
  const waitForHold = () => new Promise(resolve => setTimeout(resolve,530));
  const touch = (type,target,y) => {
    const event = new a.w.Event(type,{bubbles:true,cancelable:true});
    const finger = {identifier:1,clientX:100,clientY:y};
    Object.defineProperties(event,{changedTouches:{value:[finger]},touches:{value:type === "touchend" ? [] : [finger]}});
    target.dispatchEvent(event);
    return event;
  };
  const layout = () => entries().forEach((entry,index) => {
    entry.getBoundingClientRect = () => ({top:100+index*75,height:75});
  });
  const editor = a.d.querySelector("#editor");
  first().click();
  assert(editor.open);
  a.q.actions["close-dialog"]();
  const initial = entries().map(entry => entry.dataset.key);

  layout();
  touch("touchstart",first(),140);
  assert.equal(touch("touchmove",first(),170).defaultPrevented,false);
  await waitForHold();
  assert.equal(a.d.querySelector(".is-dragging"),null);
  touch("touchend",first(),170);
  assert.deepEqual(entries().map(entry => entry.dataset.key),initial);

  for (const end of ["touchcancel","touchend"]) {
    layout();
    touch("touchstart",first(),140);
    await waitForHold();
    assert(a.d.querySelector(".maintenance-entry.is-dragging"));
    assert.equal(touch("touchmove",first(),330).defaultPrevented,true);
    assert(a.d.querySelector(".drop-before,.drop-after"));
    touch(end,first(),330);
    assert.equal(editor.open,false);
    assert.equal(a.d.querySelector(".is-dragging"),null);
    if (end === "touchcancel") assert.deepEqual(entries().map(entry => entry.dataset.key),initial);
  }
  assert.deepEqual(entries().map(entry => entry.dataset.key),[initial[1],initial[2],initial[0],...initial.slice(3)]);
  assert.deepEqual(JSON.parse(a.w.localStorage.getItem("garage-note-v1")).vehicles[0].maintenanceList.primary,
    entries().map(entry => entry.dataset.key));
  a.close();
});

test("newly applicable preset items are added without resetting stored ordering and hidden items",() => {
  const sample = app();
  const source = JSON.parse(JSON.stringify(sample.q.get()));
  const [car] = source.vehicles;
  car.gv70 = {engine:"2.5T",awd:false};
  car.maintenanceList = {primary:["gvFrontDiff","gvFrontTire","oil","oil"],other:["gvFrontTire","gvAirFilter"],
    deleted:["gvTransfer","gvTransfer"]};
  const restored = app({data:source});
  const before = restored.q.get().vehicles[0];
  assert.deepEqual(Array.from(restored.q.maintenanceGroups(before)[0]).slice(0,2),["gvFrontTire","oil"]);
  assert(!restored.q.maintenanceKeys(before).includes("gvFrontDiff"));
  const enabled = {...before,gv70:{...before.gv70,awd:true,elsd:true}};
  const [primary,other] = Array.from(restored.q.maintenanceGroups(enabled),group => Array.from(group));
  assert.deepEqual(primary.slice(0,3),["gvFrontDiff","gvFrontTire","oil"]);
  assert(other.includes("gvElsd"));
  assert(!primary.includes("gvTransfer") && !other.includes("gvTransfer"));
  assert.equal(new Set([...primary,...other]).size,primary.length + other.length);
  restored.close();
  sample.close();
});
