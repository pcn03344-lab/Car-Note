"use strict";

const icons = {
  home: '<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',
  car: '<path d="m5 17-1 1v2m15-3 1 1v2M3 16v-4l2-5a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 5v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Zm0-4h18M7 14.5h1m8 0h1"/>',
  bike: '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="m5.5 17.5 3.8-6h6.2m3 6L15 7h-3m-2.7 4.5L13 17.5H5.5m3.8-6-1.4-2.4H5"/>',
  wrench: '<path d="M21 7a5 5 0 0 1-6.1 4.9L7.1 20a2.2 2.2 0 0 1-3.1-3.1l7.9-7.8A5 5 0 0 1 18 3l-3.1 3.1 3 3L21 6Z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-12 5h2m3 0h2"/>',
  chart: '<path d="M4 3v17h17M8 16v-4m5 4V7m5 9v-7"/>',
  archive: '<path d="M5 8h14v12H5zM3 4h18v4H3zm7 8h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  back: '<path d="M19 12H5m6 6-6-6 6-6"/>',
  gauge: '<path d="M4.5 18a9 9 0 1 1 15 0H4.5ZM12 14l4-4M6.5 13h.01m5.49-5h.01m5.5 5h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bag: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18m-5 5h2"/>',
  note: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h3"/>',
  bell: '<path d="M18 8a6 6 0 1 0-12 0c0 5-2 6-2 8h16c0-2-2-3-2-8Zm-8 12a2.3 2.3 0 0 0 4 0"/>',
  drop: '<path d="M12 3c-3 3.6-6 7.2-6 11a6 6 0 0 0 12 0c0-3.8-3-7.4-6-11Zm-2.7 12.5c.3 1.1 1.2 1.8 2.2 1.9"/>',
  tire: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5m9 4h-5m-4 4v5m-4-9H3"/>',
  bolt: '<path d="m13 2-8 12h6l-1 8 9-12h-6l1-8Z"/>',
  chain: '<path d="M10 13a4 4 0 0 0 6 .3l3-3a4 4 0 0 0-5.7-5.7l-1.7 1.7m2.4 4.7a4 4 0 0 0-6-.3l-3 3a4 4 0 0 0 5.7 5.7l1.7-1.7"/>',
  fan: '<path d="M11 11C7 9 8 3 12 3c2 0 4 2 3 4-.5 1-2 1.5-2 4m0 2c4-2 8 0 8 3 0 2-2 4-4 3-1-.5-1.5-2-4-5m-2 0c0 4-4 7-7 4-2-2-1-4 1-5 1.5-.5 3 1 6 0"/><circle cx="12" cy="12" r="1.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  edit: '<path d="m13 6 5 5M4 20l5-1 11-11-4-4L5 15l-1 5Z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4"/>',
  upload: '<path d="M12 16V4m-4 4 4-4 4 4M5 16v4h14v-4"/>'
};

const categories = {
  oil: {label:"엔진오일", icon:"drop", color:""},
  tire: {label:"타이어", icon:"tire", color:"gray"},
  brake: {label:"브레이크", icon:"tire", color:"orange"},
  filter: {label:"필터", icon:"fan", color:"blue"},
  electrical: {label:"배터리·전장", icon:"bolt", color:"orange"},
  drive: {label:"체인·구동계", icon:"chain", color:"gray"},
  inspection: {label:"점검·검사", icon:"calendar", color:"blue"},
  other: {label:"기타", icon:"wrench", color:"gray"}
};

const pages = {
  dashboard:{label:"대시보드", short:"홈", icon:"home"},
  vehicles:{label:"내 차량", short:"차량", icon:"car"},
  records:{label:"정비 기록", short:"기록", icon:"wrench"},
  schedules:{label:"정비 일정", short:"일정", icon:"calendar"},
  costs:{label:"비용 통계", short:"비용", icon:"chart"},
  data:{label:"데이터 관리", short:"데이터", icon:"archive"}
};

const STORAGE_KEY = "garage-note-v1";
const CUSTOM_VEHICLE = "__custom__";
const rebel1100Dct = {
  manufacturer:"HONDA", model:"Rebel 1100 DCT", code:"CMX1100D",
  engineCc:1084, transmission:"DCT", drive:"체인", cooling:"수랭식",
  primary:[
    ["oil","엔진오일 교체","oil",3000,null],
    ["rebelOilFilter","엔진오일 필터 교체","filter",6000,null],
    ["rebelDctFilter","DCT 클러치 오일필터 교체","filter",6000,null],
    ["rebelChainLube","체인 윤활","drive",1000,null],
    ["rebelFrontTire","앞 타이어","tire",null,null,"condition"],
    ["rebelRearTire","뒤 타이어","tire",null,null,"condition"],
    ["rebelFrontPad","앞 브레이크 패드","brake",null,null,"condition"],
    ["rebelRearPad","뒤 브레이크 패드","brake",null,null,"condition"],
    ["rebelAirFilter","엔진 에어필터 교체","filter",24000,null],
    ["rebelPlugCheck","점화플러그 점검","inspection",24000,null],
    ["rebelPlugReplace","점화플러그 교체","inspection",48000,null],
    ["rebelCoolant","냉각수 교체","inspection",null,36],
    ["rebelBrakeFluid","브레이크액 교체","brake",null,24],
    ["rebelChainTension","구동 체인 장력 점검","drive",1000,null],
    ["rebelChainReplace","구동 체인 교체","drive",null,null,"condition"],
    ["rebelFrontSprocket","앞 스프로킷","drive",null,null,"condition"],
    ["rebelRearSprocket","뒤 스프로킷","drive",null,null,"condition"],
    ["rebelFrontDisc","앞 브레이크 디스크","brake",null,null,"condition"],
    ["rebelRearDisc","뒤 브레이크 디스크","brake",null,null,"condition"],
    ["rebelParkingBrake","DCT 주차 브레이크 점검","brake",12000,null],
    ["rebelValveClearance","밸브 간극 점검","inspection",24000,null]
  ],
  other:[
    ["rebelInitial","초기 정비","inspection",1000,null,"once"],
    ["rebelChainSlider","체인 슬라이더 점검","drive",12000,null],
    ["rebelBattery","배터리","electrical",null,null,"condition"],
    ["rebelFrontPressure","앞 타이어 공기압","tire",null,null,"preRide"],
    ["rebelRearPressure","뒤 타이어 공기압","tire",null,null,"preRide"],
    ["rebelFuelHose","연료호스","inspection",12000,12],
    ["rebelThrottle","스로틀 작동 상태","inspection",12000,12],
    ["rebelIdle","엔진 공회전 상태","inspection",12000,12],
    ["rebelBreather","크랭크케이스 브리더 청소","inspection",12000,null],
    ["rebelCoolingSystem","냉각 계통","inspection",12000,12],
    ["rebelFrontSuspension","앞 서스펜션","inspection",12000,12],
    ["rebelRearSuspension","뒤 서스펜션","inspection",12000,12],
    ["rebelSteering","스티어링 베어링","inspection",12000,12],
    ["rebelFork","앞 포크 오일·오일씰","inspection",null,null,"condition"],
    ["rebelFrontBearing","앞 휠 베어링","inspection",null,null,"condition"],
    ["rebelRearBearing","뒤 휠 베어링","inspection",null,null,"condition"],
    ["rebelHeadlight","전조등","electrical",null,null,"condition"],
    ["rebelSignals","방향지시등","electrical",null,null,"condition"],
    ["rebelTailLight","후미등·제동등","electrical",null,null,"condition"],
    ["rebelHorn","경음기","electrical",null,null,"condition"],
    ["rebelSideStand","사이드스탠드","inspection",12000,12],
    ["rebelFasteners","볼트·너트 체결 상태","inspection",12000,12]
  ]
};
const gv70Groups = [
  [
    ["oil","엔진오일·오일필터 교체","oil",10000,12,"replace"],
    ["gvAirFilter","엔진 에어필터","filter",40000,null,"replace"],
    ["cabinFilter","에어컨 필터","filter",null,12,"replace"],
    ["gvPressure","타이어 공기압","tire",null,null,"check","frequent"],
    ["gvFrontTire","앞 타이어 교체","tire",50000,null,"replace",null,null,null,true],
    ["gvRearTire","뒤 타이어 교체","tire",50000,null,"replace",null,null,null,true],
    ["gvFrontPad","앞 브레이크 패드","brake",10000,null,"check"],
    ["gvRearPad","뒤 브레이크 패드","brake",10000,null,"check"],
    ["brakeFluid","브레이크액","brake",50000,null,"replace"],
    ["gvPlugs","점화플러그","inspection",80000,null,"replace"],
    ["gvCoolant","엔진 냉각수","inspection",40000,24,"replace",null,null,[200000,120]],
    ["gvTransmission","미션오일","drive",100000,null,"replace",null,"severe"],
    ["gvFrontDiff","앞 디퍼렌셜 오일","drive",60000,null,"check",null,"awd"],
    ["gvRearDiff","뒤 디퍼렌셜 오일","drive",60000,null,"check"],
    ["gvTransfer","트랜스퍼 케이스 오일","drive",null,null,"check","condition","awd"],
    ["gvFrontWiper","앞 와이퍼","other",null,null,"replace","condition"],
    ["gvRearWiper","뒤 와이퍼","other",null,null,"replace","condition"],
    ["gvBelt","엔진 구동벨트","drive",30000,24,"check",null,null,[90000,72]]
  ],
  [
    ["gvBattery","배터리","electrical",60000,48,"replace",null,null,null,true],
    ["gvFrontDisc","앞 브레이크 디스크","brake",10000,null,"check"],
    ["gvRearDisc","뒤 브레이크 디스크","brake",10000,null,"check"],
    ["gvRotation","타이어 위치 교환","tire",10000,null,"service",null,"rotation"],
    ["gvAlignment","휠 얼라인먼트","tire",null,null,"service","condition"],
    ["gvBalance","휠 밸런스","tire",null,null,"service","condition"],
    ["gvFuelFilter","연료필터","filter",null,null,"replace","fault"],
    ["gvTankFilter","연료탱크 에어필터","filter",30000,null,"check"],
    ["gvSuspension","서스펜션","inspection",10000,null,"check"],
    ["gvJoints","볼 조인트 및 스태빌라이저 링크","inspection",10000,null,"check"],
    ["gvDriveShaft","드라이브 샤프트 및 부트","drive",20000,null,"check"],
    ["gvPropeller","프로펠러 샤프트","drive",10000,null,"check"],
    ["gvSteering","조향장치","inspection",10000,null,"check"],
    ["gvBrakeHose","브레이크 호스 및 라인","brake",30000,null,"check"],
    ["gvExhaust","배기장치","inspection",10000,null,"check"],
    ["gvLights","등화장치 및 전기장치","electrical",null,null,"check","frequent"],
    ["gvLeaks","각종 오일 누유 및 냉각수 누수","inspection",null,null,"check","frequent"],
    ["gvRefrigerant","에어컨 냉매","inspection",null,12,"check"],
    ["gvElsd","e-LSD 오일","drive",null,null,"check","condition","elsd"],
    ["gvWheelNuts","휠 너트 조임 상태","tire",10000,null,"check"],
    ["gvCanister","캐니스터","inspection",60000,null,"check"],
    ["gvFuelHose","연료 호스 및 연결부","inspection",null,null,"check","frequent"],
    ["gvHinges","도어 힌지 및 잠금장치","other",null,null,"check","frequent"],
    ["gvWasher","워셔액","other",null,null,"service","refill"]
  ]
];
const gv70Items = Object.fromEntries(gv70Groups.flat().map(
  ([key,title,category,km,months,action,mode,requirement,first,recommended]) =>
    [key,{title,category,car:[km,months],action,mode,requirement,first,recommended,
      replacement:key === "gvFrontDiff" || key === "gvRearDiff"}]));
const gv70ActionLabels = {check:"점검",replace:"교체",service:"정비"};
const gv70ModelLabel = /^(?:제네시스|genesis)?gv70(?:(?:가솔린|gasoline)?(25|35)(?:turbo|터보|t)(?:가솔린|gasoline)?(?:awd|2wd|rwd)?|(?:22(?:d|디젤|diesel)?|디젤|diesel)(?:awd|2wd|rwd)?)?$/;
const electricGv70Label = /^(?:제네시스|genesis)?(?:electrifiedgv70|gv70(?:전동화(?:모델)?|electric|ev))$/;
const gv70Engines = ["2.5T","3.5T","diesel"];
const gv70Options = {
  awd:"AWD", elsd:"e-LSD 장착", rotation:"앞뒤 타이어 위치 교환 가능", severe:"가혹 조건으로 운행"
};
const maintenanceModeLabels = {condition:"상태 기준",preRide:"주행 전",
  frequent:"수시 점검",fault:"이상 발생 시 교체",refill:"수시 보충"};
const rebelGroups = [rebel1100Dct.primary,rebel1100Dct.other];
const [rebelPrimaryKeys,rebelOtherKeys] = rebelGroups.map(group => group.map(([key]) => key));
const rebelPriorityKeys = new Set(rebelPrimaryKeys.slice(0,8));
const maintenanceItems = {
  ...gv70Items,
  ...Object.fromEntries(rebelGroups.flat().slice(1).map(([key,title,category,km,months,mode]) =>
    [key,{title,category,bike:[km,months],mode}])),
  oil:{title:"엔진오일 교체",category:"oil"},
  tires:{title:"타이어 상태·공기압 점검",category:"tire",car:[10000,6],bike:[3000,3]},
  brakes:{title:"브레이크 점검",category:"brake",car:[10000,12],bike:[6000,6]},
  brakeFluid:{title:"브레이크액 교환",category:"brake",car:[null,24],bike:[null,24]},
  engineFilter:{title:"엔진 에어필터 점검",category:"filter",car:[15000,12],bike:[6000,12]},
  cabinFilter:{title:"공조 필터 교환",category:"filter",car:[null,12]},
  cooling:{title:"냉각수·냉각계 점검",category:"inspection",car:[null,12],bike:[null,12]},
  chain:{title:"체인 점검·윤활",category:"drive",bike:[1000,null]},
  cvtBelt:{title:"CVT 구동벨트 점검",category:"drive",bike:[12000,12]},
  belt:{title:"파이널 구동벨트 점검",category:"drive",bike:[8000,12]},
  shaft:{title:"샤프트 구동계 점검",category:"drive",bike:[12000,12]},
  drive:{title:"구동계 점검",category:"drive",bike:[6000,6]}
};
const modelLabelKey = value => value.toLowerCase().replace(/[^a-z0-9가-힣]/g,"");
const vehicleModelNames = {};
for (const [type,brands] of Object.entries(vehicleCatalog)) {
  const matches = new Map();
  for (const [brand,models] of Object.entries(brands)) {
    for (const model of models) {
      const entry = {brand,model};
      for (const name of [modelLabelKey(model),modelLabelKey(brand + model)]) {
        matches.set(name,matches.has(name) ? null : entry);
      }
    }
  }
  vehicleModelNames[type] = matches;
}
const dayMillis = 86400000;
const localDate = new Intl.DateTimeFormat("sv-SE", {timeZone:"Asia/Seoul", year:"numeric", month:"2-digit", day:"2-digit"});
const headerDate = new Intl.DateTimeFormat("ko-KR", {timeZone:"Asia/Seoul", month:"long", day:"numeric", weekday:"short"});
const formatNumber = new Intl.NumberFormat("ko-KR");
const editor = document.querySelector("#editor");
const main = document.querySelector("#main-content");
const today = () => localDate.format(new Date());
const timestamp = date => Date.parse(date + "T00:00:00Z");
const reading = value => formatNumber.format(value);
const distance = value => reading(value) + " km";
const won = value => reading(value) + "원";
const shortDate = date => date.replace(/-/g, ".");
const hasOwn = (object,key) => Object.prototype.hasOwnProperty.call(object,key);
const newId = () => window.crypto?.randomUUID?.() ?? (Date.now().toString(36) + Math.random().toString(36).slice(2));
const emptyState = () => ({version:1, schemaVersion:2, vehicles:[], records:[], schedules:[]});
const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(timestamp(value)) && new Date(timestamp(value)).toISOString().slice(0,10) === value;
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
})[char]);
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
const isVehiclePhoto = value => typeof value === "string" && value.length <= 160000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value);

function daysFromNow(offset) {
  return new Date(timestamp(today()) + offset * dayMillis).toISOString().slice(0,10);
}

