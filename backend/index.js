// index.js
const fs = require("fs");
const path = require("path");
const readline = require("readline");
const { EJSON } = require("bson");
const mongoose = require("mongoose");

// --- User can define column renaming here ---
// INSERT INTO `elektronik_test1` (`testID`, `E1`, `E2`, `E3`, `E4`, `E5`, `E6`, `E7`,
//    `E8`, `E9`, `E10`, `E11`, `E12`, `E13`, `E14`, `E15`, `E16`, `E17`, `E18`, `E19`,
//     `E20`, `E21`, `E22`, `E23`, `E24`, `E25`, `testTarihi`, `aciklama`, `GovdeNo`) VALUES
const columnMap = {
  _global: {},
  makine: {
    tKafaNo: "termalKafaNo",
    yazilimVersiyon: "yazilimVersiyonu",
    devreVersiyon: "devreVersiyonu",
    parametrikDegerler: "parametreler",
    kalibrasyon: "kalibrasyonDegeri",
    garantiSuresi: "garantiSuresiAy",
    garantiBitis: "garantiBitisTarihi",
  },
  dispencer: {
    makineSeriNo: "machineSerialNo",
    musteri: "customer",
    makineTipi: "machineType",
    satisTarihi: "salesDate",
    govdeNo: "bodyNo",
    dYazVersiyonu: "firmwareVersion",
    seriNo: "serialNo",
    bldcSeriNo: "bldcSerialNo",
    dkSeriNo: "externalCardSerialNo",
    motorKodu: "motorCode",
    aciklama: "description",
  },
  elektronik_test1: {
    E1: "kisaDevreVarMi",
    E2: "pcbKalinlikSorunu",
    E3: "ribbon1Ribbon2CassetteSensoru",
    E4: "switchCalisiyorMu",
    E5: "motorDriverIsinma",
    E6: "kabloSinyalBozulma",
    E7: "kafaKablosuBoyutuUygunMu",
    E8: "kafaKablosuSurtunme",
    E9: "kafaKablosuPinSorunu",
    E10: "encoderSinyalSorunu",
    E11: "onOffAnahtari",
    E12: "kafaAnahtarlamaSinyalleri",
    E13: "kafaVoltaj24VAyarlandiMi",
    E14: "kabloUzunluguSorunu",
    E15: "soketSilikonlandiMi",
    E16: "motorDriverSigortaHata",
    E17: "anakartSigortaHata",
    E18: "isiticiOnIsitmaAktifken",
    E19: "isiticiOnIsitmaKafaYokken",
    E20: "testPointVoltajiOlctuMu",
    E21: "kontakCikisPinSorunu",
    E22: "ekranGirisSoketiSorunu",
    E23: "uzunkisakaKabloSorunu",
    E24: "kapakSensoruBoslukKontrol",
    E25: "kapakSensoruIsikVarMi",
    GovdeNo: "govdeNo",
  },
  elektronik_test2: {
    EW1: "ribbonRollerCapAyarlandiMi",
    EW2: "pulleyCapHatasi",
    EW3: "kontakLow24VGerilimDogruMu",
    EW4: "gndLow24VKisaDevreKontrol",
    EW5: "manyetikMakinaAmperOlcumu",
    EW6: "encoderParametreHatasi",
    EW7: "enSonParametrelerYuklendiMi",
    EW8: "kontak1Sinyali",
    EW9: "kontak2Sinyali",
    EW10: "yatayLimitSensoruYerindeMi",
    EW11: "ribbonSwitchKontrolMenu",
    EW12: "ribbonCapKontrolMenu",
    EW13: "baskiKafaSicakligiKontrol",
    EW14: "termalBaskiKafaVoltaji",
    EW15: "devreYazilimTipiKontrol",
    EW16: "yazilimAdiSurumDogruMu",
    EW17: "encoderPozisyonDegisiyorMu",
    EW18: "sigortalarYesilYaniyorMu",
    EW19: "kontrolButonlariCalisiyorMu",
    EW20: "yazdirButonuTakilma",
    EW21: "durdurButonuDegisiklik",
    EW22: "yazmaSinyalHatasi",
    EW23: "updateHatasi",
    EW24: "missingPrintHatasi",
    EW25: "encoderHatasi",
    EW26: "printModeHatasi",
    EW27: "slowSpeedVibrationLimitiAyarlandiMi",
    EW28: "tphHoldDegeriAyarlandiMi",
    EW29: "onLedlerCalisiyorMu",
    EW30: "horizontalMotorLock",
    EW31: "repeatLimitCancelledPrint",
    EW32: "internalVeTriggerPrintSignal",
    EW33: "kontrastDegisinceBaskiKoyuluguDegisiyorMu",
    EW34: "minSpeed0IkenKafaBasiliMi",
    EW35: "ribonSaveOzelligi",
    EW36: "kafaTakiliDegilkenHata",
    EW37: "baskiKalitesiVeKafaAcisi",
    EW38: "hariciCizgiVarMi",
    EW39: "ribonuAltinaAlmaVarMi",
    EW40: "ribonuAltinaAldigindaHata",
    EW41: "ribonBoslugu1mmMi",
    EW42: "siparisFormunaGoreYazilimDonanim",
    EW43: "hataSinyali",
    EW44: "guncellemeliSablonBaskiDegisiyorMu",
    EW45: "baskiUzatmaEgme",
    EW46: "horizontalRibbonSave",
    EW47: "kafaDirenciGirildiMi",
    GovdeNo: "govdeNo",
  },
  software_test: {
    S1: "makineEkranIletisim",
    S2: "dokunmatikEkran",
    S3: "duzenlemePenceresiCalisiyor",
    S4: "ayarlarPenceresiFonksiyonlari",
    S5: "toplamBaskiTPHSifirlanmis",
    S6: "usbBellekCalisiyor",
    S7: "templatesUpdatesKlasoruCalisiyor",
    S8: "intermittentTestButonu",
    S9: "ekranSaatKontrol",
    S10: "parametrikAyarlariDogru",
    S11: "termalKafaYanigi",
    S12: "networkAyarDegistirme",
    S13: "sablonSaatGuncelleniyor",
    S14: "ethernettenSablonYuklenebiliyor",
    S15: "seriportSablonYukleme",
    S17: "fontEkleme",
    S18: "vncKontrol",
    S19: "sablonSecimiBaskiSayaciSifirlama",
    S20: "otomatikDurmaOzelligi",
    S21: "sablonAcilmamaSebebiYaziyor",
    S22: "iranFontlarYukluMu",
    S23: "ekranSallanincaParcaDusme",
    S24: "makineTipiYonAyarlandi",
    S25: "acilisLogoMusteriDogruMu",
    S26: "lisansAktifMi",
    S27: "lisansAyarKontrolu",
    GovdeNo: "govdeNo",
  },
  mekanik_test: {
    T1: "kasetTakilmaZorlama",
    T2: "kasetKilidiRahat",
    T3: "kasetKapaliBoslukYok",
    T4: "kasetSurtunmeYapanCisimYok",
    T5: "mikaKapakTakilmaZorlama",
    T6: "mikaKapakMiknatisCekisiYeterli",
    T7: "makaralarKontrolEdildiMi",
    T8: "balerinTopuzSwitchBasiyor",
    T9: "ribonSensoruMiknatisCalisiyor",
    T10: "bosRibonFrenlemeAyariYapildi",
    T11: "ribonSarimiHizKontrol",
    T12: "yazmaSirasindaRibonGerginlik",
    T13: "ribonElleFrenlemeKontrol",
    T14: "doluRibonFrenMekanizmasi",
    T15: "ribonRuloSiklik",
    T16: "ribonKafaOrtalamasiDogru",
    T17: "ribonMotorMilRuloDonuyor",
    T18: "trigerKayisGerginlikKontrol",
    T19: "baskiMekanizmasiCalisiyorMu",
    T20: "kafaBaskiPlakasiParalel",
    T21: "kafaPistonlariTakilmiyor",
    T22: "yatayKizakZorlamaYok",
    T23: "pistonValfHavaKacagi",
    T24: "kamHareketTakilmaYok",
    T25: "kamMotorMilBoslukKontrol",
    T26: "intermittentYuzeyDeneme",
    T27: "zorPaketYaziKalitesi",
    T28: "montajAsinmaCizikYok",
    T29: "ekran43InchRenkLogoUygun",
    T30: "ekran7InchMontajGoruntuSorunuYok",
    T31: "ribonEtiketDogruYapistirildi",
    T32: "seriNoEtiketLogoUygun",
    T33: "traverseElleKontrol",
    T34: "traverseKayisGerginligi",
    T35: "traverseYazmaYuzeyiKontrol",
    T36: "farkliPaketBaskiTesti",
    GovdeNo: "govdeNo",
  },
};

