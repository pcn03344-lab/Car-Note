"use strict";

// All browser / Android differences are confined to this module.
window.GaragePlatform = (() => {
  const nativeFiles = window.GarageFiles;
  const nativeStorage = window.GarageStorage;
  const isAndroid = Boolean(nativeFiles);
  function report(error) {
    const message = error?.message || "파일을 처리할 수 없습니다.";
    if (typeof notify === "function") notify(message);
  }

  function pickFile(accept,onFile) {
    const picker = document.createElement("input");
    picker.type = "file";
    picker.accept = accept;
    picker.hidden = true;
    document.body.append(picker);
    picker.addEventListener("change",async () => {
      const file = picker.files[0];
      picker.remove();
      if (file) {
        try { await onFile(file); } catch (error) { report(error); }
      }
    },{once:true});
    picker.addEventListener("cancel",() => picker.remove(),{once:true});
    picker.click();
  }

  function save(data,type,filename) {
    if (nativeFiles) {
      nativeFiles.save(data,filename);
      return false;
    }
    const url = URL.createObjectURL(new Blob([data],{type}));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url),1000);
    return true;
  }

  function openBackup() {
    if (nativeFiles) return nativeFiles.openBackup();
    pickFile(".json,application/json",async file => {
      if (file.size > 24 * 1024 * 1024) throw new Error("24MB 이하의 JSON 백업을 선택해 주세요.");
      window.reviewGarageBackup(await file.text());
    });
  }

  function choosePhoto(vehicleId) {
    if (nativeFiles) return nativeFiles.choosePhoto(vehicleId);
    pickFile("image/*",async file => {
      if (!file.type.startsWith("image/")) throw new Error("사진 파일을 선택해 주세요.");
      const url = URL.createObjectURL(file);
      try {
        const photo = new Image();
        await new Promise((resolve,reject) => {
          photo.onload = resolve;
          photo.onerror = () => reject(new Error("이 사진을 읽을 수 없습니다. JPG 또는 PNG를 선택해 주세요."));
          photo.src = url;
        });
        const scale = Math.min(1,720 / Math.max(photo.naturalWidth,photo.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1,Math.round(photo.naturalWidth * scale));
        canvas.height = Math.max(1,Math.round(photo.naturalHeight * scale));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(photo,0,0,canvas.width,canvas.height);
        let data;
        for (let quality = 0.85; quality >= 0.25; quality -= 0.1) {
          data = canvas.toDataURL("image/jpeg",quality);
          if (data.length <= 150000) break;
        }
        if (data.length > 160000) throw new Error("사진 크기를 줄여 다시 선택해 주세요.");
        window.applyGaragePhoto(vehicleId,data);
      } finally {
        URL.revokeObjectURL(url);
      }
    });
  }

  function capabilities() {
    if (window.GarageDevice) {
      try { return JSON.parse(window.GarageDevice.capabilities()); } catch {}
    }
    return {gps:false,bluetooth:false,notifications:false};
  }
  return Object.freeze({isAndroid,nativeStorage,save,openBackup,choosePhoto,capabilities});
})();