function createSample() {
  const carId = "demo-gv70";
  const bikeId = "demo-rebel";
  const makeRecord = (index, vehicleId, category, title, offset, odometer, cost, shop) => ({
    id:"demo-r" + index, vehicleId, title, category, date:daysFromNow(offset), odometer, cost, shop, note:"", sample:true
  });
  const makeSchedule = (index, vehicleId, category, title, offset, targetKm) => ({
    id:"demo-s" + index, vehicleId, title, category, dueDate:offset === null ? "" : daysFromNow(offset),
    targetKm, completionRecordId:null, sample:true
  });
  return {
    version:1,
    vehicles:[
      {id:carId, type:"car", name:"제네시스 GV70", brand:"제네시스", model:"GV70", year:2022, odometer:70420, sample:true, photo:"gv70"},
      {id:bikeId, type:"bike", name:"혼다 레블 1100 DCT SE", brand:"혼다", model:"레블 1100 DCT SE", year:2025, odometer:7820, engineCc:1084, sample:true, photo:"rebel"}
    ],
    records:[
      makeRecord(1, carId, "oil", "엔진오일·오일필터 교환", -12, 69800, 125000, "카센터"),
      makeRecord(2, bikeId, "drive", "드라이브 체인 청소·윤활", -23, 7450, 25000, "모터사이클 정비소"),
      makeRecord(3, carId, "filter", "에어컨 필터 교환", -34, 68500, 32000, "자가 정비"),
      makeRecord(4, bikeId, "oil", "엔진오일 교환", -67, 6200, 98000, "모터사이클 정비소"),
      makeRecord(5, carId, "tire", "타이어 위치 교환", -91, 66800, 40000, "타이어 전문점"),
      makeRecord(6, carId, "inspection", "정기 점검", -141, 64500, 65000, "카센터")
    ],
    schedules:[
      makeSchedule(1, bikeId, "drive", "체인 장력 점검", 7, 8200),
      makeSchedule(2, carId, "brake", "브레이크 오일 점검", 22, null),
      makeSchedule(3, carId, "tire", "타이어 마모 및 공기압 점검", 45, 73000)
    ]
  };
}

function normalizeMaintenanceList(settings) {
  const uniqueKeys = items => Array.isArray(items) ?
    [...new Set(items.filter(key => typeof key === "string" && hasOwn(maintenanceItems,key)))] : [];
  const deleted = uniqueKeys(settings?.deleted);
  const primary = uniqueKeys(settings?.primary);
  const other = uniqueKeys(settings?.other).filter(key => !primary.includes(key));
  return {
    ...(deleted.length ? {deleted} : {}),
    ...(primary.length ? {primary} : {}),
    ...(other.length ? {other} : {})
  };
}

function validateBackup(data) {
  if (!data || data.version !== 1 || (data.schemaVersion !== undefined && ![1,2].includes(data.schemaVersion)) ||
      !["vehicles","records","schedules"].every(key => Array.isArray(data[key]))) {
    throw new Error("차고노트에서 내보낸 JSON 백업 파일을 선택해 주세요.");
  }
  const hasNumber = (value, limit = 9999999) => Number.isSafeInteger(value) && value >= 0 && value <= limit;
  const positive = (value, limit) => hasNumber(value,limit) && value > 0;
  const hasText = (value, limit, required = false) => typeof value === "string" && value.length <= limit && (!required || value.trim().length > 0);
  const hasId = value => typeof value === "string" && /^[a-z0-9-]{1,80}$/i.test(value);
  const error = () => { throw new Error("백업에 잘못된 값이나 연결이 있습니다. 원본 백업 파일을 확인해 주세요."); };
  const ids = new Set();
  function checkIds(rows) {
    for (const row of rows) {
      if (!row || !hasId(row.id) || ids.has(row.id)) error();
      ids.add(row.id);
    }
  }
  checkIds(data.vehicles);
  checkIds(data.records);
  checkIds(data.schedules);
  const vehicleIds = new Set(data.vehicles.map(vehicle => vehicle.id));
  const recordLookup = new Map(data.records.map(record => [record.id, record]));
  const vehicles = data.vehicles.map(vehicle => {
    if (!["car","bike"].includes(vehicle.type) || !hasText(vehicle.name,60,true) || !hasNumber(vehicle.odometer) ||
        !(vehicle.year === null || (hasNumber(vehicle.year,2100) && vehicle.year >= 1900))) error();
    const inferredCc = vehicle.id === "demo-rebel" && /레블\s*1100/.test(vehicle.name) ? 1084 : null;
    const engineCc = vehicle.type === "bike" ? (vehicle.engineCc === undefined ? inferredCc : vehicle.engineCc) : null;
    const oilAuto = vehicle.oilAuto ?? true;
    const oilRule = vehicle.oilRule ?? null;
    const registeredDate = vehicle.registeredDate ?? today();
    const registeredOdometer = vehicle.registeredOdometer ?? vehicle.odometer;
    if ((engineCc !== null && !positive(engineCc,10000)) || typeof oilAuto !== "boolean" ||
        !validDate(registeredDate) || registeredDate > today() || !hasNumber(registeredOdometer)) error();
    if (oilRule !== null && (!(oilRule.km === null || positive(oilRule.km,999999)) ||
        !(oilRule.months === null || positive(oilRule.months,120)) ||
        (oilRule.km === null && oilRule.months === null) ||
        !hasNumber(oilRule.alertKm,999999) || !hasNumber(oilRule.alertDays,3650))) error();
    const hasModel = hasText(vehicle.brand,40,true) && hasText(vehicle.model,60,true);
    const identity = {...vehicle,brand:hasModel ? vehicle.brand : null,model:hasModel ? vehicle.model : null};
    const gvEngine = hasGv70Model(identity) && gv70Engine(identity);
    const maintenanceList = normalizeMaintenanceList(vehicle.maintenanceList);
    const maintenanceRules = {};
    for (const [key,rule] of Object.entries(vehicle.maintenanceRules ?? {})) {
      if (key === "oil" || !hasOwn(maintenanceItems,key)) continue;
      if (!rule || typeof rule.enabled !== "boolean" ||
          !(rule.km === null || positive(rule.km,999999)) ||
          !(rule.months === null || positive(rule.months,120)) ||
          (rule.km === null && rule.months === null && !maintenanceModeLabels[maintenanceItems[key].mode])) error();
      maintenanceRules[key] = {enabled:rule.enabled,km:rule.km,months:rule.months};
    }
    return {id:vehicle.id, type:vehicle.type, name:vehicle.name, year:vehicle.year, odometer:vehicle.odometer,
      brand:hasModel ? vehicle.brand : null, model:hasModel ? vehicle.model : null,
      sample:vehicle.sample === true, photo:["gv70","rebel"].includes(vehicle.photo) ? vehicle.photo : null,
      photoData:isVehiclePhoto(vehicle.photoData) ? vehicle.photoData : null, maintenanceRules,
      engineCc, oilAuto, oilRule:oilRule && {km:oilRule.km, months:oilRule.months, alertKm:oilRule.alertKm, alertDays:oilRule.alertDays},
      registeredDate, registeredOdometer,
      ...(Object.keys(maintenanceList).length ? {maintenanceList} : {}),
      ...(gvEngine ? {gv70:{engine:gvEngine,
        ...Object.fromEntries(Object.keys(gv70Options).map(key => [key,typeof vehicle.gv70?.[key] === "boolean" ?
          vehicle.gv70[key] : key === "awd" && [identity.model,identity.name].some(label => {
            const model = modelLabelKey(label ?? "");
            return gv70ModelLabel.test(model) && model.endsWith("awd");
          })])),
        inService:validDate(vehicle.gv70?.inService) && vehicle.gv70.inService <= today() ? vehicle.gv70.inService : ""}} : {})};
  });
  const records = data.records.map(record => {
    if (!vehicleIds.has(record.vehicleId) || !hasOwn(categories, record.category) || !hasText(record.title,80,true) ||
        !validDate(record.date) || !hasNumber(record.odometer) || !hasNumber(record.cost,999999999) ||
        !hasText(record.shop,80) || !hasText(record.note,1000)) error();
    const oilChange = record.category === "oil" &&
      (record.oilChange ?? /엔진\s*오일\s*(?:[·/와과]\s*오일\s*필터\s*)?(?:교환|교체)/.test(record.title)) === true;
    return {id:record.id, vehicleId:record.vehicleId, category:record.category, title:record.title, date:record.date,
      odometer:record.odometer, cost:record.cost, shop:record.shop, note:record.note, sample:record.sample === true, oilChange,
      maintenanceKey:matchingMaintenance({...record,oilChange}),
      ...(hasOwn(gv70ActionLabels,record.maintenanceAction) ? {maintenanceAction:record.maintenanceAction} : {})};
  });
  const schedules = data.schedules.map(schedule => {
    if (!vehicleIds.has(schedule.vehicleId) || !hasOwn(categories, schedule.category) || !hasText(schedule.title,80,true) ||
        !(schedule.dueDate === "" || validDate(schedule.dueDate)) ||
        !(schedule.targetKm === null || hasNumber(schedule.targetKm)) ||
        (!schedule.dueDate && schedule.targetKm === null) ||
        !(schedule.completionRecordId === null || recordLookup.get(schedule.completionRecordId)?.vehicleId === schedule.vehicleId)) error();
    return {id:schedule.id, vehicleId:schedule.vehicleId, category:schedule.category, title:schedule.title, dueDate:schedule.dueDate,
      targetKm:schedule.targetKm, completionRecordId:schedule.completionRecordId, sample:schedule.sample === true};
  });
  return {version:1, schemaVersion:2, vehicles, records, schedules};
}

let startupError = "";
let storageNeedsRecovery = false;
let storageBlocked = false;
function loadState() {
  try {
    const sources = GarageStore.candidates();
    if (!sources.length) return validateBackup(createSample());
    for (const [index,source] of sources.entries()) {
      try {
        const parsed = JSON.parse(source);
        if (parsed.schemaVersion > 2) {
          storageBlocked = true;
          startupError = "더 새로운 버전의 데이터입니다. 최신 차고노트를 사용하거나 JSON 백업을 복원해 주세요.";
          return emptyState();
        }
        const normalized = validateBackup(parsed);
        if (index > 0) {
          storageNeedsRecovery = true;
          startupError = "이전 정상 저장본으로 복구했습니다. 백업을 저장해 주세요.";
        }
        if (source !== JSON.stringify(normalized) || GaragePlatform.nativeStorage) {
          try { GarageStore.commit(JSON.stringify(normalized),index === 0); } catch {
            startupError = "기존 데이터는 읽었습니다. 저장 공간이나 앱 저장 상태를 확인해 주세요.";
          }
        }
        return normalized;
      } catch {}
    }
    storageNeedsRecovery = true;
    storageBlocked = true;
    startupError = "저장된 데이터를 읽을 수 없습니다. JSON 백업을 복원해 주세요.";
    return emptyState();
  } catch {
    storageNeedsRecovery = true;
    storageBlocked = true;
    startupError = "저장 공간에 접근할 수 없습니다. 브라우저나 앱의 저장 설정을 확인해 주세요.";
    return emptyState();
  }
}

let state = loadState();
let toastTimer;
const filters = {vehicle:"", category:"", query:"", scheduleVehicle:"", year:today().slice(0,4), costVehicle:""};

function notify(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 3200);
}

function update(next,allowRecovery = false) {
  try {
    if (storageBlocked && !allowRecovery) throw new Error("JSON 백업 복원이 필요합니다.");
    const normalized = validateBackup(next);
    GarageStore.commit(JSON.stringify(normalized),!storageNeedsRecovery);
    storageNeedsRecovery = false;
    storageBlocked = false;
    state = normalized;
    return true;
  } catch {
    const error = editor.open && editor.querySelector(".form-error");
    const message = storageBlocked ? "기존 데이터를 보호하려면 먼저 JSON 백업을 복원해 주세요." :
      "저장할 수 없습니다. 저장 공간이나 앱·브라우저 설정을 확인해 주세요.";
    if (error) error.textContent = message;
    else notify(message);
    return false;
  }
}

const findVehicle = id => state.vehicles.find(vehicle => vehicle.id === id);
const findRecord = id => state.records.find(record => record.id === id);
const findSchedule = id => state.schedules.find(schedule => schedule.id === id);
const hasSample = () => [state.vehicles,state.records,state.schedules].some(items => items.some(item => item.sample));
const byDate = (a,b) => b.date.localeCompare(a.date) || b.odometer - a.odometer || b.id.localeCompare(a.id);
const statusLabels = {overdue:"기한 초과", due:"정비 시점", soon:"정비 임박", planned:"예정", done:"완료"};
const manualAlerts = {alertKm:1000, alertDays:30};

function isRebel1100Dct(vehicle) {
  if (vehicle.type !== "bike") return false;
  const brand = modelLabelKey(vehicle.brand ?? "");
  if (brand && !["혼다","honda"].includes(brand)) return false;
  const model = modelLabelKey(vehicle.model || vehicle.name || "");
  return /^(?:혼다|honda)?(?:(?:레블|rebel)1100dct(?:se)?|cmx1100d)$/.test(model);
}

function oilPolicy(vehicle) {
  if (isRebel1100Dct(vehicle)) return {km:3000, months:null, alertKm:300, alertDays:30};
  if (vehicle.type === "car") return {km:10000, months:12, ...manualAlerts};
  const cc = vehicle.engineCc;
  const km = cc === null || cc <= 125 || cc >= 1000 ? 3000 : cc <= 250 ? 4000 : 5000;
  return {km, months:12, alertKm:300, alertDays:30};
}

function addMonths(date, months) {
  const result = new Date(timestamp(date));
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const monthEnd = new Date(result);
  monthEnd.setUTCMonth(monthEnd.getUTCMonth() + 1,0);
  result.setUTCDate(Math.min(day,monthEnd.getUTCDate()));
  return result.toISOString().slice(0,10);
}

function oilSchedule(vehicle) {
  if (!vehicle.oilAuto || isElectric(vehicle) || vehicle.maintenanceList?.deleted?.includes("oil")) return null;
  const rule = vehicle.oilRule ?? oilPolicy(vehicle);
  const now = today();
  const lastChange = state.records.filter(record => record.vehicleId === vehicle.id && record.oilChange && record.date <= now).sort(byDate)[0];
  if (!lastChange) return null;
  const basis = lastChange;
  return {
    vehicleId:vehicle.id, title:maintenanceItem(vehicle,"oil").title, category:"oil", automatic:true, maintenanceKey:"oil",
    targetKm:rule.km === null ? null : basis.odometer + rule.km,
    dueDate:rule.months === null ? "" : addMonths(basis.date,rule.months),
    completionRecordId:null, alertKm:rule.alertKm, alertDays:rule.alertDays, basis
  };
}

function identifiedModel(vehicle) {
  if (vehicle.brand && vehicle.model) return vehicle;
  return vehicleModelNames[vehicle.type]?.get(modelLabelKey(vehicle.name)) ?? {brand:"",model:""};
}

function isElectricGv70(vehicle) {
  if (vehicle.type !== "car" || !["","제네시스","genesis"].includes(modelLabelKey(vehicle.brand ?? ""))) return false;
  const model = modelLabelKey(vehicle.model ?? "");
  return electricGv70Label.test(model) ||
    ((!model || model === "gv70") && electricGv70Label.test(modelLabelKey(vehicle.name ?? "")));
}

function isElectric(vehicle) {
  if (isElectricGv70(vehicle)) return true;
  const {brand,model} = identifiedModel(vehicle);
  const electricModels = {
    "현대":/^(캐스퍼 일렉트릭|아이오닉 [569](?: N)?|넥쏘)$/,
    "기아":/^(레이 EV|EV[34569])$/,
    "제네시스":/^(GV60|G80 전동화 모델|GV70 전동화 모델)$/,
    "쉐보레":/^볼트 (EV|EUV)$/,
    "KGM·쌍용":/^(토레스 EVX|무쏘 EV)$/,
    "BMW":/^i([457]|X[123]?)$/,
    "메르세데스-벤츠":/^EQ[ABCES]$/,
    "아우디":/e-tron/,
    "폭스바겐":/^ID\./,
    "볼보":/^(EX30|EX90|EC40)$/,
    "토요타":/^bZ4X$/,
    "렉서스":/^RZ$/,
    "포르쉐":/^타이칸$/,
    "푸조":/^e-/,
    "닛산":/^리프$/,
    "BMW 모토라드":/^CE 0[24]$/,
    "디앤에이모터스·대림":/^eCITI$/
  };
  return ["테슬라","폴스타","BYD"].includes(brand) ||
    (hasOwn(electricModels,brand) && electricModels[brand].test(model));
}

function hasGv70Model(vehicle) {
  if (vehicle.type !== "car" || isElectricGv70(vehicle)) return false;
  const brand = modelLabelKey(vehicle.brand ?? "");
  return (!brand || ["제네시스","genesis"].includes(brand)) &&
    gv70ModelLabel.test(modelLabelKey(vehicle.model || vehicle.name || ""));
}

function gv70Engine(vehicle) {
  if (gv70Engines.includes(vehicle.gv70?.engine)) return vehicle.gv70.engine;
  const model = modelLabelKey(vehicle.model || "");
  const name = modelLabelKey(vehicle.name || "");
  const trim = [model,name].find(label => gv70ModelLabel.test(label) && !label.endsWith("gv70")) ?? "";
  if (/gv70(?:22|디젤|diesel)/.test(trim)) return "diesel";
  const displacement = trim.match(gv70ModelLabel)?.[1];
  return displacement === "25" ? "2.5T" : displacement === "35" ? "3.5T" : "";
}