// --- Default fields to add per table ---
const defaultFields = {
  makine: {
    degisiklik: false,
    createdBy: new mongoose.Types.ObjectId("6851820b9832c507d2be4b16"),
    createdAt: new Date("2025-07-18T06:43:56.116Z"),
  },
  dispencer: {
    createdBy: new mongoose.Types.ObjectId("6851820b9832c507d2be4b16"),
    createdAt: new Date("2025-07-18T06:43:56.116Z"),
    screenMotherboardVersion: "1.0.0",
    labelAdhesionDelay: 0,
    labelStretchValue: 0,
  },
  elektronik_test1: {
    createdBy: new mongoose.Types.ObjectId("6851820b9832c507d2be4b16"),
    createdAt: new Date("2025-07-18T06:43:56.116Z"),
  },
  elektronik_test2: {
    createdBy: new mongoose.Types.ObjectId("6851820b9832c507d2be4b16"),
    createdAt: new Date("2025-07-18T06:43:56.116Z"),
  },
  software_test: {
    gonderilenDil: "",
    createdBy: new mongoose.Types.ObjectId("6851820b9832c507d2be4b16"),
    createdAt: new Date("2025-07-18T06:43:56.116Z"),
  },
  mekanik_test: {
    createdBy: new mongoose.Types.ObjectId("6851820b9832c507d2be4b16"),
    createdAt: new Date("2025-07-18T06:43:56.116Z"),
  },
};