function isGasolineGv70(vehicle) {
  return hasGv70Model(vehicle) && ["2.5T","3.5T"].includes(vehicle.gv70?.engine);
}

function gv70Keys(vehicle,group) {
  return group.map(([key]) => key).filter(key => {
    const requirement = gv70Items[key].requirement;
    return !requirement || requirement === "severe" || vehicle.gv70[requirement];
  });
}

function maintenanceItem(vehicle,key) {
  return (isGasolineGv70(vehicle) && gv70Items[key]) || maintenanceItems[key];
}

function defaultMaintenanceGroups(vehicle) {
  if (isGasolineGv70(vehicle)) return gv70Groups.map(group => gv70Keys(vehicle,group));
  if (isRebel1100Dct(vehicle)) return [rebelPrimaryKeys,rebelOtherKeys];
  const electric = isElectric(vehicle);
  const car = vehicle.type === "car";
  const {brand,model} = identifiedModel(vehicle);
  const knownBike = !car && modelsFor("bike",brand).includes(model);
  const bikeHasCooling = knownBike && (
    (brand === "혼다" && /^(PCX|포르자|ADV|CB|NX|레블|XL|NC|X-ADV|NT|CRF|골드윙)/.test(model)) ||
    (brand === "야마하" && model && model !== "볼트 R-Spec")
  );
  return [
    [...(!electric ? ["oil"] : []),"tires","brakes","brakeFluid",...(!electric ? ["engineFilter"] : [])],
    car ? ["cabinFilter","cooling"] :
      [electric || !knownBike ? "drive" : bikeDriveItem(brand,model), ...(!electric && bikeHasCooling ? ["cooling"] : [])]
  ];
}

function bikeDriveItem(brand,model) {
  if (brand === "혼다") {
    if (/^(PCX|비전|리드|포르자 350|ADV160|ADV350)/.test(model)) return "cvtBelt";
    if (model === "골드윙") return "shaft";
    if (model) return "chain";
  }
  if (brand === "야마하") {
    if (/^(NMAX|XMAX|TMAX|트리시티)/.test(model)) return "cvtBelt";
    if (model === "볼트 R-Spec") return "belt";
    if (model) return "chain";
  }
  if (brand === "BMW 모토라드") {
    if (/^C 400/.test(model)) return "cvtBelt";
    if (/^(R |K 1600)/.test(model)) return "shaft";
    if (/^(G 310|F |S 1000|M 1000)/.test(model)) return "chain";
  }
  if (brand === "할리데이비슨" && model) return model.startsWith("팬 아메리카") ? "chain" : "belt";
  if (brand === "스즈키" && model) return model.startsWith("버그만") ? "cvtBelt" : "chain";
  if (model && ["가와사키","두카티","로얄엔필드","KTM","트라이엄프"].includes(brand)) return "chain";
  return "drive";
}

function matchingMaintenance(record) {
  if (record.oilChange) return "oil";
  if (record.maintenanceKey === false) return false;
  if (record.maintenanceKey && record.maintenanceKey !== "oil" &&
      hasOwn(maintenanceItems,record.maintenanceKey) && maintenanceItems[record.maintenanceKey].category === record.category) return record.maintenanceKey;
  const title = record.title;
  if (record.category === "tire" && /타이어/.test(title)) return "tires";
  if (record.category === "brake" && /브레이크|제동/.test(title)) {
    if (/오일|브레이크\s*액|제동\s*액/.test(title)) return /교환|교체/.test(title) ? "brakeFluid" : null;
    return "brakes";
  }
  if (record.category === "filter") {
    if (/공조|에어컨|캐빈/.test(title) && /교환|교체/.test(title)) return "cabinFilter";
    if (/흡기|에어클리너|엔진\s*에어필터/.test(title)) return "engineFilter";
  }
  if (record.category === "inspection" && /냉각수|냉각계/.test(title)) return "cooling";
  if (record.category === "drive") {
    if (/체인/.test(title)) return "chain";
    if (/샤프트/.test(title)) return "shaft";
    if (/CVT.*벨트|스쿠터.*벨트/.test(title)) return "cvtBelt";
    if (/파이널.*벨트/.test(title)) return "belt";
    if (/구동계|드라이브\s*벨트|파이널\s*드라이브/.test(title)) return "drive";
  }
  return null;
}

function maintenanceRule(vehicle,key) {
  if (key === "oil") return {...(vehicle.oilRule ?? oilPolicy(vehicle)),enabled:vehicle.oilAuto};
  const [km,months] = maintenanceItem(vehicle,key)[vehicle.type];
  const saved = vehicle.maintenanceRules?.[key];
  const previous = key === "rebelBrakeFluid" ? vehicle.maintenanceRules?.brakeFluid : null;
  return saved ?? previous ?? {km,months,enabled:true};
}

function maintenanceStatus(vehicle,key,action) {
  if (isGasolineGv70(vehicle) && gv70Items[key] && key !== "oil") return gv70MaintenanceStatus(vehicle,key,action);
  const rule = maintenanceRule(vehicle,key);
  const last = maintenanceHistory(vehicle,key).find(record => record.date <= today());
  if (key === "oil") return {rule,last,schedule:oilSchedule(vehicle)};
  const {title,category,mode} = maintenanceItems[key];
  const once = mode === "once";
  if (!rule.enabled || (rule.km === null && rule.months === null) || (once ? last : !last)) {
    return {rule,last,schedule:null};
  }
  const basis = once ? {date:vehicle.registeredDate,odometer:0} : last;
  return {rule,last,schedule:{vehicleId:vehicle.id, maintenanceKey:key, title, category, automatic:true,
    targetKm:rule.km === null ? null : basis.odometer + rule.km,
    dueDate:rule.months === null ? "" : addMonths(basis.date,rule.months), basis,
    completionRecordId:null,alertKm:Math.min(vehicle.type === "bike" ? 300 : 1000,Math.round((rule.km ?? 0)/5)),
    alertDays:Math.min(30,(rule.months ?? 0)*5)}};
}

function maintenanceHistory(vehicle,key) {
  const matchingKeys = key === "drive" ? ["drive","chain","cvtBelt","belt","shaft"] :
    key === "rebelBrakeFluid" ? [key,"brakeFluid"] : [key];
  return state.records.filter(record => record.vehicleId === vehicle.id &&
    (matchingKeys.includes(record.maintenanceKey) ||
      (key === "rebelChainLube" && record.maintenanceKey === "chain" && /윤활/.test(record.title)) ||
      (key === "gvAirFilter" && record.maintenanceKey === "engineFilter" && /교환|교체/.test(record.title)) ||
      (key === "gvCoolant" && record.maintenanceKey === "cooling" && /냉각수.*(?:교환|교체)/.test(record.title)) ||
      (key === "gvRotation" && record.maintenanceKey === "tires" && /타이어.*위치.*(?:교환|교체)/.test(record.title)))).sort(byDate);
}

function gv70MaintenanceStatus(vehicle,key,action) {
  const item = gv70Items[key];
  const replacement = item.replacement && action === "replace";
  const expected = replacement ? "replace" : item.action;
  const rule = replacement ? {km:120000,months:null,enabled:vehicle.gv70.severe} : maintenanceRule(vehicle,key);
  const last = maintenanceHistory(vehicle,key).find(record => record.date <= today() &&
    (record.maintenanceAction ?? (record.maintenanceKey !== key ||
      ["cabinFilter","brakeFluid"].includes(key) ? expected : null)) === expected);
  const first = item.first && !last;
  const [km,months] = first ? item.first : [rule.km,rule.months];
  const firstDistance = first || replacement || item.requirement === "severe";
  const basis = last ?? (firstDistance ? {date:vehicle.gv70.inService,odometer:0} : null);
  const targetKm = basis && km !== null ? basis.odometer + km : null;
  const dueDate = basis?.date && months !== null ? addMonths(basis.date,months) : "";
  if (!rule.enabled || (item.requirement === "severe" && !vehicle.gv70.severe) || (targetKm === null && !dueDate)) {
    return {rule,last,schedule:null};
  }
  const title = item.title + (replacement ? " 교체 (가혹 조건)" : expected === "check" ? " 점검" :
    item.requirement === "severe" ? " 교체 (가혹 조건)" : "");
  return {rule,last,schedule:{vehicleId:vehicle.id,maintenanceKey:key,maintenanceAction:expected,title,
    category:item.category,automatic:true,targetKm,dueDate,basis,completionRecordId:null,
    alertKm:Math.min(1000,Math.round((km ?? 0)/5)),alertDays:Math.min(30,(months ?? 0)*5)}};
}

function maintenanceSchedules(vehicle,key) {
  const schedule = maintenanceStatus(vehicle,key).schedule;
  const item = maintenanceItem(vehicle,key);
  const replacement = item.replacement ? maintenanceStatus(vehicle,key,"replace").schedule : null;
  return [schedule,replacement].filter(Boolean);
}

function legacyMaintenanceKeys(vehicle,defaults) {
  if (!isGasolineGv70(vehicle) && !isRebel1100Dct(vehicle)) return [];
  return Object.keys(vehicle.maintenanceRules ?? {}).filter(key =>
    !defaults.includes(key) && !key.startsWith("gv") && !key.startsWith("rebel") &&
    maintenanceItems[key]?.[vehicle.type] && !(key === "brakeFluid" && isRebel1100Dct(vehicle)));
}

function applicableMaintenanceGroups(vehicle) {
  const [primary,other] = defaultMaintenanceGroups(vehicle);
  return [primary,[...other,...legacyMaintenanceKeys(vehicle,[...primary,...other])]];
}

function maintenanceGroups(vehicle) {
  const defaults = applicableMaintenanceGroups(vehicle);
  const settings = vehicle.maintenanceList ?? {};
  const applicable = defaults.flat().filter(key => !settings.deleted?.includes(key));
  const primary = settings.primary ?? [];
  const other = settings.other ?? [];
  const ordered = [...primary,...other];
  return [primary,other].map((order,index) => [
    ...order.filter(key => applicable.includes(key)),
    ...defaults[index].filter(key => applicable.includes(key) && !ordered.includes(key))
  ]);
}

function maintenanceKeys(vehicle) {
  return maintenanceGroups(vehicle).flat();
}

function allSchedules() {
  return state.vehicles.reduce((schedules,vehicle) => schedules.concat(
    maintenanceKeys(vehicle).flatMap(key => maintenanceSchedules(vehicle,key))),state.schedules);
}

function scheduleInfo(schedule) {
  const vehicle = findVehicle(schedule.vehicleId);
  const days = schedule.dueDate ? Math.round((timestamp(schedule.dueDate) - timestamp(today())) / dayMillis) : null;
  const km = schedule.targetKm === null ? null : schedule.targetKm - vehicle.odometer;
  const {alertKm,alertDays} = schedule.automatic ? schedule : manualAlerts;
  let status = "planned";
  if (schedule.completionRecordId) status = "done";
  else if ((days !== null && days < 0) || (km !== null && km < 0)) status = "overdue";
  else if (days === 0 || km === 0) status = "due";
  else if ((days !== null && days <= alertDays) || (km !== null && km <= alertKm)) status = "soon";
  const remainingDistance = km === null ? "" : km === 0 ? "정비 거리 도달" : distance(Math.abs(km)) + (km < 0 ? " 초과" : " 남음");
  const dayLabel = days === null ? "" : days === 0 ? "오늘" : (days < 0 ? "D+" : "D−") + Math.abs(days);
  const dayPriority = days === null ? Infinity : days / Math.max(1,alertDays);
  const kmPriority = km === null ? Infinity : km / Math.max(1,alertKm);
  const primaryIsDays = km === null || (status !== "planned" && dayPriority < kmPriority);
  const primary = primaryIsDays ? dayLabel : remainingDistance;
  return {status, primary, primaryIsDays, km, days, remainingDistance, dayLabel,
    sub:[remainingDistance,dayLabel].filter(Boolean).join(" · "), priority:Math.min(dayPriority,kmPriority)};
}

function sortSchedules(rows) {
  return [...rows].sort((a,b) => {
    const first = scheduleInfo(a);
    const second = scheduleInfo(b);
    return Number(first.status === "done") - Number(second.status === "done") || first.priority - second.priority;
  });
}

function route() {
  const [name, id] = location.hash.slice(1).split("/");
  return {page:hasOwn(pages,name) ? name : "dashboard", id:hasValidRouteId(id) ? id : ""};
}
function hasValidRouteId(id) {
  return typeof id === "string" && /^[a-z0-9-]{1,80}$/i.test(id);
}
function go(page) {
  if (location.hash !== "#" + page) location.hash = page;
  else render();
}

function button(label, action, options = {}) {
  const {symbol, kind = "plain", id, extra = ""} = options;
  return `<button type="button" class="btn btn-${kind} ${extra}" data-action="${action}"${id ? ` data-id="${escapeHTML(id)}"` : ""}>${symbol ? icon(symbol) : ""}${escapeHTML(label)}</button>`;
}

function simpleLink(label, page, kind = "link", symbol = "arrow") {
  return `<a class="btn btn-${kind}" href="#${page}">${escapeHTML(label)}${symbol ? icon(symbol) : ""}</a>`;
}

function navItem(key, page, mobile = false) {
  const {label, short, icon:symbol} = pages[key];
  return `<a class="nav-item" href="#${key}" ${page === key ? 'aria-current="page"' : ""}>${icon(symbol)}<span>${mobile ? short : label}</span></a>`;
}

function renderNavigation(page) {
  const mainNav = Object.keys(pages).filter(key => key !== "data");
  const totalAlerts = allSchedules().filter(item => ["soon","due","overdue"].includes(scheduleInfo(item).status)).length;
  const branding = '<img src="icon.svg" alt=""><span>차고노트</span>';
  document.querySelector("#sidebar").innerHTML = `<a class="brand" href="#dashboard">${branding}</a>
    <nav aria-label="주요 메뉴">${mainNav.map(key => navItem(key,page)).join("")}<div class="nav-rule"></div>${navItem("data",page)}</nav>
    <div class="sidebar-bottom">${hasSample() ? `<div class="sample-note"><strong>${icon("info")}예시 데이터 사용 중</strong>
      <p>가상 차량과 정비 기록이 들어 있습니다.</p><button type="button" data-action="clear-sample">예시 데이터 삭제</button></div>` : ""}</div>`;
  document.querySelector("#topbar").innerHTML = `<span class="topbar-title">${pages[page].label}</span>
    <a class="mobile-brand" href="#dashboard">${branding}</a><div class="topbar-right">
    <span class="today">${icon("calendar")}${headerDate.format(new Date())}</span>
    <a class="icon-btn" href="#schedules" aria-label="임박하거나 지난 정비 일정 ${totalAlerts}건">${icon("bell")}${totalAlerts ? '<span class="bell-dot"></span>' : ""}</a>
    </div>`;
  document.querySelector("#mobile-nav").innerHTML = Object.keys(pages).map(key => navItem(key,page,true)).join("");
}

function empty(title, message = "", action = "", compact = false) {
  return `<div class="empty${compact ? " compact" : ""}">${!compact ? icon("note") : ""}<strong>${escapeHTML(title)}</strong>${message ? `<p>${escapeHTML(message)}</p>` : ""}${action}</div>`;
}

function metric(label,value,unit,symbol,color,page) {
  return `<a class="metric" href="#${page}"><span class="metric-icon ${color}">${icon(symbol)}</span>
    <span><span class="metric-label">${label}</span><strong class="metric-value num">${reading(value)}<small>${unit}</small></strong></span></a>`;
}

function vehicleType(vehicle) {
  const label = vehicle.type === "bike" ? "이륜차" : "자동차";
  return `<span class="vehicle-type ${vehicle.type}">${icon(vehicle.type)}${label}${vehicle.engineCc ? " · " + reading(vehicle.engineCc) + "cc" : ""}</span>`;
}

function vehicleImage(vehicle) {
  if (vehicle.photoData) return {src:vehicle.photoData,label:"내 차량 사진"};
  const {brand,model} = identifiedModel(vehicle);
  if (vehicle.photo === "gv70" || (brand === "제네시스" && model === "GV70")) {
    return {src:"assets/gv70.webp",label:"GV70 대표 이미지",style:"photo-gv70"};
  }
  if (vehicle.photo === "rebel" || (brand === "혼다" && /^레블 1100/.test(model))) {
    return {src:"assets/rebel.webp",label:"레블 1100 DCT SE 대표 이미지",style:"photo-rebel"};
  }
  const entry = vehiclePhotos[[vehicle.type,brand,model].join("|")];
  return entry ? {...entry,src:"assets/models/" + entry.file + ".webp",label:"차종 대표 사진"} : null;
}

function vehicleCard(vehicle) {
  const photo = vehicleImage(vehicle);
  const oil = oilSchedule(vehicle);
  const timing = oil && scheduleInfo(oil);
  return `<a class="vehicle${photo ? " demo-photo" : ""}" href="#vehicles/${escapeHTML(vehicle.id)}">
    ${photo ? `<img class="vehicle-photo ${photo.style ?? ""}" src="${escapeHTML(photo.src)}" loading="lazy" alt="">` : `<span class="vehicle-ghost">${icon(vehicle.type)}</span>`}
    ${vehicleType(vehicle)}
    <h3>${escapeHTML(vehicle.name)}</h3>
    <span class="vehicle-meta">${vehicle.year ? vehicle.year + "년식" : "누적 주행거리"}${vehicle.sample ? " · 예시" : ""}</span>
    <strong class="vehicle-mileage num">${icon("gauge")}${reading(vehicle.odometer)} <small>km</small></strong>
    ${timing ? `<span class="vehicle-maintenance ${timing.status}">${icon("drop")}엔진오일 · ${timing.primary}</span>` : ""}
    <span class="vehicle-arrow">${icon("chevron")}</span>
    </a>`;
}

function categoryIcon(key) {
  const {icon:symbol, color} = categories[key];
  return `<span class="list-icon ${color}">${icon(symbol)}</span>`;
}

function listRecord(record) {
  return `<button type="button" class="list-row" data-action="edit-record" data-id="${escapeHTML(record.id)}">
    ${categoryIcon(record.category)}<span class="list-main"><strong>${escapeHTML(record.title)}</strong><span>${escapeHTML(findVehicle(record.vehicleId).name)} · ${shortDate(record.date)}</span></span>
    <span class="list-value"><strong class="num">${won(record.cost)}</strong></span>
    </button>`;
}

function statusChip(status) {
  return `<span class="status ${status}">${statusLabels[status]}</span>`;
}

function listSchedule(schedule) {
  const data = scheduleInfo(schedule);
  const vehicleName = escapeHTML(findVehicle(schedule.vehicleId).name);
  return `<button type="button" class="list-row schedule-summary" data-action="${schedule.automatic ? "edit-maintenance-rule" : "edit-schedule"}" data-id="${escapeHTML(schedule.automatic ? schedule.vehicleId + ":" + schedule.maintenanceKey : schedule.id)}">
    ${categoryIcon(schedule.category)}<span class="schedule-summary-content">
      <span class="schedule-summary-heading"><strong>${escapeHTML(schedule.title)}</strong>${statusChip(data.status)}</span>
      <span class="schedule-summary-identity">${scheduleKind(schedule)}<span class="schedule-vehicle" title="${vehicleName}">${vehicleName}</span></span>
      <span class="schedule-summary-timing">${data.remainingDistance ? `<span>${data.remainingDistance}</span>` : ""}${data.dayLabel ? `<span>${data.dayLabel}</span>` : ""}</span>
    </span>
    </button>`;
}

function scheduleKind(schedule) {
  return `<span class="schedule-kind ${schedule.automatic ? "automatic" : "manual"}">${schedule.automatic ? "자동 계산" : "직접 등록"}</span>`;
}

function summaryPanel(title, rows, getRow, emptyMessage, link = "") {
  return `<section class="panel"><div class="section-heading"><h2>${title}</h2>${link}</div>
    <div class="list">${rows.length ? rows.map(getRow).join("") : empty(emptyMessage,"","",true)}</div></section>`;
}

function dashboard() {
  const pending = allSchedules().filter(item => !item.completionRecordId);
  const currentYear = today().slice(0,4);
  const yearlyCost = state.records.filter(item => item.date.startsWith(currentYear)).reduce((sum,item) => sum + item.cost,0);
  return `<section class="hero">
    <img class="hero-image" src="assets/garage.webp" alt="" fetchpriority="high">
    <div class="hero-body">
      <h1>내 차고의<br><span>모든 정비</span></h1>
      <p>다음 정비와 기록을 한곳에서.</p>
      ${button("정비 기록 추가","add-record",{kind:"primary",symbol:"plus"})}
    </div>
  </section>
  <div class="metrics" aria-label="정비 현황">
    ${metric("등록 차량",state.vehicles.length,"대","car","","vehicles")}
    ${metric("정비 예정",pending.length,"건","clock","orange","schedules")}
    ${metric("올해 정비비",yearlyCost,"원","bag","blue","costs")}
    ${metric("정비 기록",state.records.length,"건","note","gray","records")}
  </div>
  <section aria-labelledby="vehicles-heading">
    <div class="section-heading"><h2 id="vehicles-heading">내 차량 <span class="count">${state.vehicles.length}</span></h2>
      ${button("차량 추가","add-vehicle",{symbol:"plus"})}</div>
    ${state.vehicles.length ? `<div class="vehicle-grid">${state.vehicles.map(vehicleCard).join("")}</div>`
      : empty("등록된 차량이 없습니다.","자동차나 이륜차를 추가해 정비를 기록하세요.")}
  </section>`;
}

function pageHeading(title, description = "", actions = "") {
  return `<div class="page-head"><div><h1>${title}</h1>${description ? `<p>${description}</p>` : ""}</div>${actions ? `<div class="page-actions">${actions}</div>` : ""}</div>`;
}

function oilInterval(rule) {
  return [rule.km === null ? "" : distance(rule.km), rule.months === null ? "" : rule.months + "개월"].filter(Boolean).join(" 또는 ");
}

function vehiclePhotoPanel(vehicle) {
  const photo = vehicleImage(vehicle);
  const attribution = photo?.source
    ? `<a href="${escapeHTML(photo.source)}">사진 출처</a> · ${escapeHTML(photo.author || "Wikimedia Commons")} · ${photo.licenseUrl
      ? `<a href="${escapeHTML(photo.licenseUrl)}">${escapeHTML(photo.license)}</a>` : escapeHTML(photo.license)} · 크기 조정`
    : "";
  return `<div class="detail-vehicle-media">
    ${photo ? `<img src="${escapeHTML(photo.src)}" alt="${escapeHTML(vehicle.name + " " + photo.label)}">`
      : `<div class="vehicle-photo-placeholder">${icon(vehicle.type)}<span>등록된 차량 사진 없음</span></div>`}
    <div class="photo-tools">${button("사진 선택","pick-vehicle-photo",{id:vehicle.id})}
      ${vehicle.photoData ? button("기본 사진으로","reset-vehicle-photo",{id:vehicle.id,kind:"link"}) : ""}</div>
    ${photo ? `<p class="photo-caption">${escapeHTML(photo.label)}${attribution ? " · " + attribution : ""}</p>` : ""}
  </div>`;
}

function maintenanceIntervalLabel(rule,mode) {
  const interval = oilInterval(rule);
  return interval ? (mode === "once" ? "최초 " + interval : interval + "마다") : maintenanceModeLabels[mode];
}

function gv70IntervalLabel(item,rule) {
  if (item.mode && rule.km === null && rule.months === null) return maintenanceModeLabels[item.mode];
  const interval = oilInterval(rule);
  const action = item.action === "check" || item.requirement === "severe" ? " " + gv70ActionLabels[item.action] : "";
  const repeat = interval + action;
  if (item.first) {
    const [km,months] = item.first;
    return "최초 " + oilInterval({km,months}) + action + ", 이후 " + repeat;
  }
  if (item.replacement) return repeat + " / 120,000 km 교체 (가혹 조건)";
  if (item.requirement === "severe") return repeat + " (가혹 조건)";
  return repeat + (item.recommended ? " · 차고앱 권장 관리 기준" : "");
}

const maintenancePartIcons = {
  oilFilter:'<ellipse cx="12" cy="5.5" rx="6" ry="2.5"/><path d="M6 5.5v12c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-12M9 10v6m3-5v6m3-7v6"/>',
  airFilter:'<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M6.5 15.5 9 8.5l3 7 3-7 2.5 7"/>',
  cabinFilter:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 10h8m-8 4h8m-8 3h8"/>',
  pad:'<path d="M5 18v-5a7 7 0 0 1 14 0v5h-4v-5a3 3 0 0 0-6 0v5Z"/><path d="M7 18v2m10-2v2"/>',
  disc:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 6v.1m4 2v.1m2 4v.1m-2 4v.1m-4 2v.1m-4-2v.1m-2-4v.1m2-4v.1"/>',
  wiper:'<path d="M3 8a17 17 0 0 1 18 0l-3 9H6Zm9 11 4-10M8 12l9-4"/>',
  battery:'<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M7 7V4m10 3V4m-11 9h5m-2.5-2.5v5M15 13h3"/>',
  plug:'<path d="m14 4 6 6-6 6-6-6Zm-6 6-4 4 6 6 4-4M4 14l-2 2m8 4-2 2m10-14 3-3m-1-1 2 2"/>',
  belt:'<path d="M8 6h8a6 6 0 0 1 0 12H8A6 6 0 0 1 8 6Z"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="12" r="2"/>',
  coolant:'<path d="M11 4a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0ZM13 8v9m-9 2 2-1 2 1m10-1 2 1 2-1"/>'
};
Object.assign(icons,maintenancePartIcons);

function maintenanceIcon(title,category) {
  const parts = [
    [/오일\s*필터/, "oilFilter"], [/에어컨 필터|공조 필터/, "cabinFilter"], [/에어필터/, "airFilter"],
    [/브레이크 패드/, "pad"], [/브레이크 디스크/, "disc"], [/와이퍼/, "wiper"],
    [/배터리/, "battery"], [/점화플러그/, "plug"], [/벨트/, "belt"], [/냉각수|냉각 계통/, "coolant"]
  ];
  const {icon:symbol,color} = categories[category];
  const matched = category === "oil" ? symbol : parts.find(([pattern]) => pattern.test(title))?.[1];
  return `<span class="list-icon maintenance-icon ${color}">${icon(matched ?? symbol)}</span>`;
}

const compactKm = value => reading(value) + "km";
const compactDate = date => shortDate(date.slice(2));
const monthLabel = date => `${date.slice(2,4)}년 ${Number(date.slice(5,7))}월`;

function maintenanceProgress(schedule) {
  const timing = scheduleInfo(schedule);
  const limits = [
    {remaining:timing.km, interval:schedule.targetKm === null ? 0 : schedule.targetKm - schedule.basis.odometer,
      alert:schedule.alertKm, target:schedule.targetKm === null ? "" : compactKm(schedule.targetKm),
      remainingLabel:timing.km === null ? "" : compactKm(Math.abs(timing.km))},
    {remaining:timing.days, interval:schedule.dueDate ?
      (timestamp(schedule.dueDate) - timestamp(schedule.basis.date)) / dayMillis : 0,
      alert:schedule.alertDays, target:schedule.dueDate ? monthLabel(schedule.dueDate) : "",
      remainingLabel:timing.days === null ? "" : reading(Math.abs(timing.days)) + "일"}
  ].filter(limit => limit.interval > 0 && limit.remaining !== null);
  for (const limit of limits) {
    limit.fraction = 1 - limit.remaining / limit.interval;
    limit.rank = limit.remaining < 0 ? 3 : limit.remaining === 0 ? 2 : limit.remaining <= limit.alert ? 1 : 0;
  }
  limits.sort((a,b) => b.rank - a.rank || b.fraction - a.fraction);
  const active = limits[0];
  const text = timing.status === "planned" ? active.target : active.remaining === 0 ? "정비 시점" :
    active.remainingLabel + (active.remaining < 0 ? " 초과" : " 남음");
  return {text,status:timing.status,rank:active.rank,fraction:active.fraction,max:active.interval,
    used:Math.min(active.interval,Math.max(0,active.interval - active.remaining))};
}

function maintenanceRowState(vehicle,key) {
  const item = maintenanceItem(vehicle,key);
  const {rule,last,schedule} = maintenanceStatus(vehicle,key);
  const replacement = item.replacement ? maintenanceStatus(vehicle,key,"replace") : null;
  const choices = [
    ...(schedule ? [{...maintenanceProgress(schedule),last}] : []),
    ...(replacement?.schedule ? [{...maintenanceProgress(replacement.schedule),last:replacement.last}] : [])
  ].sort((a,b) => b.rank - a.rank || b.fraction - a.fraction);
  if (choices.length) return choices[0];
  const text = !rule.enabled ? "알림 꺼짐" : item.mode === "once" && last ? "완료" :
    item.requirement === "severe" && !vehicle.gv70.severe ? "가혹 조건" :
    rule.km === null && rule.months === null ? maintenanceModeLabels[item.mode] : "기록 필요";
  return {text,status:"neutral",last};
}

let editingMaintenance = "";
let openMaintenanceGroups = null;

function maintenancePanel(vehicle) {
  const rebel = isRebel1100Dct(vehicle);
  const groups = maintenanceGroups(vehicle);
  const editing = editingMaintenance === vehicle.id;
  const rows = (keys,groupIndex) => keys.map((key,index) => {
    const {title,category} = maintenanceItem(vehicle,key);
    const {text,status,last,max,used} = maintenanceRowState(vehicle,key);
    const ref = escapeHTML(vehicle.id + ":" + key);
    const stateLabel = statusLabels[status];
    return `<div class="maintenance-entry" data-key="${key}">
    <button type="button" class="maintenance-row ${status}" data-action="view-maintenance" data-id="${ref}"${rebel && rebelPriorityKeys.has(key) ? ' data-priority="highest"' : ""}>
      ${maintenanceIcon(title,category)}
      <span class="maintenance-title">
        <strong>${title}</strong>
        ${max ? `<meter min="0" max="${max}" value="${used}" aria-label="${title} 사용한 주기" aria-valuetext="${Math.round(100 * used / max)}% 사용 · ${text}"></meter>`
          : '<span class="maintenance-track" aria-hidden="true"></span>'}
        <small>${last ? compactDate(last.date) + " · " + compactKm(last.odometer) : "정비 기록 없음"}</small>
      </span>
      <span class="maintenance-next"><span>${text}</span>${stateLabel && text !== stateLabel ? `<small>${stateLabel}</small>` : ""}</span>
    </button>
    ${editing ? `<div class="maintenance-edit-actions">
      <button type="button" class="btn btn-plain maintenance-up" aria-label="위로 이동" data-action="shift-maintenance" data-id="${ref}:-1"${index === 0 ? " disabled" : ""}>${icon("chevron")}</button>
      <button type="button" class="btn btn-plain maintenance-down" aria-label="아래로 이동" data-action="shift-maintenance" data-id="${ref}:1"${index === keys.length - 1 ? " disabled" : ""}>${icon("chevron")}</button>
      ${button(groupIndex === 0 ? "기타로 이동" : "필수로 이동","move-maintenance",{id:ref})}
      ${button("삭제","delete-maintenance",{id:ref,kind:"danger"})}
    </div>` : ""}
    </div>`;
  }).join("");
  const group = (title,keys,groupIndex) => `<details class="maintenance-group" data-group="${groupIndex}"${(openMaintenanceGroups?.[groupIndex] ?? groupIndex === 0) ? " open" : ""}>
    <summary>${title} <span class="maintenance-count" aria-label="${keys.length}개">${keys.length}</span>${icon("chevron")}</summary>
    <div class="maintenance-list" data-group="${groupIndex}">${keys.length ? rows(keys,groupIndex) : '<p class="maintenance-empty">적용 항목 없음</p>'}</div>
  </details>`;
  const restorable = applicableMaintenanceGroups(vehicle).flat().filter(key => vehicle.maintenanceList?.deleted?.includes(key));
  return `<section class="panel maintenance-panel" data-vehicle="${escapeHTML(vehicle.id)}" aria-label="정비 항목">
    <div class="maintenance-toolbar">
      ${editing ? '<p>길게 눌러 순서를 바꾸거나 필수·기타로 이동할 수 있습니다.</p>' : ""}
      ${editing && restorable.length ? button("삭제 항목 복구","restore-maintenance-menu",{id:vehicle.id}) : ""}
      ${button(editing ? "완료" : "편집","toggle-maintenance-edit",{id:vehicle.id,kind:editing ? "dark" : "plain"})}
    </div>
    ${hasGv70Model(vehicle) && !gv70Engine(vehicle) ? `<div class="maintenance-spec">
      <p>가솔린 GV70의 차종별 정비 목록을 보려면 엔진과 차량 사양을 확인하세요.</p>
      ${button("GV70 사양 확인","edit-vehicle",{id:vehicle.id})}</div>` : ""}
    ${group("필수 정비 항목",groups[0],0)}
    ${group("기타 정비 항목",groups[1],1)}
    ${!editing ? `<div class="maintenance-footer">${button("정비 기록 추가","add-record",{id:vehicle.id,symbol:"plus",kind:"dark"})}</div>` : ""}
  </section>`;
}