// --- Fields to skip per table ---
const skipFields = {
  _global: [],
  makine: ["idmakineseri", "marka"],
  dispencer: ["dispencerId"],
  elektronik_test1: ["testID"],
  elektronik_test2: ["testID"],
  mekanik_test: ["testID"],
  software_test: ["testID", "S16"],
};

const inputDir = path.join(__dirname, "input");
const outputDir = path.join(__dirname, "output");
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);

function splitValues(valuesStr) {
  const rows = [];
  let buf = "",
    depth = 0,
    inStr = false,
    strChar = null;
  for (let i = 0; i < valuesStr.length; i++) {
    const c = valuesStr[i],
      p = valuesStr[i - 1];
    if (!inStr && (c === '"' || c === "'")) {
      inStr = true;
      strChar = c;
      buf += c;
    } else if (inStr && c === strChar && p !== "\\") {
      inStr = false;
      buf += c;
    } else if (!inStr && c === "(") {
      depth++;
      buf += c;
    } else if (!inStr && c === ")") {
      depth--;
      buf += c;
      if (depth === 0) {
        rows.push(buf);
        buf = "";
        if (valuesStr[i + 1] === ",") i++;
      }
    } else {
      buf += c;
    }
  }
  return rows;
}

function parseRow(rowStr) {
  const inner = rowStr.slice(1, -1);
  const cols = [];
  let buf = "",
    inStr = false,
    strChar = null;
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i],
      p = inner[i - 1];
    if (!inStr && (c === '"' || c === "'")) {
      inStr = true;
      strChar = c;
      buf += c;
    } else if (inStr && c === strChar && p !== "\\") {
      inStr = false;
      buf += c;
    } else if (!inStr && c === ",") {
      cols.push(buf.trim());
      buf = "";
    } else {
      buf += c;
    }
  }
  cols.push(buf.trim());
  return cols.map((val) => {
    val = val.trim();
    if (/^'.*'$/.test(val) || /^".*"$/.test(val)) {
      return val
        .slice(1, -1)
        .replace(/\\'/g, "'")
        .replace(/\\"/g, '"')
        .replace(/\\r\\n/g, " ")
        .replace(/\\n/g, " ")
        .replace(/\\r/g, " ")
        .replace(/\\t/g, " ")
        .replace(/\\/g, "")
        .replace(/Ã¼/g, "ü")
        .replace(/Ãœ/g, "Ü")
        .replace(/Ã§/g, "ç")
        .replace(/Ã‡/g, "Ç")
        .replace(/Ã¶/g, "ö")
        .replace(/Ã–/g, "Ö")
        .replace(/ÅŸ/g, "ş")
        .replace(/Åž/g, "Ş")
        .replace(/Ä±/g, "ı")
        .replace(/Ä°/g, "İ")
        .replace(/ÄŸ/g, "ğ")
        .replace(/Äž/g, "Ğ");
    }
    if (/^NULL$/i.test(val)) return null;
    if (!isNaN(val)) return Number(val);
    return val;
  });
}

function processInsert(stmt, outputMap) {
  const re =
    /INSERT\s+INTO\s+`?(\w+)`?\s*\(([\s\S]*?)\)\s*VALUES\s*([\s\S]*?);$/i;
  const m = stmt.trim().match(re);
  if (!m) return;
  const [, table, cols, vals] = m;
  const fields = cols.split(",").map((c) => c.replace(/`/g, "").trim());
  const rows = splitValues(vals);
  if (!rows.length) return;
  outputMap[table] = outputMap[table] || [];

  function parseDate(str) {
    if (!str) return null;
    const parts = str.split(/[.\/]/g);
    if (parts.length !== 3) return null;
    const [d, m, y] = parts.map((p) => parseInt(p, 10));
    if (isNaN(d) || isNaN(m) || isNaN(y)) return null;
    return new Date(y, m - 1, d);
  }

  rows.forEach((r) => {
    const values = parseRow(r);
    const obj = {};
    const mapForTable = columnMap[table] || {};
    const globalMap = columnMap._global || {};

    // map & skip
    fields.forEach((fld, i) => {
      if (
        skipFields._global.includes(fld) ||
        (skipFields[table] && skipFields[table].includes(fld))
      )
        return;

      const key = mapForTable[fld] || globalMap[fld] || fld;
      let value = values[i];

      // sadece elektronik_test1-2 için EVET/HAYIR -> boolean dönüşümü
      if (
        [
          "elektronik_test1",
          "elektronik_test2",
          "software_test",
          "mekanik_test",
        ].includes(table)
      ) {
        if (typeof value === "string") {
          const lowered = value.toLowerCase();
          if (["evet", "true", "1"].includes(lowered)) value = true;
          else if (["hayır", "hayir", "false", "0"].includes(lowered))
            value = false;
        }
      }

      obj[key] = value;
    });

    // sadece makine veya dispencer tabloları için satış tarihi hesaplamaları ve şifreli flag
    if (["makine", "dispencer"].includes(table)) {
      const sd = obj.satisTarihi || "";
      const gy = obj.garantiSuresiAy;
      const gb = obj.garantiBitisTarihi || "";
      const dateS = parseDate(sd);
      const dateB = parseDate(gb);
      const dur = typeof gy === "number" ? gy : parseInt(gy, 10);
      const hasS = dateS instanceof Date;
      const hasB = dateB instanceof Date;
      const hasD = !isNaN(dur);

      if (!hasS && hasB && hasD) {
        const dt = new Date(dateB);
        dt.setMonth(dt.getMonth() - dur);
        obj.satisTarihi = dt.toLocaleDateString("tr-TR");
      } else if (!hasB && hasS && hasD) {
        const dt = new Date(dateS);
        dt.setMonth(dt.getMonth() + dur);
        obj.garantiBitisTarihi = dt.toISOString();
      } else if (!hasD && hasS && hasB) {
        const yrDiff = dateB.getFullYear() - dateS.getFullYear();
        const moDiff = dateB.getMonth() - dateS.getMonth();
        obj.garantiSuresiAy = yrDiff * 12 + moDiff;
      }

      obj.sifreli = Boolean(obj.sifre && obj.sifre !== "");
    }

    // defaultFields
    if (defaultFields[table]) Object.assign(obj, defaultFields[table]);
    outputMap[table].push(obj);
  });
}

// main processing
const sqlFiles = fs
  .readdirSync(inputDir)
  .filter((f) => f.toLowerCase().endsWith(".sql"));
const outputMap = {};
let pending = sqlFiles.length;

sqlFiles.forEach((file) => {
  let inInsert = false,
    buf = "";
  const rl = readline.createInterface({
    input: fs.createReadStream(path.join(inputDir, file), { encoding: "utf8" }),
    crlfDelay: Infinity,
  });
  rl.on("line", (line) => {
    const t = line.trim();
    if (!inInsert && /^INSERT\s+INTO/i.test(t)) {
      inInsert = true;
      buf = line + "\n";
    } else if (inInsert) {
      buf += line + "\n";
      if (t.endsWith(";")) {
        processInsert(buf, outputMap);
        inInsert = false;
        buf = "";
      }
    }
  });
  rl.on("close", () => {
    pending--;
    if (pending === 0) {
      Object.keys(outputMap).forEach((table) => {
        const outPath = path.join(outputDir, `${table}.json`);
        const raw = EJSON.stringify(outputMap[table], { relaxed: false });
        const pretty = JSON.stringify(JSON.parse(raw), null, 2);
        fs.writeFileSync(outPath, pretty, "utf8");
        console.log(`Wrote ${table}.json (${outputMap[table].length})`);
      });
    }
  });
  rl.on("error", (err) => {
    console.error(`Error (${file}):`, err);
    pending--;
  });
});