function maintenanceDetail(vehicle,key) {
  const item = maintenanceItem(vehicle,key);
  const {rule} = maintenanceStatus(vehicle,key);
  const row = maintenanceRowState(vehicle,key);
  const {last} = row;
  const ref = vehicle.id + ":" + key;
  const interval = isGasolineGv70(vehicle) && gv70Items[key] ? gv70IntervalLabel(item,rule) : maintenanceIntervalLabel(rule,item.mode);
  const schedules = maintenanceSchedules(vehicle,key);
  const scheduleDetails = schedules.map(schedule => {
    const timing = scheduleInfo(schedule);
    const days = timing.days === null ? "—" : timing.days === 0 ? "오늘" :
      reading(Math.abs(timing.days)) + (timing.days < 0 ? "일 초과" : "일 남음");
    return `<section class="maintenance-detail-schedule">
      <h3>${item.replacement ? gv70ActionLabels[schedule.maintenanceAction] + " · " : ""}${statusLabels[timing.status]}</h3>
      <dl><dt>다음 예정일</dt><dd>${schedule.dueDate ? shortDate(schedule.dueDate) : "—"}</dd>
        <dt>다음 예정 주행거리</dt><dd>${schedule.targetKm === null ? "—" : compactKm(schedule.targetKm)}</dd>
        <dt>남은 거리</dt><dd>${timing.remainingDistance || "—"}</dd><dt>남은 기간</dt><dd>${days}</dd></dl>
    </section>`;
  }).join("");
  const history = maintenanceHistory(vehicle,key);
  dialogForm(item.title,`<div class="maintenance-detail-copy">
    <dl><dt>현재 상태</dt><dd>${statusLabels[row.status] ?? row.text}</dd><dt>정비 주기</dt><dd>${interval}</dd>
      <dt>마지막 정비일</dt><dd>${last ? shortDate(last.date) : "—"}</dd>
      <dt>마지막 정비 주행거리</dt><dd>${last ? compactKm(last.odometer) : "—"}</dd></dl>
    ${scheduleDetails || "<p>계산된 다음 정비 일정이 없습니다.</p>"}
    ${item.first && !last && !vehicle.gv70?.inService ? '<p>기간 계산에는 최초 운행일이 필요합니다.</p>' : ""}
    <h3>정비 이력</h3>
    ${history.length ? history.map(record => listRecord(record)).join("") : "<p>정비 기록이 없습니다.</p>"}
    </div>`,{confirm:true,secondary:
      button(history.length ? "정비 기록 추가" : "첫 기록 입력","record-maintenance",{id:ref,kind:"dark"}) +
      button("주기 수정","edit-maintenance-rule",{id:ref})});
}

function vehiclesPage(id) {
  const vehicle = findVehicle(id);
  if (!vehicle) {
    return pageHeading("내 차량","자동차와 이륜차의 누적 주행거리를 관리하세요.",button("차량 추가","add-vehicle",{kind:"dark",symbol:"plus"}))
      + (state.vehicles.length ? `<div class="vehicle-grid">${state.vehicles.map(vehicleCard).join("")}</div>` : empty("등록된 차량이 없습니다."));
  }
  const records = state.records.filter(record => record.vehicleId === id).sort(byDate);
  const schedules = sortSchedules(state.schedules.filter(schedule => schedule.vehicleId === id && !schedule.completionRecordId));
  const plannedCount = schedules.length + maintenanceKeys(vehicle).flatMap(key => maintenanceSchedules(vehicle,key)).length;
  const preset = isRebel1100Dct(vehicle) ? rebel1100Dct : null;
  const rebelSe = preset && modelLabelKey(vehicle.model || vehicle.name).endsWith("se");
  return `${simpleLink("내 차량 목록","vehicles","link","back")}
    ${pageHeading(escapeHTML(vehicle.name),"",button("차량 정보 수정","edit-vehicle",{symbol:"edit",id}) +
       button("주행거리 갱신","edit-odometer",{kind:"dark",symbol:"gauge",id}))}
    <section class="panel vehicle-overview">${vehiclePhotoPanel(vehicle)}
      <div class="detail-card"><div>${vehicleType(vehicle)}<h2>${vehicle.year ? vehicle.year + "년식" : "차량 정보"}</h2><p>정비 기록 ${records.length}건 · 정비 예정 ${plannedCount}건</p>
      ${preset ? `<p>${preset.manufacturer} ${preset.model}${rebelSe ? " SE" : " (" + preset.code + ")"} · ${reading(vehicle.engineCc ?? preset.engineCc)}cc · ${preset.transmission} · ${preset.drive} · ${preset.cooling}</p>` : ""}</div>
      <div class="detail-meter"><span>누적 주행거리</span><strong class="num">${distance(vehicle.odometer)}</strong></div></div></section>
    ${maintenancePanel(vehicle)}
    <div class="vehicle-detail">
      ${summaryPanel("정비 일정",schedules,listSchedule,"예정된 정비가 없습니다.",button("일정 추가","add-schedule",{symbol:"plus",id,kind:"link"}))}
      ${summaryPanel("정비 기록",records,listRecord,"등록된 기록이 없습니다.",button("기록 추가","add-record",{symbol:"plus",id,kind:"link"}))}
    </div>`;
}

function option(value,label,current) {
  return `<option value="${escapeHTML(value)}"${value === current ? " selected" : ""}>${escapeHTML(label)}</option>`;
}
function vehicleOptions(current, includeAll = false) {
  return (includeAll ? option("","전체 차량",current) : "") + state.vehicles.map(vehicle => option(vehicle.id,vehicle.name,current)).join("");
}
function categoryOptions(current, includeAll = false) {
  return (includeAll ? option("","전체 항목",current) : "") + Object.entries(categories).map(([key,val]) => option(key,val.label,current)).join("");
}

function matchingRecords() {
  const query = filters.query.toLocaleLowerCase("ko-KR").trim();
  return state.records.filter(record =>
    (!filters.vehicle || record.vehicleId === filters.vehicle) &&
    (!filters.category || record.category === filters.category) &&
    (!query || [record.title, record.shop, record.note, findVehicle(record.vehicleId).name].some(value => value.toLocaleLowerCase("ko-KR").includes(query)))
  ).sort(byDate);
}

function recordTable(records) {
  if (!records.length) return empty("표시할 정비 기록이 없습니다.");
  const rows = records.map(record => `<tr>
    <td class="num">${shortDate(record.date)}</td>
    <td>${escapeHTML(findVehicle(record.vehicleId).name)}</td>
    <td><strong>${escapeHTML(record.title)}</strong><span class="muted">${categories[record.category].label}${record.shop ? " · " + escapeHTML(record.shop) : ""}</span></td>
    <td class="num">${distance(record.odometer)}</td>
    <td class="money num">${won(record.cost)}</td>
    <td>${button("상세","edit-record",{id:record.id,kind:"link",symbol:"chevron"})}</td></tr>`).join("");
  return `<div class="table-wrap" tabindex="0" aria-label="정비 기록 표"><table>
    <thead><tr><th scope="col">정비일</th><th scope="col">차량</th><th scope="col">정비 내용</th><th scope="col">주행거리</th><th scope="col">비용</th><th scope="col">관리</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

function recordsPage() {
  const records = matchingRecords();
  return pageHeading("정비 기록","차량별 작업 내용과 비용을 확인하세요.",
    button("CSV 내보내기","export-csv",{symbol:"download"}) + button("정비 기록 추가","add-record",{kind:"dark",symbol:"plus"}))
    + `<div class="filters">
      <select id="record-vehicle" aria-label="차량으로 기록 필터링">${vehicleOptions(filters.vehicle,true)}</select>
      <select id="record-category" aria-label="항목으로 기록 필터링">${categoryOptions(filters.category,true)}</select>
      <input id="record-search" type="search" aria-label="정비 기록 검색" placeholder="정비 항목, 정비소, 메모 검색" value="${escapeHTML(filters.query)}">
      <span class="filter-count" id="record-count">${records.length}건</span>
    </div><div id="record-results">${recordTable(records)}</div>`;
}

function scheduleCard(schedule) {
  const timing = scheduleInfo(schedule);
  const vehicleName = escapeHTML(findVehicle(schedule.vehicleId).name);
  const record = findRecord(schedule.completionRecordId);
  const date = record?.date || schedule.dueDate;
  const targetKm = record ? record.odometer : schedule.targetKm;
  const ref = schedule.vehicleId + ":" + schedule.maintenanceKey;
  const gv70Replacement = schedule.maintenanceAction === "replace" && gv70Items[schedule.maintenanceKey]?.replacement;
  const controls = schedule.automatic
    ? button("정비 기록","record-maintenance",{id:gv70Replacement ? ref + ":replace" : ref,kind:"dark",symbol:"check"}) +
      (gv70Replacement ? "" : button("주기 수정","edit-maintenance-rule",{id:ref}))
    : (record ? button("기록 보기","edit-record",{id:record.id})
      : button("정비 완료","complete-schedule",{id:schedule.id,kind:"dark",symbol:"check"})) +
      button(record ? "상세" : "수정","edit-schedule",{id:schedule.id});
  return `<article class="schedule-card">
    <header class="schedule-card-heading">${categoryIcon(schedule.category)}<h3>${escapeHTML(schedule.title)}</h3>${statusChip(timing.status)}</header>
    <div class="schedule-card-body">
      <div class="schedule-identity">${scheduleKind(schedule)}<span class="schedule-vehicle" title="${vehicleName}">${vehicleName}</span></div>
      <dl class="schedule-facts">
        ${date ? `<div><dt>${record ? "실제 정비일" : "예정일"}</dt><dd><span class="num">${shortDate(date)}</span>${!record && timing.dayLabel ? `<small>${timing.dayLabel}</small>` : ""}</dd></div>` : ""}
        ${targetKm !== null ? `<div><dt>${record ? "정비 당시 주행거리" : "목표 누적 주행거리"}</dt><dd><span class="num">${distance(targetKm)}</span>${!record && timing.remainingDistance ? `<small>${timing.remainingDistance}</small>` : ""}</dd></div>` : ""}
      </dl>
    </div>
    <footer class="actions schedule-card-actions">${controls}</footer></article>`;
}

function missingMaintenanceHistory(vehicleId = "") {
  return state.vehicles.filter(vehicle => !vehicleId || vehicle.id === vehicleId).map(vehicle => ({
    vehicle,keys:maintenanceKeys(vehicle).filter(key => {
      const {rule,last,schedule} = maintenanceStatus(vehicle,key);
      const item = maintenanceItem(vehicle,key);
      return rule.enabled && !last && !schedule && item.mode !== "once" &&
        item.requirement !== "severe" && (rule.km !== null || rule.months !== null);
    })
  })).filter(entry => entry.keys.length);
}

function missingHistoryPanel() {
  const missing = missingMaintenanceHistory(filters.scheduleVehicle);
  const count = missing.reduce((total,entry) => total + entry.keys.length,0);
  if (!count) return "";
  return `<details class="panel missing-history"><summary>기준 기록이 필요한 항목 ${count}개</summary>
    <p>최근 정비일과 당시 주행거리를 입력하면 자동 계산이 시작됩니다.</p>
    <div class="list">${missing.map(({vehicle,keys}) => `<a class="missing-history-vehicle" href="#vehicles/${escapeHTML(vehicle.id)}">
      <strong>${escapeHTML(vehicle.name)}</strong><span>${keys.map(key => maintenanceItem(vehicle,key).title).join(" · ")}</span>
      <span class="btn btn-plain">기준 기록 입력</span></a>`).join("")}</div></details>`;
}

function oilGuide() {
  const rows = [
    ["자동차",{type:"car"}],
    ["125cc 이하",{type:"bike",engineCc:125}],
    ["126~250cc",{type:"bike",engineCc:250}],
    ["251~999cc",{type:"bike",engineCc:999}],
    ["1,000cc 이상",{type:"bike",engineCc:1000}],
    ["이륜차 · 배기량 미입력",{type:"bike",engineCc:null}]
  ];
  return `<details class="panel oil-guide">
    <summary>엔진오일 기본 주기와 제조사 자료</summary>
    <p>아래는 차고노트 기본값입니다. 실제 교체 시점은 차종, 냉각 방식, 운행 조건에 따라 달라집니다. 초회 교체와 가혹 조건은 차량 설명서에 맞춰 조정하세요.</p>
    <table><thead><tr><th scope="col">차량 구분</th><th scope="col">기본 교체 주기</th></tr></thead>
    <tbody>${rows.map(([label,vehicle]) => `<tr><td>${label}</td><td>${oilInterval(oilPolicy(vehicle))}</td></tr>`).join("")}</tbody></table>
    <div class="oil-sources"><a href="https://ownersmanual.genesis.com/full_webhelp/JK/2025/ko_KR/id6b219dd157c.html">2025 제네시스 GV70 · 통상 조건</a>
      <a href="https://webom.hondamotopub.com/webom/HMEE/MLA250/html/GMT004001.html">혼다 CMX1100 · 정기 점검표</a>
      <a href="https://www.honda.co.jp/maintenance-motor/note/exchange/exchange.html">Honda 일본 · 이륜차 정기 교체 기준</a>
      <a href="https://www.honda.co.jp/customer/motor/rebel1100/faq/qa009/">Honda 일본 · 2024 레블 1100 기준</a></div>
  </details>`;
}

function schedulesPage() {
  const items = sortSchedules(allSchedules().filter(item => !filters.scheduleVehicle || item.vehicleId === filters.scheduleVehicle));
  const pending = items.filter(item => !item.completionRecordId);
  const completed = items.filter(item => item.completionRecordId).sort((a,b) => byDate(findRecord(a.completionRecordId),findRecord(b.completionRecordId)));
  return pageHeading("정비 일정","기본 정비 일정은 최근 정비 기록과 차량별 주기를 기준으로 자동 계산합니다.",
    button("일정 추가","add-schedule",{kind:"dark",symbol:"plus"}))
    + `<div class="filters"><select id="schedule-vehicle" aria-label="차량으로 일정 필터링">${vehicleOptions(filters.scheduleVehicle,true)}</select></div>
    <div class="section-heading"><h2>예정 <span class="count">${pending.length}</span></h2></div>
    <p class="status-hint">자동 계산은 최근 정비 기록을 기준으로 합니다. 기준 기록이 없는 항목은 예정·임박 계산에서 제외됩니다.</p>
    <div class="schedule-list">${pending.length ? pending.map(scheduleCard).join("") : empty("예정된 정비가 없습니다.")}</div>
    ${completed.length ? `<div class="section-heading"><h2>완료 <span class="count">${completed.length}</span></h2></div><div class="schedule-list">${completed.map(scheduleCard).join("")}</div>` : ""}
    ${missingHistoryPanel()}
    ${oilGuide()}`;
}

function costsPage() {
  const years = [...new Set([today().slice(0,4), ...state.records.map(record => record.date.slice(0,4))])].sort().reverse();
  if (!years.includes(filters.year)) filters.year = years[0];
  const selected = state.records.filter(record => record.date.startsWith(filters.year) && (!filters.costVehicle || record.vehicleId === filters.costVehicle));
  const total = selected.reduce((sum,record) => sum + record.cost,0);
  const months = Array(12).fill(0);
  const categoryTotals = new Map();
  selected.forEach(record => {
    months[Number(record.date.slice(5,7)) - 1] += record.cost;
    categoryTotals.set(record.category,(categoryTotals.get(record.category) ?? 0) + record.cost);
  });
  const max = Math.max(1,...months);
  const monthlyChart = months.map((cost,index) => `<div class="chart-col" title="${index + 1}월 ${won(cost)}">
    <div class="chart-track"><div class="chart-bar" style="height:${cost / max * 100}%"></div></div><span>${index + 1}월</span></div>`).join("");
  const distribution = [...categoryTotals.entries()].sort((a,b) => b[1] - a[1]).map(([key,cost]) => `<div class="cost-row">
    <div><span>${categories[key].label}</span><strong class="num">${won(cost)}</strong></div>
    <div class="cost-track" aria-hidden="true"><span style="width:${total ? cost / total * 100 : 0}%"></span></div></div>`).join("");
  return pageHeading("비용 통계","차량별 정비 비용을 월별·항목별로 확인하세요.")
    + `<div class="filters">
    <select id="cost-year" aria-label="연도 선택">${years.map(year => option(year,year + "년",filters.year)).join("")}</select>
    <select id="cost-vehicle" aria-label="차량으로 비용 필터링">${vehicleOptions(filters.costVehicle,true)}</select></div>
    <section class="panel detail-card"><div><p>${filters.year}년 정비비 합계</p><h2 class="num">${won(total)}</h2></div><div class="detail-meter"><span>정비 건수</span><strong class="num">${reading(selected.length)}건</strong></div></section>
    <div class="stats-columns">
      <section class="panel"><div class="section-heading"><h2>월별 정비비</h2></div>
        <div class="chart" role="img" aria-label="${months.map((cost,i) => (i + 1) + "월 " + won(cost)).join(", ")}">${monthlyChart}</div></section>
      <section class="panel"><div class="section-heading"><h2>항목별 정비비</h2></div>
        ${distribution || empty("선택 기간에 기록이 없습니다.","","",true)}</section>
    </div>`;
}

function dataPage() {
  return pageHeading("데이터 관리","차고 데이터와 백업을 관리하세요.")
    + `<div class="stack">
    <section class="panel settings-card"><div><h2>백업 및 복원</h2><p>차량, 정비 기록, 정비 일정을 JSON 파일로 저장해 다른 기기의 차고노트에서 복원할 수 있습니다.</p></div>
      <div class="settings-actions">${button("백업 저장","export-backup",{symbol:"download"})}${button("복원","import-backup",{symbol:"upload"})}</div></section>
    ${hasSample() ? `<section class="panel settings-card"><div><h2>예시 데이터</h2><p>가상 차량과 정비 내역을 지우고 직접 추가하거나 수정한 데이터를 계속 사용할 수 있습니다.</p></div>
      ${button("예시 데이터 삭제","clear-sample",{kind:"danger",symbol:"trash"})}</section>` : ""}
    </div>`;
}

function render() {
  const {page,id} = route();
  const current = main.querySelector(".maintenance-panel");
  openMaintenanceGroups = page === "vehicles" && current?.dataset.vehicle === id ?
    Array.from(current.querySelectorAll(".maintenance-group"),group => group.open) : null;
  if (editingMaintenance !== id || page !== "vehicles") editingMaintenance = "";
  for (const key of ["vehicle","scheduleVehicle","costVehicle"]) {
    if (filters[key] && !findVehicle(filters[key])) filters[key] = "";
  }
  renderNavigation(page);
  const views = {dashboard,vehicles:vehiclesPage,records:recordsPage,schedules:schedulesPage,costs:costsPage,data:dataPage};
  main.classList.toggle("vehicle-page-with-maintenance",page === "vehicles" && Boolean(findVehicle(id)));
  main.innerHTML = views[page](id);
  document.title = page === "dashboard" ? "차고노트 — 차량·이륜차 정비 관리" : pages[page].label + " — 차고노트";
}

let modal;
function dialogForm(title, fields, {onSave, secondary = "", submit = "저장", submitKind = "dark", confirm = false} = {}) {
  modal = {onSave};
  editor.innerHTML = `<form id="editor-form">
    <div class="dialog-head"><h2 id="dialog-title">${escapeHTML(title)}</h2><button type="button" class="icon-btn" data-action="close-dialog" aria-label="닫기">${icon("close")}</button></div>
    <div class="${confirm ? "confirm-copy" : "form-fields"}">${fields}<p class="form-error" role="alert"></p></div>
    <div class="dialog-foot">${secondary}${button(onSave ? "취소" : "닫기","close-dialog",{kind:"plain"})}
      ${onSave ? `<button type="submit" class="btn btn-${submitKind}">${escapeHTML(submit)}</button>` : ""}</div></form>`;
  if (!editor.open) editor.showModal();
  editor.querySelector(confirm ? '[data-action="close-dialog"]' : "input:not([disabled]),select:not([disabled]),textarea")?.focus();
}

function closeDialog() {
  if (editor.open) editor.close();
  modal = null;
}

function confirmAction(title, description, label, onSave, kind = "danger") {
  dialogForm(title, `<p>${escapeHTML(description)}</p>`, {onSave,submit:label,submitKind:kind,confirm:true});
}

function field(name,label,control,wide = false,hidden = false) {
  return `<div class="field${wide ? " wide" : ""}"${hidden ? " hidden" : ""}><label for="field-${name}">${label}</label>${control}</div>`;
}
function input(name,value,attrs = "") {
  return `<input id="field-${name}" name="${name}" value="${escapeHTML(value)}" ${attrs}>`;
}
function select(name,options,attrs = "") {
  return `<select id="field-${name}" name="${name}" ${attrs}>${options}</select>`;
}
function checkbox(name,label,checked,help = "",hidden = false) {
  return `<div class="field wide check-field"${hidden ? " hidden" : ""}><label>
    <input type="checkbox" id="field-${name}" name="${name}"${checked ? " checked" : ""}> ${label}
    </label>${help ? `<p>${help}</p>` : ""}</div>`;
}
const kmAttrs = 'type="number" min="0" max="9999999" step="1" inputmode="numeric"';
const optional = '<small>선택</small>';
const textValue = (values,key) => String(values.get(key) ?? "").trim();
const numberValue = (values,key) => textValue(values,key) === "" ? null : Number(values.get(key));

function finish(next,message,redirect = "",allowRecovery = false) {
  if (!update(next,allowRecovery)) return;
  closeDialog();
  if (redirect) go(redirect);
  else render();
  notify(message);
}

function requireVehicle() {
  confirmAction("차량을 먼저 등록하세요","정비를 기록하거나 일정을 추가하려면 자동차 또는 이륜차를 한 대 이상 등록해야 합니다.",
    "차량 등록",() => vehicleDialog(),"dark");
}

function modelsFor(type,brand) {
  const catalog = vehicleCatalog[type];
  return catalog && hasOwn(catalog,brand) ? catalog[brand] : [];
}

function vehicleSelection(item) {
  if (!item) return {brand:"", model:"", customName:""};
  if (hasGv70Model(item)) return {brand:"제네시스",model:"GV70",customName:""};
  if (isRebel1100Dct(item)) return {brand:"혼다",
    model:modelLabelKey(item.model || item.name).endsWith("se") ? "레블 1100 DCT SE" : "레블 1100 DCT",customName:""};
  const brands = vehicleCatalog[item.type];
  if (item.brand && item.model && item.name === item.brand + " " + item.model && hasOwn(brands,item.brand)) {
    return modelsFor(item.type,item.brand).includes(item.model)
      ? {brand:item.brand, model:item.model, customName:""}
      : {brand:item.brand, model:CUSTOM_VEHICLE, customName:item.model};
  }
  for (const [brand,models] of Object.entries(brands)) {
    const match = models.find(model => brand + " " + model === item.name);
    if (match) return {brand, model:match, customName:""};
  }
  return {brand:CUSTOM_VEHICLE, model:"", customName:item.name};
}

function brandOptions(type,selected = "") {
  return option("","브랜드 선택",selected) +
    Object.keys(vehicleCatalog[type]).map(brand => option(brand,brand,selected)).join("") +
    option(CUSTOM_VEHICLE,"목록에 없는 브랜드 · 직접 입력",selected);
}

function modelOptions(type,brand,selected = "") {
  const models = modelsFor(type,brand);
  if (!models.length) return option("","브랜드를 먼저 선택하세요",selected);
  return option("","차종 선택",selected) +
    models.map(model => option(model,model,selected)).join("") +
    option(CUSTOM_VEHICLE,"목록에 없는 차종 · 직접 입력",selected);
}

function registrationName(values,type) {
  const brand = textValue(values,"brand");
  const model = textValue(values,"model");
  const customName = textValue(values,"name");
  if (brand === CUSTOM_VEHICLE) {
    if (!customName) throw new Error("차량 이름을 입력해 주세요.");
    return {name:customName, brand:null, model:null};
  }
  const models = modelsFor(type,brand);
  if (!models.length) throw new Error("브랜드를 선택해 주세요.");
  if (model === CUSTOM_VEHICLE) {
    if (!customName) throw new Error("차종을 입력해 주세요.");
    if ((brand + " " + customName).length > 60) throw new Error("브랜드와 차종을 합쳐 60자 이내로 입력해 주세요.");
    return {name:brand + " " + customName, brand, model:customName};
  }
  if (!models.includes(model)) throw new Error("차종을 선택해 주세요.");
  return {name:brand + " " + model, brand, model};
}

function vehicleDialog(id = "") {
  const item = findVehicle(id);
  const vehicleType = item?.type ?? "car";
  const bike = vehicleType === "bike";
  const selection = vehicleSelection(item);
  const specs = item?.gv70;
  const gv70Fields = [
    field("gv70Engine","GV70 엔진",select("gv70Engine",option("","엔진 사양 선택",specs?.engine) +
      option("unknown","모르겠음 · 나중에 설정",item && !specs?.engine ? "unknown" : specs?.engine) +
      option("2.5T","가솔린 2.5T",specs?.engine) + option("3.5T","가솔린 3.5T",specs?.engine) +
      option("diesel","디젤",specs?.engine)),true,true),
    field("gv70InService","최초 운행일 " + optional,input("gv70InService",specs?.inService,
      `type="date" min="1900-01-01" max="${today()}"`),true,true),
    ...Object.entries(gv70Options).map(([key,label]) =>
      checkbox("gv70-" + key,label,specs?.[key] ?? false,"",true))
  ].join("");
  const custom = selection.brand === CUSTOM_VEHICLE || selection.model === CUSTOM_VEHICLE;
  const showModel = selection.brand !== CUSTOM_VEHICLE;
  const fields = field("type","차량 종류",select("type",option("car","자동차",vehicleType) + option("bike","이륜차",vehicleType)))
    + field("year","연식 " + optional,input("year",item?.year,'type="number" min="1900" max="2100" step="1" placeholder="예: 2025"'))
    + field("brand","브랜드",select("brand",brandOptions(vehicleType,selection.brand),"required"),true)
    + field("model","차종",select("model",modelOptions(vehicleType,selection.brand,selection.model),
      "required" + (selection.brand && showModel ? "" : " disabled")),true,!showModel)
    + field("name",selection.brand === CUSTOM_VEHICLE ? "차량 이름" : "차종 직접 입력",
      input("name",selection.customName,'maxlength="60"' + (custom ? " required" : " disabled")),true,!custom)
    + field("odometer","누적 주행거리 (km)",input("odometer",item?.odometer ?? 0,kmAttrs + " required"),true)
    + field("engineCc","배기량 (cc) " + optional,input("engineCc",item?.engineCc,
      'type="number" min="1" max="10000" step="1" inputmode="numeric" placeholder="예: 1084"' + (bike ? "" : " disabled")),true,!bike)
    + gv70Fields
    + (!item ? checkbox("oilAuto","엔진오일 교체 일정 자동 계산",true,"전기차처럼 엔진오일 교체가 필요 없는 차량은 끌 수 있습니다.") : "")
    + `<div class="field wide"><p id="oil-policy-preview">${item?.oilRule ? "사용자 설정 주기 " + oilInterval(item.oilRule)
      : "기본 교체 주기 " + oilInterval(oilPolicy(item ?? {type:"car"}))}</p></div>`;
  dialogForm(item ? "차량 정보 수정" : "차량 추가",fields,{
    secondary:item ? button("차량 삭제","delete-vehicle",{id,kind:"danger",symbol:"trash",extra:"left"}) : "",
    onSave(values) {
      const current = item && findVehicle(id);
      if (item && !current) throw new Error("차량을 찾을 수 없습니다.");
      const type = textValue(values,"type");
      const selected = registrationName(values,type);
      const odometer = numberValue(values,"odometer");
      if (current && ((hasGv70Model(current) && hasGv70Model({...selected,type})) ||
          (isRebel1100Dct(current) && isRebel1100Dct({...selected,type}) && selection.model === selected.model))) {
        selected.name = current.name;
      }
      const vehicle = {id:item?.id ?? newId(), ...selected, type, year:numberValue(values,"year"), odometer,
        photo:current?.type === type && current.name === selected.name ? current.photo : null, sample:false,
        photoData:current?.type === type ? current.photoData : null, maintenanceRules:current?.maintenanceRules ?? {},
        maintenanceList:current?.maintenanceList,
        engineCc:type === "bike" ? numberValue(values,"engineCc") : null, oilAuto:current?.oilAuto ?? values.has("oilAuto"),
        oilRule:current?.oilRule ?? null, registeredDate:current?.registeredDate ?? today(),
        registeredOdometer:current?.registeredOdometer ?? odometer};
      const engine = textValue(values,"gv70Engine");
      if (hasGv70Model(vehicle) && gv70Engines.includes(engine)) {
        vehicle.gv70 = {engine,inService:textValue(values,"gv70InService"),
          ...Object.fromEntries(Object.keys(gv70Options).map(key => [key,values.has("gv70-" + key)]))};
      }
      const vehicles = item ? state.vehicles.map(row => row.id === id ? vehicle : row) : [...state.vehicles,vehicle];
      finish({...state,vehicles},item ? "차량 정보를 수정했습니다." : "차량을 추가했습니다.");
    }
  });
  const typeInput = editor.querySelector("#field-type");
  const brandInput = editor.querySelector("#field-brand");
  const modelInput = editor.querySelector("#field-model");
  const nameInput = editor.querySelector("#field-name");
  const ccInput = editor.querySelector("#field-engineCc");
  const engineInput = editor.querySelector("#field-gv70Engine");
  engineInput.addEventListener("change",refreshGv70Fields);
  nameInput.addEventListener("input",refreshGv70Fields);
  ccInput.addEventListener("input",refreshPolicy);
  typeInput.addEventListener("change",() => {
    brandInput.innerHTML = brandOptions(typeInput.value);
    refreshModelOptions();
  });
  brandInput.addEventListener("change",refreshModelOptions);
  modelInput.addEventListener("change",() => refreshSelection(true));

  function refreshModelOptions() {
    modelInput.innerHTML = modelOptions(typeInput.value,brandInput.value);
    nameInput.value = "";
    refreshSelection(true);
  }

  function refreshSelection(updateCc = false) {
    const brand = brandInput.value;
    const customBrand = brand === CUSTOM_VEHICLE;
    modelInput.closest(".field").hidden = customBrand;
    modelInput.disabled = customBrand || !brand;
    const custom = customBrand || modelInput.value === CUSTOM_VEHICLE;
    const nameField = nameInput.closest(".field");
    nameField.hidden = !custom;
    nameField.querySelector("label").textContent = customBrand ? "차량 이름" : "차종 직접 입력";
    nameInput.disabled = !custom;
    nameInput.required = custom;
    nameInput.placeholder = customBrand ? "예: 브랜드와 차종" : "예: 모델명 또는 트림";
    if (updateCc) {
      const preset = isRebel1100Dct({type:typeInput.value,brand,model:modelInput.value}) ?
        rebel1100Dct.engineCc : catalogEngineCc[brand]?.[modelInput.value];
      ccInput.value = typeInput.value === "bike" && preset ? preset : "";
    }
    refreshGv70Fields();
    refreshPolicy();
  }

  function refreshGv70Fields() {
    const candidate = {type:typeInput.value,brand:brandInput.value === CUSTOM_VEHICLE ? "" : brandInput.value,
      model:modelInput.value === CUSTOM_VEHICLE ? nameInput.value : modelInput.value,
      name:brandInput.value === CUSTOM_VEHICLE ? nameInput.value : ""};
    const model = hasGv70Model(candidate);
    const inferred = model && gv70Engine(candidate);
    if (inferred && (!engineInput.value || engineInput.value === "unknown")) engineInput.value = inferred;
    engineInput.required = model && !item;
    const gasoline = model && ["2.5T","3.5T"].includes(engineInput.value);
    for (const [name,visible] of [["gv70Engine",model],["gv70InService",gasoline],
      ...Object.keys(gv70Options).map(key => ["gv70-" + key,gasoline])]) {
      const control = editor.querySelector("#field-" + name);
      control.disabled = !visible;
      control.closest(".field").hidden = !visible;
    }
  }

  function refreshPolicy() {
    const type = typeInput.value;
    const disabled = type !== "bike";
    ccInput.disabled = disabled;
    ccInput.closest(".field").hidden = disabled;
    if (!item?.oilRule) {
      const engineCc = ccInput.valueAsNumber || null;
      editor.querySelector("#oil-policy-preview").textContent = "기본 교체 주기 " + oilInterval(oilPolicy({type,engineCc,brand:brandInput.value,model:modelInput.value}));
    }
  }
  refreshSelection();
}

function oilRuleDialog(id) {
  const vehicle = findVehicle(id);
  if (!vehicle) return;
  const defaults = oilPolicy(vehicle);
  const rule = vehicle.oilRule ?? defaults;
  const fields = `<div class="field wide"><p>${escapeHTML(vehicle.name)} · 기본 ${oilInterval(defaults)}</p></div>`
    + checkbox("oilAuto","엔진오일 자동 일정 사용",vehicle.oilAuto)
    + field("oilKm","교체 간격 (km)",input("oilKm",rule.km,'type="number" min="1" max="999999" step="1" inputmode="numeric"'),false,!vehicle.oilAuto)
    + field("oilMonths","교체 간격 (개월)",input("oilMonths",rule.months,'type="number" min="1" max="120" step="1" inputmode="numeric"'),false,!vehicle.oilAuto)
    + field("oilAlertKm","교체 거리까지 몇 km 남으면 임박?",input("oilAlertKm",rule.alertKm,'type="number" min="0" max="999999" step="1" inputmode="numeric"'),false,!vehicle.oilAuto)
    + field("oilAlertDays","예정일까지 며칠 남으면 임박?",input("oilAlertDays",rule.alertDays,'type="number" min="0" max="3650" step="1" inputmode="numeric"'),false,!vehicle.oilAuto)
    + '<div class="field wide"><p>거리와 기간 중 하나만 입력해도 됩니다. 둘 다 설정하면 먼저 도래하는 기준을 적용합니다. 임박 기준에 0을 입력하면 교체 시점에 도달했을 때 표시합니다.</p></div>';
  dialogForm("엔진오일 교체 주기",fields,{
    secondary:button("기본값 불러오기","load-oil-defaults",{id,extra:"left"}),
    onSave(values) {
      const current = findVehicle(id);
      if (!current) throw new Error("차량을 찾을 수 없습니다.");
      const oilAuto = values.has("oilAuto");
      let oilRule = current.oilRule;
      if (oilAuto) {
        const next = {km:numberValue(values,"oilKm"), months:numberValue(values,"oilMonths"),
          alertKm:numberValue(values,"oilAlertKm") ?? defaults.alertKm, alertDays:numberValue(values,"oilAlertDays") ?? defaults.alertDays};
        if (next.km === null && next.months === null) throw new Error("교체 간격을 하나 이상 입력해 주세요.");
        oilRule = Object.keys(defaults).every(key => next[key] === defaults[key]) ? null : next;
      }
      const vehicles = state.vehicles.map(row => row.id === id ? {...row,oilAuto,oilRule,sample:false} : row);
      finish({...state,vehicles},"엔진오일 교체 주기를 저장했습니다.");
    }
  });
  editor.querySelector("#field-oilAuto").addEventListener("change",refreshRuleFields);
  refreshRuleFields();
}

function refreshRuleFields() {
  const enabled = editor.querySelector("#field-oilAuto").checked;
  for (const name of ["oilKm","oilMonths","oilAlertKm","oilAlertDays"]) {
    const control = editor.querySelector("#field-" + name);
    control.disabled = !enabled;
    control.closest(".field").hidden = !enabled;
  }
}

function loadOilDefaults(id) {
  const vehicle = findVehicle(id);
  if (!vehicle) return;
  const defaults = oilPolicy(vehicle);
  for (const [name,key] of [["oilKm","km"],["oilMonths","months"],["oilAlertKm","alertKm"],["oilAlertDays","alertDays"]]) {
    editor.querySelector("#field-" + name).value = defaults[key];
  }
  editor.querySelector("#field-oilAuto").checked = true;
  refreshRuleFields();
}

function odometerDialog(id) {
  const vehicle = findVehicle(id);
  if (!vehicle) return;
  const fields = field("odometer","누적 주행거리 (km)",input("odometer",vehicle.odometer,kmAttrs + " required"),true)
    + `<div class="field wide"><p>${escapeHTML(vehicle.name)}의 정비 일정에 새 주행거리가 반영됩니다.</p></div>`;
  dialogForm("주행거리 갱신",fields,{
    onSave(values) {
      if (!findVehicle(id)) throw new Error("차량을 찾을 수 없습니다.");
      const vehicles = state.vehicles.map(row => row.id === id ? {...row,odometer:numberValue(values,"odometer"),sample:false} : row);
      finish({...state,vehicles},"주행거리를 갱신했습니다.");
    }
  });
}

function recordDialog({id = "", vehicleId = "", scheduleId = "", oilOnly = false, maintenanceKey = "", maintenanceAction} = {}) {
  if (!state.vehicles.length) return requireVehicle();
  const preset = maintenanceKey && findVehicle(vehicleId) ? maintenanceItem(findVehicle(vehicleId),maintenanceKey) : null;
  if ((oilOnly || preset) && !findVehicle(vehicleId)) return;
  const item = findRecord(id);
  const completion = findSchedule(scheduleId);
  const alreadyLinked = item && state.schedules.some(schedule => schedule.completionRecordId === id);
  const vehicleLocked = Boolean(completion || alreadyLinked || oilOnly || preset);
  const selected = item?.vehicleId ?? completion?.vehicleId ?? (findVehicle(vehicleId)?.id || state.vehicles[0].id);
  const vehicle = findVehicle(selected);
  const gv70Item = isGasolineGv70(vehicle) && gv70Items[maintenanceKey || item?.maintenanceKey];
  const oilTitle = maintenanceItem(vehicle,"oil").title;
  const action = gv70Item && gv70Item.category !== "oil" ?
    maintenanceAction ?? item?.maintenanceAction ?? gv70Item.action : "";
  const needsReview = !item && Boolean(completion || oilOnly || preset);
  const recordId = item?.id ?? newId();
  let reviewing = false;
  const date = item?.date ?? today();
  const category = preset?.category ?? item?.category ?? completion?.category ?? "oil";
  const checkOil = item ? item.oilChange : !completion || /교환|교체/.test(completion.title);
  const fields = field("vehicle","차량",select("vehicle",vehicleOptions(selected),vehicleLocked ? "disabled" : "required"))
    + field("category","정비 항목",select("category",categoryOptions(category),oilOnly || preset ? "disabled" : "required"))
    + field("title","작업 내용",input("title",item?.title ?? completion?.title ?? preset?.title ?? (oilOnly ? oilTitle : ""),
      'required maxlength="80" placeholder="예: 엔진오일·오일필터 교환"'),true)
    + (!oilOnly ? checkbox("oilChange","실제로 엔진오일을 교체함",checkOil,"체크하면 이 기록을 기준으로 다음 교체 일정을 계산합니다.",category !== "oil") : "")
    + (action ? field("maintenanceAction","작업 구분",select("maintenanceAction",
      Object.entries(gv70ActionLabels).map(([key,label]) => option(key,label,action)).join(""),"required")) : "")
    + field("date","실제 정비일",input("date",date,`type="date" min="1900-01-01" max="${today()}" required`))
    + field("odometer","정비 당시 주행거리 (km)",input("odometer",item?.odometer ?? vehicle.odometer,kmAttrs + " required"))
    + field("cost","비용 (원)",input("cost",item?.cost ?? 0,'type="number" min="0" max="999999999" step="1" inputmode="numeric" required'))
    + field("shop","정비소 " + optional,input("shop",item?.shop,'maxlength="80" placeholder="예: 정비소 이름 또는 자가 정비"'))
    + field("note","메모 " + optional,`<textarea id="field-note" name="note" maxlength="1000" placeholder="부품명, 제품 정보, 다음에 확인할 사항">${escapeHTML(item?.note)}</textarea>`,true);
  dialogForm(item ? "정비 기록 수정" : preset ? preset.title + " 기록" : oilOnly ? oilTitle + " 기록" : completion ? "정비 완료 기록" : "정비 기록 추가",fields,{
    submit:needsReview ? "정비 내용 확인" : "저장",
    secondary:item ? button("기록 삭제","delete-record",{id,kind:"danger",symbol:"trash",extra:"left"}) : needsReview ? '<button type="button" id="record-review-back" class="btn btn-plain left" hidden>입력 수정</button>' : "",
    onSave(values) {
      const itemId = recordId;
      const target = vehicleLocked ? selected : textValue(values,"vehicle");
      const title = textValue(values,"title");
      const recordDate = textValue(values,"date");
      if (!title) throw new Error("작업 내용을 입력해 주세요.");
      if (!validDate(recordDate) || recordDate > today()) throw new Error("정비일을 확인해 주세요.");
      if (!findVehicle(target) || (item && !findRecord(id))) throw new Error("차량이나 정비 기록을 찾을 수 없습니다.");
      const liveSchedule = completion && findSchedule(scheduleId);
      if (completion && (!liveSchedule || liveSchedule.vehicleId !== target || liveSchedule.completionRecordId)) {
        throw new Error("일정 상태가 바뀌었습니다. 일정을 다시 열어 주세요.");
      }
      const recordCategory = preset?.category ?? (oilOnly ? "oil" : textValue(values,"category"));
      const record = {id:itemId, vehicleId:target, category:recordCategory, title, date:recordDate,
        oilChange:recordCategory === "oil" && (oilOnly || values.has("oilChange")),
        odometer:numberValue(values,"odometer"), cost:numberValue(values,"cost"), shop:textValue(values,"shop"), note:textValue(values,"note"), sample:false};
      if (!Number.isSafeInteger(record.odometer) || record.odometer < 0 || record.odometer > 9999999) throw new Error("정비 당시 누적 주행거리를 확인해 주세요.");
      if (!Number.isSafeInteger(record.cost) || record.cost < 0 || record.cost > 999999999) throw new Error("정비 비용을 확인해 주세요.");
      record.maintenanceKey = preset ? maintenanceKey : matchingMaintenance({...record,maintenanceKey:item?.maintenanceKey});
      if (action && target === selected && record.maintenanceKey === (maintenanceKey || item?.maintenanceKey)) {
        record.maintenanceAction = textValue(values,"maintenanceAction");
      }
      if (needsReview && !reviewing) {
        const review = editor.querySelector("#record-review");
        review.innerHTML = `<p>실제로 정비한 날짜와 당시 누적 주행거리가 맞는지 확인해 주세요. 확인한 내용으로 정비 이력과 다음 일정을 계산합니다.</p>
          <dl><div><dt>차량</dt><dd>${escapeHTML(findVehicle(target).name)}</dd></div>
          <div><dt>정비 항목</dt><dd>${escapeHTML(record.title)}</dd></div>
          <div><dt>실제 정비일</dt><dd class="num">${shortDate(record.date)}</dd></div>
          <div><dt>정비 당시 누적 주행거리</dt><dd class="num">${distance(record.odometer)}</dd></div>
          <div><dt>정비 비용</dt><dd class="num">${won(record.cost)}</dd></div></dl>`;
        review.hidden = false;
        editor.querySelector(".form-fields").dataset.reviewing = "true";
        editor.querySelector("#record-review-back").hidden = false;
        editor.querySelector("#dialog-title").textContent = "정비 완료 내용 확인";
        const submit = editor.querySelector('[type="submit"]');
        submit.textContent = "확인 후 정비 완료";
        reviewing = true;
        submit.focus();
        editor.scrollTop = 0;
        return;
      }
      const records = item ? state.records.map(row => row.id === id ? record : row) : [...state.records,record];
      const schedules = completion ? state.schedules.map(row => row.id === scheduleId ? {...row,completionRecordId:itemId,sample:false} : row) : state.schedules;
      const vehicles = state.vehicles.map(row => row.id === target && record.odometer > row.odometer ? {...row,odometer:record.odometer} : row);
      finish({...state,records,schedules,vehicles},item ? "정비 기록을 수정했습니다." : completion ? "정비를 완료하고 기록을 저장했습니다." : "정비 기록을 저장했습니다.");
    }
  });
  if (needsReview) {
    const review = document.createElement("section");
    review.id = "record-review";
    review.className = "record-review";
    review.hidden = true;
    editor.querySelector(".form-fields").prepend(review);
    editor.querySelector("#record-review-back").addEventListener("click",() => {
      reviewing = false;
      review.hidden = true;
      editor.querySelector(".form-fields").dataset.reviewing = "false";
      editor.querySelector("#record-review-back").hidden = true;
      editor.querySelector("#dialog-title").textContent = "정비 내용 입력";
      editor.querySelector('[type="submit"]').textContent = "정비 내용 확인";
      editor.querySelector(".form-error").textContent = "";
      editor.querySelector("#field-date").focus();
    });
  }
  if (!oilOnly) {
    editor.querySelector("#field-category").addEventListener("change",event => {
      editor.querySelector("#field-oilChange").closest(".field").hidden = event.target.value !== "oil";
    });
  }
}

function withMaintenanceItem(ref,open) {
  if (typeof ref !== "string") return;
  const [id,key,action] = ref.split(":");
  const vehicle = findVehicle(id);
  if (vehicle && maintenanceKeys(vehicle).includes(key)) open(vehicle,key,action);
}

function maintenanceRuleDialog(vehicle,key) {
  if (key === "oil") return oilRuleDialog(vehicle.id);
  const item = maintenanceItem(vehicle,key);
  const rule = maintenanceRule(vehicle,key);
  const [km,months] = item[vehicle.type];
  const defaults = isGasolineGv70(vehicle) && gv70Items[key] ? gv70IntervalLabel(item,{km,months}) : maintenanceIntervalLabel({km,months},item.mode);
  const fields = `<div class="field wide"><p>${escapeHTML(vehicle.name)} · 앱 기본 알림 ${defaults}</p></div>`
    + checkbox("enabled","자동 알림 사용",rule.enabled)
    + field("km","정비 간격 (km)",input("km",rule.km,'type="number" min="1" max="999999" step="1" inputmode="numeric"'))
    + field("months","정비 간격 (개월)",input("months",rule.months,'type="number" min="1" max="120" step="1" inputmode="numeric"'))
    + `<div class="field wide"><p>${maintenanceModeLabels[item.mode] ? "거리와 기간을 비우면 기본 점검 기준을 사용합니다." : "거리와 기간 중 하나 이상을 입력하세요."} 둘 다 입력하면 먼저 도래하는 쪽을 기준으로 안내합니다.</p></div>`;
  dialogForm(item.title + " 주기 수정",fields,{
    onSave(values) {
      const current = findVehicle(vehicle.id);
      if (!current) throw new Error("차량을 찾을 수 없습니다.");
      const next = {enabled:values.has("enabled"),km:numberValue(values,"km"),months:numberValue(values,"months")};
      if (next.km === null && next.months === null && !maintenanceModeLabels[item.mode]) {
        throw new Error("정비 간격을 하나 이상 입력해 주세요.");
      }
      const vehicles = state.vehicles.map(row => row.id === vehicle.id ?
        {...row,maintenanceRules:{...row.maintenanceRules,[key]:next},sample:false} : row);
      finish({...state,vehicles},"정비 주기를 저장했습니다.");
    }
  });
}

function updateVehiclePhoto(id,photoData) {
  if (!findVehicle(id) || (photoData !== null && !isVehiclePhoto(photoData))) return;
  const vehicles = state.vehicles.map(row => row.id === id ? {...row,photoData,sample:false} : row);
  finish({...state,vehicles},photoData ? "차량 사진을 저장했습니다." : "기본 사진으로 바꿨습니다.");
}

window.applyGaragePhoto = updateVehiclePhoto;

function scheduleDialog({id = "", vehicleId = ""} = {}) {
  if (!state.vehicles.length) return requireVehicle();
  const schedule = findSchedule(id);
  const selected = schedule?.vehicleId ?? (findVehicle(vehicleId)?.id || state.vehicles[0].id);
  const fields = field("vehicle","차량",select("vehicle",vehicleOptions(selected),schedule?.completionRecordId ? "disabled" : "required"))
    + field("category","정비 항목",select("category",categoryOptions(schedule?.category ?? "oil"),"required"))
    + field("title","일정 이름",input("title",schedule?.title,'required maxlength="80" placeholder="예: 타이어 앞뒤 교환"'),true)
    + field("dueDate","예정일",input("dueDate",schedule?.dueDate,'type="date" min="1900-01-01" max="2100-12-31"'))
    + field("targetKm","예정 누적 주행거리 (km)",input("targetKm",schedule?.targetKm,kmAttrs))
    + '<div class="field wide"><p>예정일과 주행거리 중 하나 이상을 입력하세요. 둘 다 입력하면 먼저 도래하는 기준으로 표시합니다.</p></div>';
  dialogForm(schedule ? "정비 일정 수정" : "정비 일정 추가",fields,{
    secondary:schedule ? `<div class="left settings-actions">${button("일정 삭제","delete-schedule",{id,kind:"danger",symbol:"trash"})}${!schedule.completionRecordId ? button("정비 완료","complete-schedule",{id,symbol:"check"}) : ""}</div>` : "",
    onSave(values) {
      const title = textValue(values,"title");
      const dueDate = textValue(values,"dueDate");
      const targetKm = numberValue(values,"targetKm");
      const currentSchedule = schedule && findSchedule(id);
      const target = currentSchedule?.completionRecordId ? currentSchedule.vehicleId : textValue(values,"vehicle");
      if (!title) throw new Error("일정 이름을 입력해 주세요.");
      if (!dueDate && targetKm === null) throw new Error("예정일이나 예정 주행거리를 입력해 주세요.");
      if (dueDate && !validDate(dueDate)) throw new Error("예정일을 확인해 주세요.");
      if (!findVehicle(target) || (schedule && !currentSchedule)) throw new Error("차량이나 정비 일정을 찾을 수 없습니다.");
      const item = {id:schedule?.id ?? newId(), vehicleId:target, category:textValue(values,"category"), title,
        dueDate, targetKm, completionRecordId:currentSchedule?.completionRecordId ?? null, sample:false};
      const schedules = schedule ? state.schedules.map(row => row.id === id ? item : row) : [...state.schedules,item];
      finish({...state,schedules},schedule ? "정비 일정을 수정했습니다." : "정비 일정을 추가했습니다.");
    }
  });
}

function clearSample() {
  confirmAction("예시 데이터를 삭제할까요?","직접 추가하거나 수정한 내역과 연결 차량은 보관합니다.","예시 삭제",() => {
    const records = state.records.filter(row => !row.sample);
    const recordIds = new Set(records.map(row => row.id));
    const schedules = state.schedules.filter(row => !row.sample).map(row => row.completionRecordId && !recordIds.has(row.completionRecordId)
      ? {...row,completionRecordId:null} : row);
    const vehicleIds = new Set([...records,...schedules].map(row => row.vehicleId));
    const vehicles = state.vehicles.filter(row => !row.sample || vehicleIds.has(row.id)).map(row => ({...row,sample:false}));
    finish({...state,vehicles,records,schedules},"예시 데이터를 삭제했습니다.");
  });
}

function deleteVehicle(id) {
  const vehicle = findVehicle(id);
  if (!vehicle) return;
  confirmAction("차량을 삭제할까요?",vehicle.name + "의 정비 기록과 일정도 함께 삭제됩니다.","차량 삭제",() => {
    finish({...state,vehicles:state.vehicles.filter(row => row.id !== id),records:state.records.filter(row => row.vehicleId !== id),
      schedules:state.schedules.filter(row => row.vehicleId !== id)},"차량을 삭제했습니다.","vehicles");
  });
}

function deleteRecord(id) {
  const linked = state.schedules.some(row => row.completionRecordId === id);
  const maintenance = findRecord(id)?.maintenanceKey;
  const impact = linked ? "연결된 일정은 다시 예정 상태로 돌아갑니다." : "삭제한 정비 기록은 비용 통계에서 제외됩니다.";
  const description = maintenance ? impact + " 다음 정비 시점도 남아 있는 기록을 기준으로 다시 계산합니다." : impact;
  confirmAction("정비 기록을 삭제할까요?",description,"기록 삭제",() => {
    const records = state.records.filter(row => row.id !== id);
    const schedules = state.schedules.map(row => row.completionRecordId === id ? {...row,completionRecordId:null} : row);
    finish({...state,records,schedules},"정비 기록을 삭제했습니다.");
  });
}

function deleteSchedule(id) {
  confirmAction("정비 일정을 삭제할까요?","일정 목록에서 이 항목을 지웁니다.","일정 삭제",() => {
    finish({...state,schedules:state.schedules.filter(row => row.id !== id)},"정비 일정을 삭제했습니다.");
  });
}

function download(data,type,fileName) {
  return GaragePlatform.save(data,type,fileName);
}

function exportCsv() {
  const rows = matchingRecords();
  if (!rows.length) return notify("내보낼 정비 기록이 없습니다.");
  const csvText = row => row.map(value => {
    const raw = String(value);
    const safe = typeof value === "string" && /^\s*[=+\-@\t\r]/.test(raw) ? "'" + raw : raw;
    return '"' + safe.replace(/"/g,'""') + '"';
  }).join(",");
  const headers = ["정비일","차량","항목","작업 내용","주행거리(km)","비용(원)","정비소","메모"];
  const body = rows.map(row => [row.date,findVehicle(row.vehicleId).name,categories[row.category].label,row.title,row.odometer,row.cost,row.shop,row.note]);
  if (download("\ufeff" + [headers,...body].map(csvText).join("\r\n"),"text/csv;charset=utf-8","garage-records-" + today() + ".csv")) {
    notify("정비 기록 CSV를 내려받았습니다.");
  }
}

function saveMaintenanceList(vehicle,settings,message) {
  const vehicles = state.vehicles.map(row => row.id === vehicle.id ? {...row,maintenanceList:settings} : row);
  finish({...state,vehicles},message);
}

function saveMaintenanceOrder(vehicle,groups,message) {
  const settings = vehicle.maintenanceList ?? {};
  const visible = groups.flat();
  const [primary,other] = groups.map((group,index) => [
    ...group,...(settings[index === 0 ? "primary" : "other"] ?? []).filter(key => !visible.includes(key))
  ]);
  saveMaintenanceList(vehicle,{...settings,primary,other},message);
}

function changeMaintenanceOrder(vehicle,key,target) {
  const groups = maintenanceGroups(vehicle);
  const group = groups.find(items => items.includes(key));
  if (!group) return;
  const oldIndex = group.indexOf(key);
  if (target < 0 || target >= group.length || target === oldIndex) return;
  group.splice(oldIndex,1);
  group.splice(target,0,key);
  saveMaintenanceOrder(vehicle,groups,"정비 항목 순서를 저장했습니다.");
}

const actions = {
  "add-vehicle":() => vehicleDialog(),
  "edit-vehicle":id => vehicleDialog(id),
  "pick-vehicle-photo":id => GaragePlatform.choosePhoto(id),
  "reset-vehicle-photo":id => updateVehiclePhoto(id,null),
  "edit-odometer":odometerDialog,
  "delete-vehicle":deleteVehicle,
  "add-record":id => recordDialog({vehicleId:id}),
  "record-maintenance":ref => withMaintenanceItem(ref,(vehicle,key,action) => recordDialog({
    vehicleId:vehicle.id,oilOnly:key === "oil",maintenanceKey:key === "oil" ? "" : key,maintenanceAction:action
  })),
  "view-maintenance":ref => withMaintenanceItem(ref,maintenanceDetail),
  "toggle-maintenance-edit":id => {
    if (!findVehicle(id) || route().id !== id) return;
    editingMaintenance = editingMaintenance === id ? "" : id;
    render();
    main.querySelector('[data-action="toggle-maintenance-edit"]')?.focus({preventScroll:true});
  },
  "delete-maintenance":ref => withMaintenanceItem(ref,(vehicle,key) => {
    if (editingMaintenance !== vehicle.id) return;
    const title = maintenanceItem(vehicle,key).title;
    confirmAction("정비 항목을 삭제할까요?",title + " 항목을 목록과 자동 일정에서 제외합니다. 기존 이력과 직접 등록한 일정은 보존됩니다.","삭제",() => {
      const current = findVehicle(vehicle.id);
      if (!current || !maintenanceKeys(current).includes(key)) return closeDialog();
      const settings = current.maintenanceList ?? {};
      saveMaintenanceList(current,{...settings,deleted:[...(settings.deleted ?? []),key]},"정비 항목을 삭제했습니다.");
    });
  }),
  "restore-maintenance-menu":id => {
    const vehicle = findVehicle(id);
    if (!vehicle || editingMaintenance !== id) return;
    const keys = applicableMaintenanceGroups(vehicle).flat().filter(key => vehicle.maintenanceList?.deleted?.includes(key));
    if (!keys.length) return;
    const options = keys.map(key => option(key,maintenanceItem(vehicle,key).title,"")).join("");
    dialogForm("삭제한 정비 항목 복구",field("restoreKey","정비 항목",select("restoreKey",options,"required"),true),{
      submit:"복구",onSave(values) {
        const current = findVehicle(id);
        const key = textValue(values,"restoreKey");
        if (!current || !applicableMaintenanceGroups(current).flat().includes(key) ||
            !current.maintenanceList?.deleted?.includes(key)) return closeDialog();
        const settings = current.maintenanceList;
        saveMaintenanceList(current,{...settings,deleted:settings.deleted.filter(item => item !== key)},"정비 항목을 복구했습니다.");
      }
    });
  },
  "move-maintenance":ref => withMaintenanceItem(ref,(vehicle,key) => {
    if (editingMaintenance !== vehicle.id) return;
    const groups = maintenanceGroups(vehicle);
    const source = groups[0].includes(key) ? 0 : 1;
    groups[source] = groups[source].filter(item => item !== key);
    groups[1 - source].push(key);
    saveMaintenanceOrder(vehicle,groups,"정비 항목을 이동했습니다.");
  }),
  "shift-maintenance":ref => withMaintenanceItem(ref,(vehicle,key,step) => {
    if (editingMaintenance !== vehicle.id || !["-1","1"].includes(step)) return;
    const group = maintenanceGroups(vehicle).find(items => items.includes(key));
    changeMaintenanceOrder(vehicle,key,group.indexOf(key) + Number(step));
  }),
  "edit-maintenance-rule":ref => withMaintenanceItem(ref,maintenanceRuleDialog),
  "load-oil-defaults":loadOilDefaults,
  "edit-record":id => recordDialog({id}),
  "delete-record":deleteRecord,
  "add-schedule":id => scheduleDialog({vehicleId:id}),
  "edit-schedule":id => scheduleDialog({id}),
  "complete-schedule":id => recordDialog({scheduleId:id}),
  "delete-schedule":deleteSchedule,
  "close-dialog":closeDialog,
  "clear-sample":clearSample,
  "export-csv":exportCsv,
  "export-backup":() => {
    if (download(JSON.stringify(state,null,2),"application/json","garage-backup-" + today() + ".json")) {
      notify("백업 파일을 내려받았습니다.");
    }
  },
  "import-backup":() => GaragePlatform.openBackup()
};

let maintenanceDrag;
let suppressMaintenanceClickUntil = 0;

function beginMaintenanceDrag(target,x,y,id,source) {
  if (maintenanceDrag) return;
  const row = target.closest(".maintenance-row");
  const entry = row?.closest(".maintenance-entry");
  const list = entry?.parentElement;
  if (!list || list.children.length < 2) return;
  const entries = Array.from(list.children);
  const drag = {entry,list,entries,index:entries.indexOf(entry),x,y,id,source,
    vehicleId:list.closest(".maintenance-panel").dataset.vehicle};
  maintenanceDrag = drag;
  drag.timer = setTimeout(() => {
    if (!entry.isConnected) return endMaintenanceDrag(false);
    drag.active = true;
    entry.classList.add("is-dragging");
    list.classList.add("is-dragging");
  },500);
}

function locateMaintenanceDrop() {
  const drag = maintenanceDrag;
  if (!drag?.active || !drag.moved || !drag.entry.isConnected) return;
  const candidates = drag.entries.filter(entry => entry !== drag.entry);
  const before = candidates.find(entry => {
    const box = entry.getBoundingClientRect();
    return drag.y < box.top + box.height / 2;
  });
  const marker = before ?? candidates[candidates.length - 1];
  drag.marker?.classList.remove("drop-before","drop-after");
  marker.classList.add(before ? "drop-before" : "drop-after");
  drag.marker = marker;
  drag.target = before ? candidates.indexOf(before) : candidates.length;

  const mobileNav = document.querySelector("#mobile-nav");
  const bottom = mobileNav.offsetHeight ? mobileNav.getBoundingClientRect().top : innerHeight;
  const edge = 65;
  const speed = drag.y < edge ? -Math.min(18,(edge - drag.y) / 3) :
    drag.y > bottom - edge ? Math.min(18,(drag.y - bottom + edge) / 3) : 0;
  if (speed && ((speed < 0 && scrollY > 0) || (speed > 0 && scrollY + innerHeight < document.documentElement.scrollHeight))) {
    window.scrollBy(0,Math.sign(speed) * Math.max(1,Math.round(Math.abs(speed))));
    drag.frame = requestAnimationFrame(locateMaintenanceDrop);
  }
}

function moveMaintenanceDrag(x,y,id,source,event) {
  const drag = maintenanceDrag;
  if (!drag || drag.id !== id || drag.source !== source) return;
  if (!drag.active) {
    if (Math.hypot(x - drag.x,y - drag.y) > 8) endMaintenanceDrag(false);
    return;
  }
  if (event.cancelable) event.preventDefault();
  drag.y = y;
  drag.moved = true;
  cancelAnimationFrame(drag.frame);
  locateMaintenanceDrop();
}

function endMaintenanceDrag(save,event) {
  const drag = maintenanceDrag;
  if (!drag) return;
  maintenanceDrag = null;
  clearTimeout(drag.timer);
  cancelAnimationFrame(drag.frame);
  drag.entry.classList.remove("is-dragging");
  drag.list.classList.remove("is-dragging");
  drag.marker?.classList.remove("drop-before","drop-after");
  if (!drag.active) return;
  if (event?.cancelable) event.preventDefault();
  suppressMaintenanceClickUntil = Date.now() + 450;
  if (save && drag.entry.isConnected && drag.target !== undefined) {
    const vehicle = findVehicle(drag.vehicleId);
    if (vehicle && route().id === vehicle.id) changeMaintenanceOrder(vehicle,drag.entry.dataset.key,drag.target);
  }
}

main.addEventListener("pointerdown",event => {
  if (event.pointerType !== "touch" && event.button === 0) {
    beginMaintenanceDrag(event.target,event.clientX,event.clientY,event.pointerId,"pointer");
  }
});
document.addEventListener("pointermove",event => {
  moveMaintenanceDrag(event.clientX,event.clientY,event.pointerId,"pointer",event);
});
document.addEventListener("pointerup",event => {
  if (maintenanceDrag?.source === "pointer" && maintenanceDrag.id === event.pointerId) endMaintenanceDrag(true,event);
});
document.addEventListener("pointercancel",event => {
  if (maintenanceDrag?.source === "pointer" && maintenanceDrag.id === event.pointerId) endMaintenanceDrag(false);
});
main.addEventListener("touchstart",event => {
  if (event.touches.length !== 1) return endMaintenanceDrag(false);
  const touch = event.changedTouches[0];
  beginMaintenanceDrag(event.target,touch.clientX,touch.clientY,touch.identifier,"touch");
},{passive:true});
document.addEventListener("touchmove",event => {
  if (event.touches.length !== 1) return endMaintenanceDrag(false);
  const touch = event.changedTouches[0];
  moveMaintenanceDrag(touch.clientX,touch.clientY,touch.identifier,"touch",event);
},{passive:false});
for (const name of ["touchend","touchcancel"]) {
  document.addEventListener(name,event => {
    if (maintenanceDrag?.source === "touch" &&
        Array.from(event.changedTouches).some(touch => maintenanceDrag.id === touch.identifier)) {
      endMaintenanceDrag(name === "touchend",event);
    }
  },{passive:false});
}
main.addEventListener("contextmenu",event => {
  if (event.target.closest(".maintenance-row")) event.preventDefault();
});
document.addEventListener("keydown",event => {
  if (event.key === "Escape" && maintenanceDrag) endMaintenanceDrag(false,event);
});
window.addEventListener("blur",() => endMaintenanceDrag(false));

document.addEventListener("click",event => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  if (target.dataset.action === "view-maintenance" &&
      (maintenanceDrag?.active || (event.detail > 0 && Date.now() < suppressMaintenanceClickUntil))) return;
  actions[target.dataset.action]?.(target.dataset.id);
});

editor.addEventListener("submit",event => {
  event.preventDefault();
  const error = editor.querySelector(".form-error");
  error.textContent = "";
  try {
    modal?.onSave?.(new FormData(event.target));
  } catch (problem) {
    error.textContent = problem.message;
  }
});

editor.addEventListener("cancel",() => { modal = null; });
editor.addEventListener("pointerdown",event => {
  if (event.target !== editor) return;
  const bounds = editor.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog();
});

function refreshRecordTable() {
  const records = matchingRecords();
  document.querySelector("#record-results").innerHTML = recordTable(records);
  document.querySelector("#record-count").textContent = records.length + "건";
}

main.addEventListener("input",event => {
  if (event.target.id !== "record-search") return;
  filters.query = event.target.value;
  refreshRecordTable();
});

main.addEventListener("change",event => {
  const ids = {"record-vehicle":"vehicle","record-category":"category","schedule-vehicle":"scheduleVehicle","cost-year":"year","cost-vehicle":"costVehicle"};
  const filter = ids[event.target.id];
  if (!filter) return;
  filters[filter] = event.target.value;
  if (filter === "vehicle" || filter === "category") refreshRecordTable();
  else {
    render();
    document.getElementById(event.target.id)?.focus({preventScroll:true});
  }
});

editor.addEventListener("change",event => {
  if (event.target.id !== "field-vehicle" || editor.querySelector("#dialog-title").textContent !== "정비 기록 추가") return;
  const vehicle = findVehicle(event.target.value);
  if (vehicle) editor.querySelector("#field-odometer").value = vehicle.odometer;
});

window.reviewGarageBackup = text => {
  try {
    const next = validateBackup(JSON.parse(text.replace(/^\uFEFF/,"")));
    confirmAction("백업으로 복원할까요?",`백업의 차량 ${next.vehicles.length}대, 정비 기록 ${next.records.length}건, 일정 ${next.schedules.length}건으로 현재 데이터를 교체합니다.`,
      "복원",() => finish(next,"백업을 복원했습니다.","",true),"dark");
  } catch (problem) {
    notify(problem instanceof SyntaxError ? "JSON 백업 파일을 읽을 수 없습니다." : problem.message);
  }
};

window.addEventListener("hashchange",() => {
  endMaintenanceDrag(false);
  closeDialog();
  render();
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
});
window.addEventListener("storage",event => {
  if (event.key !== STORAGE_KEY || !event.newValue) return;
  try {
    state = validateBackup(JSON.parse(event.newValue));
    render();
  } catch {
    notify("다른 탭의 데이터를 불러올 수 없습니다.");
  }
});
document.querySelector(".skip-link").addEventListener("click",event => {
  event.preventDefault();
  main.focus();
});

render();
if (startupError) notify(startupError);
