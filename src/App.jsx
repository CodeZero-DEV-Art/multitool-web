import { useEffect, useMemo, useRef, useState } from "react";

const TOOL_LIST = [
  { id: "password", labelKey: "tools.password" },
  { id: "calculator", labelKey: "tools.calculator" },
  { id: "csv", labelKey: "tools.csv" },
  { id: "inventory", labelKey: "tools.inventory" },
  { id: "converter", labelKey: "tools.converter" },
  { id: "currency", labelKey: "tools.currency" },
  { id: "pomodoro", labelKey: "tools.pomodoro" },
  { id: "qr", labelKey: "tools.qr" },
  { id: "image", labelKey: "tools.image" },
  { id: "notes", labelKey: "tools.notes" },
  { id: "hash", labelKey: "tools.hash" },
  { id: "validator", labelKey: "tools.validator" },
  { id: "counter", labelKey: "tools.counter" },
  { id: "kanban", labelKey: "tools.kanban" },
  { id: "regex", labelKey: "tools.regex" },
  { id: "palette", labelKey: "tools.palette" },
  { id: "format", labelKey: "tools.format" },
  { id: "beautify", labelKey: "tools.beautify" },
  { id: "contrast", labelKey: "tools.contrast" },
  { id: "markdown", labelKey: "tools.markdown" },
  { id: "idlab", labelKey: "tools.idlab" },
  { id: "stopwatch", labelKey: "tools.stopwatch" },
  { id: "snippets", labelKey: "tools.snippets" },
];

const LANGUAGE_KEY = "multitool_lang_v1";

const TRANSLATIONS = {
  es: {
    app: {
      eyebrow: "Multitool SPA",
      title: "Un panel con herramientas practicas para tu dia a dia.",
      subtitle: "Concentra tus utilidades en una sola app, con estilo moderno y trabajo offline.",
      language: "Idioma",
      langEs: "ES",
      langEn: "EN",
    },
    tools: {
      password: "Centro de Contrasenas",
      calculator: "Calculadora",
      csv: "CSV Studio",
      inventory: "Inventario Offline",
      converter: "Convertidor",
      currency: "Monedas",
      pomodoro: "Pomodoro",
      qr: "QR Studio",
      image: "Imagen Lab",
      notes: "Notas",
      hash: "Hash Lab",
      validator: "Validador JSON/CSV",
      counter: "Conteo de Texto",
      kanban: "Kanban",
      regex: "Regex Lab",
      palette: "Paletas",
      format: "Convertidor JSON/CSV",
      beautify: "Beautifier",
      contrast: "Contraste",
      markdown: "Markdown",
      idlab: "IDs & Tiempo",
      stopwatch: "Cronometro",
      snippets: "Snippets",
    },
    common: {
      generate: "Generar",
      copy: "Copiar",
      clear: "Borrar",
      delete: "Borrar",
      save: "Guardar",
      apply: "Aplicar",
      reset: "Reiniciar",
      start: "Iniciar",
      pause: "Pausar",
      convert: "Convertir",
      result: "Resultado",
      search: "Buscar",
      filter: "Filtrar",
      sort: "Ordenar",
      preview: "Vista previa",
      optional: "Opcional",
      ready: "Listo",
      exportCsv: "Exportar CSV",
    },
  },
  en: {
    app: {
      eyebrow: "Multitool SPA",
      title: "One panel with practical tools for everyday work.",
      subtitle: "Keep utilities in a single app with a modern look and offline workflow.",
      language: "Language",
      langEs: "ES",
      langEn: "EN",
    },
    tools: {
      password: "Password Center",
      calculator: "Calculator",
      csv: "CSV Studio",
      inventory: "Offline Inventory",
      converter: "Unit Converter",
      currency: "Currency",
      pomodoro: "Pomodoro",
      qr: "QR Studio",
      image: "Image Lab",
      notes: "Notes",
      hash: "Hash Lab",
      validator: "JSON/CSV Validator",
      counter: "Text Counter",
      kanban: "Kanban",
      regex: "Regex Lab",
      palette: "Palettes",
      format: "JSON/CSV Converter",
      beautify: "Beautifier",
      contrast: "Contrast",
      markdown: "Markdown",
      idlab: "IDs & Time",
      stopwatch: "Stopwatch",
      snippets: "Snippets",
    },
    common: {
      generate: "Generate",
      copy: "Copy",
      clear: "Clear",
      delete: "Delete",
      save: "Save",
      apply: "Apply",
      reset: "Reset",
      start: "Start",
      pause: "Pause",
      convert: "Convert",
      result: "Result",
      search: "Search",
      filter: "Filter",
      sort: "Sort",
      preview: "Preview",
      optional: "Optional",
      ready: "Ready",
      exportCsv: "Export CSV",
    },
  },
};

const getTranslation = (lang, key) => {
  const target = TRANSLATIONS[lang] || TRANSLATIONS.es;
  return key.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : null), target) ?? key;
};

const choose = (lang, esValue, enValue) => (lang === "es" ? esValue : enValue);

const STRENGTH_LABELS = {
  es: ["Muy Debil", "Debil", "Moderada", "Fuerte", "Muy Fuerte"],
  en: ["Very Weak", "Weak", "Moderate", "Strong", "Very Strong"],
};

const strengthColor = (score) => {
  if (score >= 5) return "var(--ok)";
  if (score === 4) return "var(--good)";
  if (score === 3) return "var(--warn)";
  return "var(--bad)";
};

const evaluatePassword = (password, lang) => {
  let score = 0;
  const lengthOk = password.length >= 8;
  const uppercase = /[A-Z]/.test(password);
  const lowercase = /[a-z]/.test(password);
  const digit = /\d/.test(password);
  const special = /[^\w\s]/.test(password);
  if (lengthOk) score += 1;
  if (uppercase) score += 1;
  if (lowercase) score += 1;
  if (digit) score += 1;
  if (special) score += 1;
  const labels = STRENGTH_LABELS[lang] || STRENGTH_LABELS.es;
  const label = labels[Math.max(0, Math.min(score - 1, 4))] || labels[0];
  return { score, label };
};

const secureRandom = (max) => {
  if (window.crypto && window.crypto.getRandomValues) {
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    return array[0] % max;
  }
  return Math.floor(Math.random() * max);
};

const generatePassword = (length) => {
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const digits = "0123456789";
  const special = "!@#$%^&*()_+-={}[]|:;,.?/";
  const all = upper + lower + digits + special;
  const picks = [
    upper[secureRandom(upper.length)],
    lower[secureRandom(lower.length)],
    digits[secureRandom(digits.length)],
    special[secureRandom(special.length)],
  ];
  for (let i = picks.length; i < length; i += 1) {
    picks.push(all[secureRandom(all.length)]);
  }
  for (let i = picks.length - 1; i > 0; i -= 1) {
    const j = secureRandom(i + 1);
    [picks[i], picks[j]] = [picks[j], picks[i]];
  }
  return picks.join("");
};

const parseCSV = (text) => {
  const rows = [];
  let current = "";
  let inQuotes = false;
  let row = [];

  const pushCell = () => {
    row.push(current);
    current = "";
  };

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];
    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      pushCell();
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") {
        i += 1;
      }
      pushCell();
      if (row.length > 1 || row[0] !== "") {
        rows.push(row);
      }
      row = [];
    } else {
      current += char;
    }
  }
  pushCell();
  if (row.length > 1 || row[0] !== "") {
    rows.push(row);
  }

  if (!rows.length) return { columns: [], rows: [] };
  const columns = rows[0].map((col) => col.trim());
  const dataRows = rows.slice(1).map((cells) => {
    const obj = {};
    columns.forEach((col, idx) => {
      obj[col] = (cells[idx] ?? "").trim();
    });
    return obj;
  });
  return { columns, rows: dataRows };
};

const toCSV = (columns, rows) => {
  const escapeCell = (value) => {
    const text = String(value ?? "");
    if (/[",\n\r]/.test(text)) {
      return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
  };
  const header = columns.map(escapeCell).join(",");
  const body = rows.map((row) => columns.map((col) => escapeCell(row[col] ?? "")).join(",")).join("\n");
  return `${header}\n${body}`;
};

const downloadFile = (filename, content, type = "text/plain") => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const UNITS = {
  length: {
    label: "Longitud",
    labelEn: "Length",
    units: {
      m: 1,
      km: 1000,
      cm: 0.01,
      mm: 0.001,
      in: 0.0254,
      ft: 0.3048,
      yd: 0.9144,
      mi: 1609.34,
    },
  },
  weight: {
    label: "Peso",
    labelEn: "Weight",
    units: {
      kg: 1,
      g: 0.001,
      lb: 0.453592,
      oz: 0.0283495,
    },
  },
  temp: {
    label: "Temperatura",
    labelEn: "Temperature",
    units: {
      C: "C",
      F: "F",
      K: "K",
    },
  },
};

const convertTemperature = (value, from, to) => {
  let celsius = value;
  if (from === "F") celsius = ((value - 32) * 5) / 9;
  if (from === "K") celsius = value - 273.15;
  if (to === "C") return celsius;
  if (to === "F") return (celsius * 9) / 5 + 32;
  return celsius + 273.15;
};

const convertUnit = (category, value, from, to) => {
  if (category === "temp") {
    return convertTemperature(value, from, to);
  }
  const map = UNITS[category].units;
  return (value * map[from]) / map[to];
};

const md5 = (string) => {
  const rotateLeft = (lValue, iShiftBits) => (lValue << iShiftBits) | (lValue >>> (32 - iShiftBits));
  const addUnsigned = (lX, lY) => {
    const lX4 = lX & 0x40000000;
    const lY4 = lY & 0x40000000;
    const lX8 = lX & 0x80000000;
    const lY8 = lY & 0x80000000;
    const lResult = (lX & 0x3fffffff) + (lY & 0x3fffffff);
    if (lX4 & lY4) return lResult ^ 0x80000000 ^ lX8 ^ lY8;
    if (lX4 | lY4) {
      if (lResult & 0x40000000) return lResult ^ 0xc0000000 ^ lX8 ^ lY8;
      return lResult ^ 0x40000000 ^ lX8 ^ lY8;
    }
    return lResult ^ lX8 ^ lY8;
  };
  const f = (x, y, z) => (x & y) | (~x & z);
  const g = (x, y, z) => (x & z) | (y & ~z);
  const h = (x, y, z) => x ^ y ^ z;
  const i = (x, y, z) => y ^ (x | ~z);
  const ff = (a, b, c, d, x, s, ac) => addUnsigned(rotateLeft(addUnsigned(addUnsigned(a, f(b, c, d)), addUnsigned(x, ac)), s), b);
  const gg = (a, b, c, d, x, s, ac) => addUnsigned(rotateLeft(addUnsigned(addUnsigned(a, g(b, c, d)), addUnsigned(x, ac)), s), b);
  const hh = (a, b, c, d, x, s, ac) => addUnsigned(rotateLeft(addUnsigned(addUnsigned(a, h(b, c, d)), addUnsigned(x, ac)), s), b);
  const ii = (a, b, c, d, x, s, ac) => addUnsigned(rotateLeft(addUnsigned(addUnsigned(a, i(b, c, d)), addUnsigned(x, ac)), s), b);
  const convertToWordArray = (str) => {
    const lWordCount = [];
    let lMessageLength = str.length;
    let lNumberOfWordsTempOne = lMessageLength + 8;
    let lNumberOfWordsTempTwo = (lNumberOfWordsTempOne - (lNumberOfWordsTempOne % 64)) / 64;
    let lNumberOfWords = (lNumberOfWordsTempTwo + 1) * 16;
    let lBytePosition = 0;
    let lByteCount = 0;
    while (lByteCount < lMessageLength) {
      const lWordCountIndex = (lByteCount - (lByteCount % 4)) / 4;
      lWordCount[lWordCountIndex] = lWordCount[lWordCountIndex] || 0;
      lWordCount[lWordCountIndex] |= str.charCodeAt(lByteCount) << ((lByteCount % 4) * 8);
      lByteCount += 1;
    }
    const lWordCountIndex = (lByteCount - (lByteCount % 4)) / 4;
    lWordCount[lWordCountIndex] = lWordCount[lWordCountIndex] || 0;
    lWordCount[lWordCountIndex] |= 0x80 << ((lByteCount % 4) * 8);
    lWordCount[lNumberOfWords - 2] = lMessageLength << 3;
    lWordCount[lNumberOfWords - 1] = lMessageLength >>> 29;
    return lWordCount;
  };
  const wordToHex = (lValue) => {
    let wordToHexValue = "";
    let wordToHexValueTemp = "";
    for (let lCount = 0; lCount <= 3; lCount += 1) {
      const lByte = (lValue >>> (lCount * 8)) & 255;
      wordToHexValueTemp = `0${lByte.toString(16)}`;
      wordToHexValue += wordToHexValueTemp.substr(wordToHexValueTemp.length - 2, 2);
    }
    return wordToHexValue;
  };
  let x = [];
  let k;
  let a;
  let b;
  let c;
  let d;
  let aa;
  let bb;
  let cc;
  let dd;
  const S11 = 7;
  const S12 = 12;
  const S13 = 17;
  const S14 = 22;
  const S21 = 5;
  const S22 = 9;
  const S23 = 14;
  const S24 = 20;
  const S31 = 4;
  const S32 = 11;
  const S33 = 16;
  const S34 = 23;
  const S41 = 6;
  const S42 = 10;
  const S43 = 15;
  const S44 = 21;
  x = convertToWordArray(string);
  a = 0x67452301;
  b = 0xefcdab89;
  c = 0x98badcfe;
  d = 0x10325476;
  for (k = 0; k < x.length; k += 16) {
    aa = a;
    bb = b;
    cc = c;
    dd = d;
    a = ff(a, b, c, d, x[k + 0], S11, 0xd76aa478);
    d = ff(d, a, b, c, x[k + 1], S12, 0xe8c7b756);
    c = ff(c, d, a, b, x[k + 2], S13, 0x242070db);
    b = ff(b, c, d, a, x[k + 3], S14, 0xc1bdceee);
    a = ff(a, b, c, d, x[k + 4], S11, 0xf57c0faf);
    d = ff(d, a, b, c, x[k + 5], S12, 0x4787c62a);
    c = ff(c, d, a, b, x[k + 6], S13, 0xa8304613);
    b = ff(b, c, d, a, x[k + 7], S14, 0xfd469501);
    a = ff(a, b, c, d, x[k + 8], S11, 0x698098d8);
    d = ff(d, a, b, c, x[k + 9], S12, 0x8b44f7af);
    c = ff(c, d, a, b, x[k + 10], S13, 0xffff5bb1);
    b = ff(b, c, d, a, x[k + 11], S14, 0x895cd7be);
    a = ff(a, b, c, d, x[k + 12], S11, 0x6b901122);
    d = ff(d, a, b, c, x[k + 13], S12, 0xfd987193);
    c = ff(c, d, a, b, x[k + 14], S13, 0xa679438e);
    b = ff(b, c, d, a, x[k + 15], S14, 0x49b40821);
    a = gg(a, b, c, d, x[k + 1], S21, 0xf61e2562);
    d = gg(d, a, b, c, x[k + 6], S22, 0xc040b340);
    c = gg(c, d, a, b, x[k + 11], S23, 0x265e5a51);
    b = gg(b, c, d, a, x[k + 0], S24, 0xe9b6c7aa);
    a = gg(a, b, c, d, x[k + 5], S21, 0xd62f105d);
    d = gg(d, a, b, c, x[k + 10], S22, 0x2441453);
    c = gg(c, d, a, b, x[k + 15], S23, 0xd8a1e681);
    b = gg(b, c, d, a, x[k + 4], S24, 0xe7d3fbc8);
    a = gg(a, b, c, d, x[k + 9], S21, 0x21e1cde6);
    d = gg(d, a, b, c, x[k + 14], S22, 0xc33707d6);
    c = gg(c, d, a, b, x[k + 3], S23, 0xf4d50d87);
    b = gg(b, c, d, a, x[k + 8], S24, 0x455a14ed);
    a = gg(a, b, c, d, x[k + 13], S21, 0xa9e3e905);
    d = gg(d, a, b, c, x[k + 2], S22, 0xfcefa3f8);
    c = gg(c, d, a, b, x[k + 7], S23, 0x676f02d9);
    b = gg(b, c, d, a, x[k + 12], S24, 0x8d2a4c8a);
    a = hh(a, b, c, d, x[k + 5], S31, 0xfffa3942);
    d = hh(d, a, b, c, x[k + 8], S32, 0x8771f681);
    c = hh(c, d, a, b, x[k + 11], S33, 0x6d9d6122);
    b = hh(b, c, d, a, x[k + 14], S34, 0xfde5380c);
    a = hh(a, b, c, d, x[k + 1], S31, 0xa4beea44);
    d = hh(d, a, b, c, x[k + 4], S32, 0x4bdecfa9);
    c = hh(c, d, a, b, x[k + 7], S33, 0xf6bb4b60);
    b = hh(b, c, d, a, x[k + 10], S34, 0xbebfbc70);
    a = hh(a, b, c, d, x[k + 13], S31, 0x289b7ec6);
    d = hh(d, a, b, c, x[k + 0], S32, 0xeaa127fa);
    c = hh(c, d, a, b, x[k + 3], S33, 0xd4ef3085);
    b = hh(b, c, d, a, x[k + 6], S34, 0x4881d05);
    a = hh(a, b, c, d, x[k + 9], S31, 0xd9d4d039);
    d = hh(d, a, b, c, x[k + 12], S32, 0xe6db99e5);
    c = hh(c, d, a, b, x[k + 15], S33, 0x1fa27cf8);
    b = hh(b, c, d, a, x[k + 2], S34, 0xc4ac5665);
    a = ii(a, b, c, d, x[k + 0], S41, 0xf4292244);
    d = ii(d, a, b, c, x[k + 7], S42, 0x432aff97);
    c = ii(c, d, a, b, x[k + 14], S43, 0xab9423a7);
    b = ii(b, c, d, a, x[k + 5], S44, 0xfc93a039);
    a = ii(a, b, c, d, x[k + 12], S41, 0x655b59c3);
    d = ii(d, a, b, c, x[k + 3], S42, 0x8f0ccc92);
    c = ii(c, d, a, b, x[k + 10], S43, 0xffeff47d);
    b = ii(b, c, d, a, x[k + 1], S44, 0x85845dd1);
    a = ii(a, b, c, d, x[k + 8], S41, 0x6fa87e4f);
    d = ii(d, a, b, c, x[k + 15], S42, 0xfe2ce6e0);
    c = ii(c, d, a, b, x[k + 6], S43, 0xa3014314);
    b = ii(b, c, d, a, x[k + 13], S44, 0x4e0811a1);
    a = ii(a, b, c, d, x[k + 4], S41, 0xf7537e82);
    d = ii(d, a, b, c, x[k + 11], S42, 0xbd3af235);
    c = ii(c, d, a, b, x[k + 2], S43, 0x2ad7d2bb);
    b = ii(b, c, d, a, x[k + 9], S44, 0xeb86d391);
    a = addUnsigned(a, aa);
    b = addUnsigned(b, bb);
    c = addUnsigned(c, cc);
    d = addUnsigned(d, dd);
  }
  return (wordToHex(a) + wordToHex(b) + wordToHex(c) + wordToHex(d)).toLowerCase();
};

const uuidv4 = () => {
  if (crypto.randomUUID) return crypto.randomUUID();
  const buffer = new Uint8Array(16);
  crypto.getRandomValues(buffer);
  buffer[6] = (buffer[6] & 0x0f) | 0x40;
  buffer[8] = (buffer[8] & 0x3f) | 0x80;
  const hex = Array.from(buffer).map((b) => b.toString(16).padStart(2, "0"));
  return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex
    .slice(6, 8)
    .join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
};

const randomPalette = (count = 5) => {
  const baseHue = Math.floor(Math.random() * 360);
  return Array.from({ length: count }, (_, idx) => {
    const hue = (baseHue + idx * 28) % 360;
    const saturation = 70 - idx * 4;
    const lightness = 55 + ((idx % 2) * 8 - 4);
    return `hsl(${hue} ${saturation}% ${lightness}%)`;
  });
};

const hexToRgb = (hex) => {
  const sanitized = hex.replace("#", "").trim();
  if (sanitized.length !== 6) return null;
  const num = Number.parseInt(sanitized, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
};

const luminance = ({ r, g, b }) => {
  const normalize = (value) => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * normalize(r) + 0.7152 * normalize(g) + 0.0722 * normalize(b);
};

const contrastRatio = (hex1, hex2) => {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  if (!rgb1 || !rgb2) return null;
  const lum1 = luminance(rgb1);
  const lum2 = luminance(rgb2);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return (brightest + 0.05) / (darkest + 0.05);
};

const escapeHtml = (value) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");

const markdownToHtml = (text) => {
  const escaped = escapeHtml(text);
  const lines = escaped.split("\n");
  const rendered = lines
    .map((line) => {
      if (/^###\s/.test(line)) return `<h3>${line.replace(/^###\s/, "")}</h3>`;
      if (/^##\s/.test(line)) return `<h2>${line.replace(/^##\s/, "")}</h2>`;
      if (/^#\s/.test(line)) return `<h1>${line.replace(/^#\s/, "")}</h1>`;
      if (/^-\s/.test(line)) return `<li>${line.replace(/^-\s/, "")}</li>`;
      return `<p>${line}</p>`;
    })
    .join("\n");
  const bold = rendered.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const italic = bold.replace(/\*(.+?)\*/g, "<em>$1</em>");
  const code = italic.replace(/`(.+?)`/g, "<code>$1</code>");
  const linked = code.replace(/\[(.+?)\]\((.+?)\)/g, "<a href=\"$2\" target=\"_blank\">$1</a>");
  return linked.replace(/(<li>.*<\/li>)/g, "<ul>$1</ul>");
};

const beautifyHtml = (input) => {
  const spaced = input.replace(/></g, ">\n<");
  return spaced;
};

const beautifyCss = (input) =>
  input
    .replace(/\s+/g, " ")
    .replace(/{/g, " {\n  ")
    .replace(/;/g, ";\n  ")
    .replace(/}\s*/g, "\n}\n")
    .trim();

const minifyCss = (input) =>
  input
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,])\s*/g, "$1")
    .trim();

const minifyHtml = (input) =>
  input
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .trim();

const CanvasChart = ({ config }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !config) return;
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, width, height);

    if (config.type === "message") {
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "14px sans-serif";
      ctx.fillText(config.message, 16, 32);
      return;
    }

    const padding = 40;
    const chartW = width - padding * 2;
    const chartH = height - padding * 2;

    const drawAxes = () => {
      ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padding, padding);
      ctx.lineTo(padding, height - padding);
      ctx.lineTo(width - padding, height - padding);
      ctx.stroke();
    };

    const drawLabel = (text, x, y) => {
      ctx.fillStyle = "#94a3b8";
      ctx.font = "12px sans-serif";
      ctx.fillText(text, x, y);
    };

    drawAxes();

    if (config.type === "histogram") {
      const bins = config.bins;
      const max = Math.max(...bins.map((b) => b.count), 1);
      const barWidth = chartW / bins.length;
      bins.forEach((bin, idx) => {
        const h = (bin.count / max) * chartH;
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(padding + idx * barWidth + 4, height - padding - h, barWidth - 8, h);
      });
      drawLabel(config.label, padding, padding - 10);
    }

    if (config.type === "bar") {
      const max = Math.max(...config.series.map((s) => s.value), 1);
      const barWidth = chartW / config.series.length;
      config.series.forEach((item, idx) => {
        const h = (item.value / max) * chartH;
        ctx.fillStyle = "#a78bfa";
        ctx.fillRect(padding + idx * barWidth + 6, height - padding - h, barWidth - 12, h);
      });
      drawLabel(config.label, padding, padding - 10);
    }

    if (config.type === "scatter") {
      const { points } = config;
      ctx.fillStyle = "#f472b6";
      points.forEach((pt) => {
        const x = padding + pt.x * chartW;
        const y = height - padding - pt.y * chartH;
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      });
      drawLabel(config.label, padding, padding - 10);
    }

    if (config.type === "box") {
      const { min, q1, median, q3, max } = config;
      const scale = (value) => (value - min) / (max - min || 1);
      const yBase = height - padding - chartH / 2;
      const boxY = yBase - 20;
      const boxH = 40;
      const x1 = padding + scale(q1) * chartW;
      const x2 = padding + scale(q3) * chartW;
      const xm = padding + scale(median) * chartW;
      const xmin = padding + scale(min) * chartW;
      const xmax = padding + scale(max) * chartW;
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 2;
      ctx.strokeRect(x1, boxY, x2 - x1, boxH);
      ctx.beginPath();
      ctx.moveTo(xm, boxY);
      ctx.lineTo(xm, boxY + boxH);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(xmin, yBase);
      ctx.lineTo(x1, yBase);
      ctx.moveTo(x2, yBase);
      ctx.lineTo(xmax, yBase);
      ctx.stroke();
      drawLabel(config.label, padding, padding - 10);
    }

    if (config.type === "heatmap") {
      const { grid, xLabels, yLabels } = config;
      const max = Math.max(...grid.flat(), 1);
      const cellW = chartW / xLabels.length;
      const cellH = chartH / yLabels.length;
      grid.forEach((rowValues, rowIdx) => {
        rowValues.forEach((value, colIdx) => {
          const intensity = value / max;
          const r = Math.floor(59 + intensity * 120);
          const g = Math.floor(130 + intensity * 80);
          const b = Math.floor(246 - intensity * 120);
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillRect(padding + colIdx * cellW, padding + rowIdx * cellH, cellW, cellH);
        });
      });
      drawLabel(config.label, padding, padding - 10);
    }
  }, [config]);

  return <canvas ref={canvasRef} width={620} height={260} className="chart" />;
};

const PasswordTool = ({ lang, t }) => {
  const [length, setLength] = useState(16);
  const [generated, setGenerated] = useState("");
  const [inputPassword, setInputPassword] = useState("");
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  const { score, label } = useMemo(() => evaluatePassword(inputPassword, lang), [inputPassword, lang]);

  const handleGenerate = () => {
    const value = Number(length);
    if (!Number.isFinite(value)) {
      setMessage(choose(lang, "Ingresa un numero valido.", "Enter a valid number."));
      return;
    }
    if (value < 8) {
      setMessage(choose(lang, "La longitud minima es 8.", "Minimum length is 8."));
      return;
    }
    if (value > 250) {
      setMessage(choose(lang, "La longitud maxima es 250.", "Maximum length is 250."));
      return;
    }
    const pass = generatePassword(value);
    setGenerated(pass);
    setMessage(choose(lang, "Contrasena generada.", "Password generated."));
  };

  const copyGenerated = async () => {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(generated);
      setMessage(choose(lang, "Copiada al portapapeles.", "Copied to clipboard."));
    } catch {
      setMessage(choose(lang, "No se pudo copiar.", "Copy failed."));
    }
  };

  return (
    <section className="tool">
      <header>
        <h2>{choose(lang, "Centro de Contrasenas", "Password Center")}</h2>
        <p>{choose(lang, "Genera una contrasena segura y verifica su fortaleza en el mismo lugar.", "Generate a secure password and check its strength in one place.")}</p>
      </header>
      <div className="grid two">
        <div className="panel">
          <h3>{choose(lang, "Generador seguro", "Secure Generator")}</h3>
          <label className="field">
            {choose(lang, "Longitud", "Length")}
            <input
              type="number"
              min="8"
              max="250"
              value={length}
              onChange={(event) => setLength(event.target.value)}
            />
          </label>
          <div className="actions">
            <button onClick={handleGenerate}>{t("common.generate")}</button>
            <button className="ghost" onClick={copyGenerated} disabled={!generated}>
              {t("common.copy")}
            </button>
          </div>
          <div className="output">
            <label>{choose(lang, "Contrasena generada", "Generated password")}</label>
            <div className="code-block">{generated || choose(lang, "Aun no generada", "Not generated yet")}</div>
          </div>
        </div>
        <div className="panel">
          <h3>{choose(lang, "Verificador", "Checker")}</h3>
          <label className="field">
            {choose(lang, "Contrasena a revisar", "Password to check")}
            <input
              type={show ? "text" : "password"}
              placeholder={choose(lang, "Escribe una contrasena", "Type a password")}
              value={inputPassword}
              onChange={(event) => setInputPassword(event.target.value)}
            />
          </label>
          <label className="toggle">
            <input type="checkbox" checked={show} onChange={(event) => setShow(event.target.checked)} />
            {choose(lang, "Mostrar texto", "Show text")}
          </label>
          <div className="strength">
            <span>{choose(lang, "Score", "Score")}: {score}</span>
            <span style={{ color: strengthColor(score) }}>{label}</span>
          </div>
          <div className="meter">
            <div className="fill" style={{ width: `${Math.min(score * 20, 100)}%`, background: strengthColor(score) }} />
          </div>
          <div className="helper">{choose(lang, "Se valida longitud, mayusculas, minusculas, numeros y simbolos.", "Checks length, uppercase, lowercase, numbers, and symbols.")}</div>
        </div>
      </div>
      {message ? <div className="notice">{message}</div> : null}
    </section>
  );
};

const CalculatorTool = ({ lang }) => {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [degrees, setDegrees] = useState(true);

  const toRadians = (value) => (degrees ? (value * Math.PI) / 180 : value);

  const evaluateExpression = (input) => {
    const cleaned = input
      .replace(/\^/g, "**")
      .replace(/\bpi\b/gi, "Math.PI")
      .replace(/\be\b/g, "Math.E")
      .replace(/\bsin\(/gi, "Math.sin(")
      .replace(/\bcos\(/gi, "Math.cos(")
      .replace(/\btan\(/gi, "Math.tan(")
      .replace(/\blog\(/gi, "Math.log10(")
      .replace(/\bln\(/gi, "Math.log(")
      .replace(/\bsqrt\(/gi, "Math.sqrt(");

    if (!/^[0-9+\-*/().,\sMathPIElognctasqr]*$/.test(cleaned)) {
      throw new Error(choose(lang, "Expresion no valida.", "Invalid expression."));
    }

    const scoped = cleaned
      .replace(/Math\.sin\(/g, "Math.sin(toRadians(")
      .replace(/Math\.cos\(/g, "Math.cos(toRadians(")
      .replace(/Math\.tan\(/g, "Math.tan(toRadians(");

    // eslint-disable-next-line no-new-func
    const fn = new Function("toRadians", `return (${scoped});`);
    const value = fn(toRadians);
    if (!Number.isFinite(value)) {
      throw new Error(choose(lang, "Resultado indefinido.", "Undefined result."));
    }
    return value;
  };

  const handleInput = (value) => {
    setError("");
    if (value === "clear") {
      setExpression("");
      setResult("");
      return;
    }
    if (value === "back") {
      setExpression((prev) => prev.slice(0, -1));
      return;
    }
    if (value === "=") {
      try {
        const computed = evaluateExpression(expression);
        setResult(String(computed));
      } catch (err) {
        setError(err.message || "Error.");
      }
      return;
    }
    setExpression((prev) => `${prev}${value}`);
  };

  const buttons = [
    ["clear", "back", "(", ")", "/"],
    ["sin(", "cos(", "tan(", "log(", "ln("],
    ["7", "8", "9", "*", "sqrt("],
    ["4", "5", "6", "-", "^"],
    ["1", "2", "3", "+", "pi"],
    ["0", ".", "e", "=", ""],
  ];

  return (
    <section className="tool">
      <header>
        <h2>{choose(lang, "Calculadora cientifica", "Scientific calculator")}</h2>
        <p>{choose(lang, "Escribe expresiones completas con funciones, potencias y constantes.", "Type full expressions with functions, powers, and constants.")}</p>
      </header>
      <div className="panel calculator">
        <div className="display">
          <div className="expression">{expression || "0"}</div>
          <div className="result">{result || choose(lang, "Listo", "Ready")}</div>
        </div>
        <div className="calc-toggle">
          <span>{choose(lang, "Modo", "Mode")}:</span>
          <button className={degrees ? "active" : ""} onClick={() => setDegrees(true)}>
            Deg
          </button>
          <button className={!degrees ? "active" : ""} onClick={() => setDegrees(false)}>
            Rad
          </button>
        </div>
        <div className="keypad">
          {buttons.flat().map((value, idx) => {
            if (!value) {
              return <div key={`empty-${idx}`} className="key empty" />;
            }
            const isAction = ["clear", "back", "="].includes(value);
            const label =
              value === "clear" ? "AC" : value === "back" ? "DEL" : value === "sqrt(" ? "sqrt" : value;
            return (
              <button
                key={`${value}-${idx}`}
                className={`key ${isAction ? "action" : ""} ${value === "=" ? "equal" : ""}`}
                onClick={() => handleInput(value)}
              >
                {label}
              </button>
            );
          })}
        </div>
        {error ? <div className="notice bad">{error}</div> : null}
      </div>
    </section>
  );
};

const CSVTool = ({ lang }) => {
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);
  const [original, setOriginal] = useState([]);
  const [summaryRows, setSummaryRows] = useState(5);
  const [filterColumn, setFilterColumn] = useState("");
  const [filterValue, setFilterValue] = useState("");
  const [rangeColumn, setRangeColumn] = useState("");
  const [rangeMin, setRangeMin] = useState("");
  const [rangeMax, setRangeMax] = useState("");
  const [sortColumn, setSortColumn] = useState("");
  const [sortDirection, setSortDirection] = useState("asc");
  const [fillColumn, setFillColumn] = useState("");
  const [fillValue, setFillValue] = useState("");
  const [createColumns, setCreateColumns] = useState("");
  const [createRows, setCreateRows] = useState(5);
  const [chartType, setChartType] = useState("histogram");
  const [chartX, setChartX] = useState("");
  const [chartY, setChartY] = useState("");
  const [message, setMessage] = useState("");

  const numericColumns = useMemo(() => {
    return columns.filter((col) => rows.some((row) => row[col] !== "" && !Number.isNaN(Number(row[col]))));
  }, [columns, rows]);

  const handleFile = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseCSV(text);
    setColumns(parsed.columns);
    setRows(parsed.rows);
    setOriginal(parsed.rows);
    setMessage(choose(lang, "CSV cargado.", "CSV loaded."));
  };

  const handleCreate = () => {
    const cols = createColumns
      .split(",")
      .map((col) => col.trim())
      .filter(Boolean);
    if (!cols.length) {
      setMessage(choose(lang, "Ingresa nombres de columnas.", "Enter column names."));
      return;
    }
    const count = Number(createRows);
    if (!Number.isFinite(count) || count < 1) {
      setMessage(choose(lang, "Numero de filas invalido.", "Invalid row count."));
      return;
    }
    const newRows = Array.from({ length: count }, () =>
      cols.reduce((acc, col) => ({ ...acc, [col]: "" }), {})
    );
    setColumns(cols);
    setRows(newRows);
    setOriginal(newRows);
    setMessage(choose(lang, "CSV creado.", "CSV created."));
  };

  const showReset = () => {
    setRows(original);
    setMessage(choose(lang, "Datos restaurados.", "Data restored."));
  };

  const handleFilter = () => {
    if (!filterColumn) return;
    const next = rows.filter((row) => String(row[filterColumn] ?? "").toLowerCase() === filterValue.toLowerCase());
    setRows(next);
    setMessage(choose(lang, "Filtro aplicado.", "Filter applied."));
  };

  const handleRange = () => {
    if (!rangeColumn) return;
    const min = Number(rangeMin);
    const max = Number(rangeMax);
    const next = rows.filter((row) => {
      const value = Number(row[rangeColumn]);
      if (Number.isNaN(value)) return false;
      if (Number.isFinite(min) && value < min) return false;
      if (Number.isFinite(max) && value > max) return false;
      return true;
    });
    setRows(next);
    setMessage(choose(lang, "Rango aplicado.", "Range applied."));
  };

  const handleSort = () => {
    if (!sortColumn) return;
    const next = [...rows].sort((a, b) => {
      const left = a[sortColumn] ?? "";
      const right = b[sortColumn] ?? "";
      const leftNum = Number(left);
      const rightNum = Number(right);
      if (!Number.isNaN(leftNum) && !Number.isNaN(rightNum)) {
        return sortDirection === "asc" ? leftNum - rightNum : rightNum - leftNum;
      }
      return sortDirection === "asc"
        ? String(left).localeCompare(String(right))
        : String(right).localeCompare(String(left));
    });
    setRows(next);
    setMessage(choose(lang, "Orden aplicado.", "Sort applied."));
  };

  const handleDropNulls = () => {
    const next = rows.filter((row) => columns.every((col) => row[col] !== "" && row[col] !== null && row[col] !== undefined));
    setRows(next);
    setMessage(choose(lang, "Filas sin vacios.", "Empty rows removed."));
  };

  const handleFillNulls = () => {
    if (!fillColumn) return;
    const next = rows.map((row) => ({
      ...row,
      [fillColumn]: row[fillColumn] === "" || row[fillColumn] === null || row[fillColumn] === undefined ? fillValue : row[fillColumn],
    }));
    setRows(next);
    setMessage(choose(lang, "Vacios rellenados.", "Empty values filled."));
  };

  const handleSave = () => {
    if (!columns.length) return;
    const csv = toCSV(columns, rows);
    downloadFile("datos.csv", csv, "text/csv");
  };

  const summary = useMemo(() => {
    const stats = {};
    numericColumns.forEach((col) => {
      const values = rows
        .map((row) => Number(row[col]))
        .filter((value) => !Number.isNaN(value));
      if (!values.length) return;
      const sum = values.reduce((acc, val) => acc + val, 0);
      const min = Math.min(...values);
      const max = Math.max(...values);
      const mean = sum / values.length;
      stats[col] = { min, max, mean };
    });
    return stats;
  }, [numericColumns, rows]);

  const chartConfig = useMemo(() => {
    if (!rows.length || !chartX) {
      return { type: "message", message: choose(lang, "Selecciona columnas para ver graficas.", "Select columns to view charts.") };
    }

    if (chartType === "histogram") {
      const values = rows.map((row) => Number(row[chartX])).filter((value) => !Number.isNaN(value));
      if (!values.length) return { type: "message", message: choose(lang, "Columna no numerica.", "Non-numeric column.") };
      const min = Math.min(...values);
      const max = Math.max(...values);
      const binsCount = 10;
      const step = (max - min) / binsCount || 1;
      const bins = Array.from({ length: binsCount }, (_, idx) => ({
        start: min + idx * step,
        end: min + (idx + 1) * step,
        count: 0,
      }));
      values.forEach((value) => {
        const idx = Math.min(Math.floor((value - min) / step), binsCount - 1);
        bins[idx].count += 1;
      });
      return { type: "histogram", bins, label: `${choose(lang, "Histograma", "Histogram")} ${chartX}` };
    }

    if (chartType === "scatter") {
      if (!chartY) return { type: "message", message: choose(lang, "Selecciona columna Y.", "Select Y column.") };
      const points = rows
        .map((row) => ({ x: Number(row[chartX]), y: Number(row[chartY]) }))
        .filter((pt) => !Number.isNaN(pt.x) && !Number.isNaN(pt.y));
      if (!points.length) return { type: "message", message: choose(lang, "Datos insuficientes.", "Not enough data.") };
      const xVals = points.map((pt) => pt.x);
      const yVals = points.map((pt) => pt.y);
      const minX = Math.min(...xVals);
      const maxX = Math.max(...xVals);
      const minY = Math.min(...yVals);
      const maxY = Math.max(...yVals);
      const norm = points.map((pt) => ({
        x: (pt.x - minX) / (maxX - minX || 1),
        y: (pt.y - minY) / (maxY - minY || 1),
      }));
      return { type: "scatter", points: norm, label: `Scatter ${chartX} vs ${chartY}` };
    }

    if (chartType === "bar") {
      const counts = {};
      rows.forEach((row) => {
        const key = String(row[chartX] ?? "");
        counts[key] = (counts[key] || 0) + 1;
      });
      const series = Object.entries(counts)
        .slice(0, 12)
        .map(([label, value]) => ({ label, value }));
      if (!series.length) return { type: "message", message: choose(lang, "Sin datos.", "No data.") };
      return { type: "bar", series, label: `${choose(lang, "Conteo", "Count")} ${chartX}` };
    }

    if (chartType === "box") {
      const values = rows.map((row) => Number(row[chartX])).filter((value) => !Number.isNaN(value));
      if (!values.length) return { type: "message", message: choose(lang, "Columna no numerica.", "Non-numeric column.") };
      const sorted = [...values].sort((a, b) => a - b);
      const percentile = (p) => {
        const idx = Math.floor((sorted.length - 1) * p);
        return sorted[idx];
      };
      return {
        type: "box",
        min: sorted[0],
        q1: percentile(0.25),
        median: percentile(0.5),
        q3: percentile(0.75),
        max: sorted[sorted.length - 1],
        label: `Boxplot ${chartX}`,
      };
    }

    if (chartType === "heatmap") {
      if (!chartY) return { type: "message", message: choose(lang, "Selecciona columna Y.", "Select Y column.") };
      const xCategories = Array.from(new Set(rows.map((row) => String(row[chartX] ?? "")))).slice(0, 8);
      const yValues = rows.map((row) => Number(row[chartY])).filter((value) => !Number.isNaN(value));
      if (!yValues.length) return { type: "message", message: choose(lang, "Datos insuficientes.", "Not enough data.") };
      const min = Math.min(...yValues);
      const max = Math.max(...yValues);
      const bins = 5;
      const step = (max - min) / bins || 1;
      const yLabels = Array.from({ length: bins }, (_, idx) => `${(min + idx * step).toFixed(1)}+`);
      const grid = Array.from({ length: bins }, () => Array(xCategories.length).fill(0));
      rows.forEach((row) => {
        const xIdx = xCategories.indexOf(String(row[chartX] ?? ""));
        const yVal = Number(row[chartY]);
        if (xIdx === -1 || Number.isNaN(yVal)) return;
        const yIdx = Math.min(Math.floor((yVal - min) / step), bins - 1);
        grid[yIdx][xIdx] += 1;
      });
      return { type: "heatmap", grid, xLabels: xCategories, yLabels, label: `Heatmap ${chartX} vs ${chartY}` };
    }

    return { type: "message", message: choose(lang, "Tipo no soportado.", "Unsupported type.") };
  }, [rows, chartType, chartX, chartY]);

  return (
    <section className="tool">
      <header>
        <h2>CSV Studio</h2>
        <p>{choose(lang, "Carga, analiza, filtra y guarda CSVs sin salir del navegador.", "Load, analyze, filter, and save CSVs in the browser.")}</p>
      </header>
      <div className="grid two">
        <div className="panel">
          <h3>{choose(lang, "Cargar o crear", "Load or create")}</h3>
          <label className="field file">
            {choose(lang, "Cargar CSV", "Load CSV")}
            <input type="file" accept=".csv" onChange={handleFile} />
          </label>
          <label className="field">
            {choose(lang, "Columnas (separadas por coma)", "Columns (comma-separated)")}
            <input value={createColumns} onChange={(event) => setCreateColumns(event.target.value)} />
          </label>
          <label className="field">
            {choose(lang, "Numero de filas", "Row count")}
            <input type="number" min="1" value={createRows} onChange={(event) => setCreateRows(event.target.value)} />
          </label>
          <div className="actions">
            <button onClick={handleCreate}>{choose(lang, "Crear CSV", "Create CSV")}</button>
            <button className="ghost" onClick={handleSave} disabled={!columns.length}>
              {choose(lang, "Guardar CSV", "Save CSV")}
            </button>
          </div>
        </div>
        <div className="panel">
          <h3>{choose(lang, "Resumen rapido", "Quick summary")}</h3>
          <div className="summary">
            <div>
              <span>{choose(lang, "Columnas", "Columns")}</span>
              <strong>{columns.length}</strong>
            </div>
            <div>
              <span>{choose(lang, "Filas", "Rows")}</span>
              <strong>{rows.length}</strong>
            </div>
          </div>
          <div className="stats">
            {Object.keys(summary).length === 0 ? (
              <div className="muted">{choose(lang, "Sin columnas numericas.", "No numeric columns.")}</div>
            ) : (
              Object.entries(summary).map(([col, stats]) => (
                <div key={col}>
                  <strong>{col}</strong>
                  <div>{choose(lang, "Min", "Min")}: {stats.min.toFixed(2)}</div>
                  <div>{choose(lang, "Max", "Max")}: {stats.max.toFixed(2)}</div>
                  <div>{choose(lang, "Prom", "Avg")}: {stats.mean.toFixed(2)}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      <div className="panel">
        <h3>{choose(lang, "Transformaciones", "Transformations")}</h3>
        <div className="grid three">
          <label className="field">
            {choose(lang, "Filtrar columna", "Filter column")}
            <select value={filterColumn} onChange={(event) => setFilterColumn(event.target.value)}>
              <option value="">{choose(lang, "Selecciona", "Select")}</option>
              {columns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {choose(lang, "Valor exacto", "Exact value")}
            <input value={filterValue} onChange={(event) => setFilterValue(event.target.value)} />
          </label>
          <button onClick={handleFilter}>{choose(lang, "Aplicar filtro", "Apply filter")}</button>
        </div>
        <div className="grid three">
          <label className="field">
            {choose(lang, "Rango columna", "Range column")}
            <select value={rangeColumn} onChange={(event) => setRangeColumn(event.target.value)}>
              <option value="">{choose(lang, "Selecciona", "Select")}</option>
              {numericColumns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {choose(lang, "Min", "Min")}
            <input value={rangeMin} onChange={(event) => setRangeMin(event.target.value)} />
          </label>
          <label className="field">
            {choose(lang, "Max", "Max")}
            <input value={rangeMax} onChange={(event) => setRangeMax(event.target.value)} />
          </label>
          <button onClick={handleRange}>{choose(lang, "Aplicar rango", "Apply range")}</button>
        </div>
        <div className="grid three">
          <label className="field">
            {choose(lang, "Ordenar por", "Sort by")}
            <select value={sortColumn} onChange={(event) => setSortColumn(event.target.value)}>
              <option value="">{choose(lang, "Selecciona", "Select")}</option>
              {columns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {choose(lang, "Direccion", "Direction")}
            <select value={sortDirection} onChange={(event) => setSortDirection(event.target.value)}>
              <option value="asc">{choose(lang, "Asc", "Asc")}</option>
              <option value="desc">{choose(lang, "Desc", "Desc")}</option>
            </select>
          </label>
          <button onClick={handleSort}>{choose(lang, "Ordenar", "Sort")}</button>
        </div>
        <div className="grid three">
          <label className="field">
            {choose(lang, "Rellenar vacios columna", "Fill empty column")}
            <select value={fillColumn} onChange={(event) => setFillColumn(event.target.value)}>
              <option value="">{choose(lang, "Selecciona", "Select")}</option>
              {columns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {choose(lang, "Valor", "Value")}
            <input value={fillValue} onChange={(event) => setFillValue(event.target.value)} />
          </label>
          <button onClick={handleFillNulls}>{choose(lang, "Rellenar", "Fill")}</button>
        </div>
        <div className="actions">
          <button className="ghost" onClick={handleDropNulls}>
            {choose(lang, "Eliminar filas vacias", "Remove empty rows")}
          </button>
          <button className="ghost" onClick={showReset}>
            {choose(lang, "Restablecer datos", "Reset data")}
          </button>
        </div>
      </div>
      <div className="panel">
        <h3>{choose(lang, "Vista previa", "Preview")}</h3>
        <label className="field">
          {choose(lang, "Filas a mostrar", "Rows to show")}
          <input
            type="number"
            min="1"
            value={summaryRows}
            onChange={(event) => setSummaryRows(event.target.value)}
          />
        </label>
        <div className="table">
          <table>
            <thead>
              <tr>
                {columns.map((col) => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, Number(summaryRows) || 5).map((row, idx) => (
                <tr key={idx}>
                  {columns.map((col) => (
                    <td key={col}>{row[col]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="panel">
        <h3>{choose(lang, "Visualizacion", "Visualization")}</h3>
        <div className="grid three">
          <label className="field">
            {choose(lang, "Tipo", "Type")}
            <select value={chartType} onChange={(event) => setChartType(event.target.value)}>
              <option value="histogram">{choose(lang, "Histograma", "Histogram")}</option>
              <option value="scatter">Scatter</option>
              <option value="bar">{choose(lang, "Barra", "Bar")}</option>
              <option value="box">{choose(lang, "Boxplot", "Boxplot")}</option>
              <option value="heatmap">Heatmap</option>
            </select>
          </label>
          <label className="field">
            {choose(lang, "Columna X", "Column X")}
            <select value={chartX} onChange={(event) => setChartX(event.target.value)}>
              <option value="">{choose(lang, "Selecciona", "Select")}</option>
              {columns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {choose(lang, "Columna Y", "Column Y")}
            <select value={chartY} onChange={(event) => setChartY(event.target.value)}>
              <option value="">{choose(lang, "Opcional", "Optional")}</option>
              {columns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </label>
        </div>
        <CanvasChart config={chartConfig} />
      </div>
      {message ? <div className="notice">{message}</div> : null}
    </section>
  );
};

const INVENTORY_KEY = "inventory_items_v1";
const LOG_KEY = "inventory_logs_v1";

const InventoryTool = ({ lang, t }) => {
  const [items, setItems] = useState([]);
  const [logs, setLogs] = useState([]);
  const [codeMode, setCodeMode] = useState("manual");
  const [form, setForm] = useState({ code: "", name: "", quantity: "", price: "" });
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const chartRef = useRef(null);

  useEffect(() => {
    const storedItems = JSON.parse(localStorage.getItem(INVENTORY_KEY) || "[]");
    const storedLogs = JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
    setItems(storedItems);
    setLogs(storedLogs);
  }, []);

  useEffect(() => {
    localStorage.setItem(INVENTORY_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(LOG_KEY, JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    const canvas = chartRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, width, height);
    if (!items.length) {
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText(choose(lang, "Sin datos para graficar.", "No data to chart."), 16, 32);
      return;
    }
    const padding = 40;
    const chartW = width - padding * 2;
    const chartH = height - padding * 2;
    const maxQty = Math.max(...items.map((item) => item.quantity), 1);
    const barWidth = chartW / items.length;
    items.forEach((item, idx) => {
      const h = (item.quantity / maxQty) * chartH;
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(padding + idx * barWidth + 6, height - padding - h, barWidth - 10, h);
    });
    ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();
  }, [items]);

  const logAction = (action, product) => {
    const next = [
      ...logs,
      {
        timestamp: new Date().toISOString().slice(0, 19).replace("T", " "),
        action,
        product,
      },
    ];
    setLogs(next);
  };

  const generateCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let value = "";
    for (let i = 0; i < 6; i += 1) {
      value += chars[secureRandom(chars.length)];
    }
    return value;
  };

  const updateForm = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const clearForm = () => {
    setForm({ code: "", name: "", quantity: "", price: "" });
  };

  const addProduct = () => {
    const quantity = Number(form.quantity);
    const price = Number(form.price);
    if (!form.name || Number.isNaN(quantity) || Number.isNaN(price)) {
      setMessage(choose(lang, "Completa nombre, cantidad y precio.", "Fill name, quantity, and price."));
      return;
    }
    const code = codeMode === "random" ? generateCode() : form.code.trim();
    if (!code) {
      setMessage(choose(lang, "Ingresa codigo manual.", "Enter manual code."));
      return;
    }
    const existing = items.find((item) => item.code === code || item.name.toLowerCase() === form.name.toLowerCase());
    if (existing) {
      const updated = items.map((item) =>
        item.code === existing.code
          ? { ...item, quantity: item.quantity + quantity, price }
          : item
      );
      setItems(updated);
      logAction("updated", { ...existing, quantity: existing.quantity + quantity, price });
      setMessage(choose(lang, "Producto actualizado.", "Product updated."));
      clearForm();
      return;
    }
    const newItem = { code, name: form.name.trim(), quantity, price };
    setItems([...items, newItem]);
    logAction("added", newItem);
    setMessage(choose(lang, "Producto agregado.", "Product added."));
    clearForm();
  };

  const deleteProduct = () => {
    const name = form.name.trim().toLowerCase();
    if (!name) {
      setMessage(choose(lang, "Ingresa el nombre a borrar.", "Enter the name to delete."));
      return;
    }
    const removed = items.filter((item) => item.name.toLowerCase() === name);
    const next = items.filter((item) => item.name.toLowerCase() !== name);
    removed.forEach((item) => logAction("deleted", item));
    setItems(next);
    setMessage(removed.length ? choose(lang, "Producto borrado.", "Product deleted.") : choose(lang, "No se encontro producto.", "Product not found."));
  };

  const subtractQuantity = () => {
    const quantity = Number(form.quantity);
    if (Number.isNaN(quantity)) {
      setMessage(choose(lang, "Cantidad invalida.", "Invalid quantity."));
      return;
    }
    const next = items.map((item) => {
      if (form.code && item.code === form.code) {
        const updated = { ...item, quantity: Math.max(0, item.quantity - quantity) };
        logAction("subtracted", updated);
        return updated;
      }
      if (!form.code && form.name && item.name.toLowerCase() === form.name.toLowerCase()) {
        const updated = { ...item, quantity: Math.max(0, item.quantity - quantity) };
        logAction("subtracted", updated);
        return updated;
      }
      return item;
    });
    setItems(next);
    setMessage(choose(lang, "Cantidad actualizada.", "Quantity updated."));
  };

  const increaseQuantity = () => {
    const quantity = Number(form.quantity);
    if (Number.isNaN(quantity)) {
      setMessage(choose(lang, "Cantidad invalida.", "Invalid quantity."));
      return;
    }
    const next = items.map((item) => {
      if (item.name.toLowerCase() === form.name.toLowerCase()) {
        const updated = { ...item, quantity: item.quantity + quantity };
        logAction("increased", updated);
        return updated;
      }
      return item;
    });
    setItems(next);
    setMessage(choose(lang, "Cantidad aumentada.", "Quantity increased."));
  };

  const sortedItems = useMemo(() => {
    const filtered = items.filter((item) =>
      `${item.name} ${item.code}`.toLowerCase().includes(search.toLowerCase())
    );
    return filtered.sort((a, b) => a.name.localeCompare(b.name));
  }, [items, search]);

  const exportCSV = () => {
    if (!items.length) return;
    const cols = ["code", "name", "quantity", "price"];
    const csv = toCSV(cols, items);
    downloadFile("inventario.csv", csv, "text/csv");
  };

  const onRowClick = (item) => {
    setForm({
      code: item.code,
      name: item.name,
      quantity: String(item.quantity),
      price: String(item.price),
    });
  };

  return (
    <section className="tool">
      <header>
        <h2>{choose(lang, "Inventario Offline", "Offline Inventory")}</h2>
        <p>{choose(lang, "Gestiona productos con almacenamiento local y exporta a CSV.", "Manage products with local storage and CSV export.")}</p>
      </header>
      <div className="grid two">
        <div className="panel">
          <h3>{choose(lang, "Formulario", "Form")}</h3>
          <div className="grid two">
            <label className="field">
              {choose(lang, "Codigo", "Code")}
              <input value={form.code} onChange={(event) => updateForm("code", event.target.value)} />
            </label>
            <label className="field">
              {choose(lang, "Nombre", "Name")}
              <input value={form.name} onChange={(event) => updateForm("name", event.target.value)} />
            </label>
            <label className="field">
              {choose(lang, "Cantidad", "Quantity")}
              <input value={form.quantity} onChange={(event) => updateForm("quantity", event.target.value)} />
            </label>
            <label className="field">
              {choose(lang, "Precio", "Price")}
              <input value={form.price} onChange={(event) => updateForm("price", event.target.value)} />
            </label>
          </div>
          <div className="toggle-row">
            <span>{choose(lang, "Codigo", "Code")}</span>
            <label className="toggle">
              <input
                type="radio"
                name="codeMode"
                value="manual"
                checked={codeMode === "manual"}
                onChange={() => setCodeMode("manual")}
              />
              {choose(lang, "Manual", "Manual")}
            </label>
            <label className="toggle">
              <input
                type="radio"
                name="codeMode"
                value="random"
                checked={codeMode === "random"}
                onChange={() => setCodeMode("random")}
              />
              {choose(lang, "Aleatorio", "Random")}
            </label>
          </div>
          <div className="actions wrap">
            <button onClick={addProduct}>{choose(lang, "Agregar", "Add")}</button>
            <button className="ghost" onClick={deleteProduct}>
              {t("common.delete")}
            </button>
            <button className="ghost" onClick={subtractQuantity}>
              {choose(lang, "Restar", "Subtract")}
            </button>
            <button className="ghost" onClick={increaseQuantity}>
              {choose(lang, "Aumentar", "Increase")}
            </button>
            <button className="ghost" onClick={exportCSV}>
              {t("common.exportCsv")}
            </button>
          </div>
          {message ? <div className="notice">{message}</div> : null}
        </div>
        <div className="panel">
          <h3>{choose(lang, "Estadisticas", "Statistics")}</h3>
          <canvas ref={chartRef} width={620} height={220} className="chart" />
          <div className="summary">
            <div>
              <span>{choose(lang, "Productos", "Products")}</span>
              <strong>{items.length}</strong>
            </div>
            <div>
              <span>{choose(lang, "Movimientos", "Movements")}</span>
              <strong>{logs.length}</strong>
            </div>
          </div>
        </div>
      </div>
      <div className="panel">
        <h3>{choose(lang, "Listado", "List")}</h3>
        <label className="field">
          {t("common.search")}
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={choose(lang, "Nombre o codigo", "Name or code")}
          />
        </label>
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>{choose(lang, "Codigo", "Code")}</th>
                <th>{choose(lang, "Nombre", "Name")}</th>
                <th>{choose(lang, "Cantidad", "Quantity")}</th>
                <th>{choose(lang, "Precio", "Price")}</th>
              </tr>
            </thead>
            <tbody>
              {sortedItems.map((item) => (
                <tr key={item.code} onClick={() => onRowClick(item)}>
                  <td>{item.code}</td>
                  <td>{item.name}</td>
                  <td className={item.quantity <= 5 ? "low" : ""}>{item.quantity}</td>
                  <td>{item.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

const ConverterTool = ({ lang }) => {
  const [category, setCategory] = useState("length");
  const [fromUnit, setFromUnit] = useState("m");
  const [toUnit, setToUnit] = useState("km");
  const [amount, setAmount] = useState("1");

  useEffect(() => {
    const unitKeys = Object.keys(UNITS[category].units);
    setFromUnit(unitKeys[0]);
    setToUnit(unitKeys[1] || unitKeys[0]);
  }, [category]);

  const result = useMemo(() => {
    const value = Number(amount);
    if (!Number.isFinite(value)) return "";
    const converted = convertUnit(category, value, fromUnit, toUnit);
    return `${converted.toFixed(4)} ${toUnit}`;
  }, [amount, category, fromUnit, toUnit]);

  return (
    <section className="tool">
      <header>
        <h2>{choose(lang, "Convertidor", "Unit converter")}</h2>
        <p>{choose(lang, "Convierte unidades basicas sin salir de la app.", "Convert basic units without leaving the app.")}</p>
      </header>
      <div className="panel">
        <div className="grid three">
          <label className="field">
            {choose(lang, "Categoria", "Category")}
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {Object.entries(UNITS).map(([key, data]) => (
                <option key={key} value={key}>
                  {lang === "es" ? data.label : data.labelEn}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {choose(lang, "Valor", "Value")}
            <input value={amount} onChange={(event) => setAmount(event.target.value)} />
          </label>
          <label className="field">
            {choose(lang, "Resultado", "Result")}
            <div className="code-block">{result || choose(lang, "Ingresa un numero", "Enter a number")}</div>
          </label>
        </div>
        <div className="grid two">
          <label className="field">
            {choose(lang, "Desde", "From")}
            <select value={fromUnit} onChange={(event) => setFromUnit(event.target.value)}>
              {Object.keys(UNITS[category].units).map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {choose(lang, "Hacia", "To")}
            <select value={toUnit} onChange={(event) => setToUnit(event.target.value)}>
              {Object.keys(UNITS[category].units).map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </section>
  );
};

const CurrencyTool = ({ lang }) => {
  const [amount, setAmount] = useState("1");
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("EUR");
  const [currencies, setCurrencies] = useState({});
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch("https://api.frankfurter.app/currencies");
        const data = await response.json();
        setCurrencies(data);
      } catch {
        setError(choose(lang, "No se pudo cargar la lista de monedas.", "Failed to load currency list."));
      }
    };
    load();
  }, []);

  useEffect(() => {
    const codes = Object.keys(currencies);
    if (!codes.length) return;
    if (!codes.includes(from)) setFrom(codes[0]);
    if (!codes.includes(to)) setTo(codes[1] || codes[0]);
  }, [currencies, from, to]);

  const convert = async () => {
    const value = Number(amount);
    if (!Number.isFinite(value)) {
      setError(choose(lang, "Ingresa un numero valido.", "Enter a valid number."));
      return;
    }
    setLoading(true);
    setError("");
    try {
      const url = `https://api.frankfurter.app/latest?amount=${value}&from=${from}&to=${to}`;
      const response = await fetch(url);
      const data = await response.json();
      const out = data.rates?.[to];
      if (!Number.isFinite(out)) {
        throw new Error("No response.");
      }
      setResult(`${out.toFixed(4)} ${to}`);
    } catch {
      setError(choose(lang, "Error al consultar la API.", "API request failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="tool">
      <header>
        <h2>{choose(lang, "Conversor de monedas", "Currency converter")}</h2>
        <p>{choose(lang, "Usa la API gratuita de Frankfurter para tasas en tiempo real.", "Uses the free Frankfurter API for live rates.")}</p>
      </header>
      <div className="panel">
        <div className="grid three">
          <label className="field">
            {choose(lang, "Monto", "Amount")}
            <input value={amount} onChange={(event) => setAmount(event.target.value)} />
          </label>
          <label className="field">
            {choose(lang, "Desde", "From")}
            <select value={from} onChange={(event) => setFrom(event.target.value)}>
              {Object.keys(currencies).map((code) => (
                <option key={code} value={code}>
                  {code} - {currencies[code]}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {choose(lang, "Hacia", "To")}
            <select value={to} onChange={(event) => setTo(event.target.value)}>
              {Object.keys(currencies).map((code) => (
                <option key={code} value={code}>
                  {code} - {currencies[code]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="actions">
          <button onClick={convert} disabled={loading || !Object.keys(currencies).length}>
            {loading ? choose(lang, "Convirtiendo...", "Converting...") : choose(lang, "Convertir", "Convert")}
          </button>
        </div>
        <div className="output">
          <label>{choose(lang, "Resultado", "Result")}</label>
          <div className="code-block">{result || choose(lang, "Listo para convertir", "Ready to convert")}</div>
        </div>
        {error ? <div className="notice bad">{error}</div> : null}
      </div>
    </section>
  );
};

const PomodoroTool = ({ lang }) => {
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [mode, setMode] = useState("focus");
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) {
      const minutes = mode === "focus" ? Number(focusMinutes) : Number(breakMinutes);
      setTimeLeft((Number.isFinite(minutes) ? minutes : 0) * 60);
    }
  }, [focusMinutes, breakMinutes, mode, running]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          const nextMode = mode === "focus" ? "break" : "focus";
          setMode(nextMode);
          return (nextMode === "focus" ? focusMinutes : breakMinutes) * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, mode, focusMinutes, breakMinutes]);

  return (
    <section className="tool">
      <header>
        <h2>Pomodoro</h2>
        <p>{choose(lang, "Sesiones enfocadas con descansos cortos.", "Focused sessions with short breaks.")}</p>
      </header>
      <div className="panel pomodoro">
        <div className="timer">
          <span className="mode">{mode === "focus" ? choose(lang, "Enfoque", "Focus") : choose(lang, "Descanso", "Break")}</span>
          <span className="time">{formatTime(timeLeft)}</span>
        </div>
        <div className="grid two">
          <label className="field">
            {choose(lang, "Minutos enfoque", "Focus minutes")}
            <input value={focusMinutes} onChange={(event) => setFocusMinutes(Number(event.target.value))} />
          </label>
          <label className="field">
            {choose(lang, "Minutos descanso", "Break minutes")}
            <input value={breakMinutes} onChange={(event) => setBreakMinutes(Number(event.target.value))} />
          </label>
        </div>
        <div className="actions">
          <button onClick={() => setRunning((prev) => !prev)}>
            {running ? choose(lang, "Pausar", "Pause") : choose(lang, "Iniciar", "Start")}
          </button>
          <button className="ghost" onClick={() => setRunning(false)}>
            {choose(lang, "Reiniciar", "Reset")}
          </button>
        </div>
      </div>
    </section>
  );
};

const QRTool = ({ lang }) => {
  const [text, setText] = useState("");
  const [size, setSize] = useState(200);
  const [scanResult, setScanResult] = useState("");
  const [scanError, setScanError] = useState("");
  const [scanPreview, setScanPreview] = useState("");
  const canvasRef = useRef(null);

  const qrUrl = useMemo(() => {
    if (!text) return "";
    return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}`;
  }, [text, size]);

  const handleScan = async (file) => {
    if (!file) return;
    if (!("BarcodeDetector" in window)) {
      setScanError(choose(lang, "El navegador no soporta lector QR.", "Browser does not support QR reader."));
      return;
    }
    setScanError("");
    setScanResult("");
    const url = URL.createObjectURL(file);
    setScanPreview(url);
    const img = new Image();
    img.onload = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      try {
        const detector = new BarcodeDetector({ formats: ["qr_code"] });
        const codes = await detector.detect(canvas);
        if (codes.length) {
          setScanResult(codes[0].rawValue);
        } else {
          setScanError(choose(lang, "No se detecto un QR.", "No QR detected."));
        }
      } catch {
        setScanError(choose(lang, "No se pudo leer la imagen.", "Could not read image."));
      }
    };
    img.src = url;
  };

  return (
    <section className="tool">
      <header>
        <h2>QR Studio</h2>
        <p>{choose(lang, "Genera codigos y lee QR desde una imagen.", "Generate codes and read QR from an image.")}</p>
      </header>
      <div className="grid two">
        <div className="panel">
          <h3>{choose(lang, "Generador", "Generator")}</h3>
          <label className="field">
            {choose(lang, "Texto o URL", "Text or URL")}
            <input value={text} onChange={(event) => setText(event.target.value)} />
          </label>
          <label className="field">
            {choose(lang, "Tamano", "Size")}
            <input value={size} onChange={(event) => setSize(event.target.value)} />
          </label>
          {qrUrl ? (
            <img className="qr-preview" src={qrUrl} alt="QR generado" />
          ) : (
            <div className="muted">{choose(lang, "Sin QR", "No QR")}</div>
          )}
        </div>
        <div className="panel">
          <h3>{choose(lang, "Lector", "Reader")}</h3>
          <label className="field file">
            {choose(lang, "Subir imagen", "Upload image")}
            <input type="file" accept="image/*" onChange={(event) => handleScan(event.target.files[0])} />
          </label>
          {scanPreview ? <img className="qr-preview" src={scanPreview} alt="Preview" /> : null}
          {scanResult ? <div className="code-block">{scanResult}</div> : null}
          {scanError ? <div className="notice bad">{scanError}</div> : null}
          <canvas ref={canvasRef} className="hidden-canvas" />
        </div>
      </div>
    </section>
  );
};

const ImageTool = ({ lang }) => {
  const [file, setFile] = useState(null);
  const [maxWidth, setMaxWidth] = useState(1200);
  const [quality, setQuality] = useState(0.8);
  const [originalUrl, setOriginalUrl] = useState("");
  const [outputUrl, setOutputUrl] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setOriginalUrl(url);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width);
      const width = Math.round(img.width * scale);
      const height = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          const outUrl = URL.createObjectURL(blob);
          setOutputUrl(outUrl);
          setInfo(`${width}x${height} - ${(blob.size / 1024).toFixed(1)} KB`);
        },
        "image/jpeg",
        Number(quality)
      );
    };
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file, maxWidth, quality]);

  useEffect(() => {
    return () => {
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, [outputUrl]);

  return (
    <section className="tool">
      <header>
        <h2>{choose(lang, "Imagen Lab", "Image Lab")}</h2>
        <p>{choose(lang, "Comprime y redimensiona imagenes directamente en el navegador.", "Compress and resize images in the browser.")}</p>
      </header>
      <div className="panel">
        <label className="field file">
          {choose(lang, "Subir imagen", "Upload image")}
          <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files[0])} />
        </label>
        <div className="grid two">
          <label className="field">
            {choose(lang, "Max ancho", "Max width")}
            <input value={maxWidth} onChange={(event) => setMaxWidth(event.target.value)} />
          </label>
          <label className="field">
            {choose(lang, "Calidad JPEG (0-1)", "JPEG quality (0-1)")}
            <input value={quality} onChange={(event) => setQuality(event.target.value)} />
          </label>
        </div>
        <div className="grid two">
          <div>
            <div className="muted">{choose(lang, "Original", "Original")}</div>
            {originalUrl ? <img className="image-preview" src={originalUrl} alt="Original" /> : null}
          </div>
          <div>
            <div className="muted">{choose(lang, "Comprimida", "Compressed")}</div>
            {outputUrl ? <img className="image-preview" src={outputUrl} alt="Comprimida" /> : null}
          </div>
        </div>
        <div className="output">
          <label>{choose(lang, "Detalle", "Details")}</label>
          <div className="code-block">
            {info || choose(lang, "Carga una imagen para ver resultados.", "Upload an image to see results.")}
          </div>
        </div>
        {outputUrl ? (
          <div className="actions">
            <a className="button-link" href={outputUrl} download="imagen-comprimida.jpg">
              {choose(lang, "Descargar", "Download")}
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
};

const NOTES_KEY = "multitool_notes_v1";

const NotesTool = ({ lang }) => {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem(NOTES_KEY) || "[]");
    setNotes(stored);
  }, []);

  useEffect(() => {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  }, [notes]);

  const addNote = () => {
    if (!title && !body) return;
    const note = {
      id: Date.now(),
      title: title || choose(lang, "Sin titulo", "Untitled"),
      body,
      timestamp: new Date().toLocaleString(),
    };
    setNotes([note, ...notes]);
    setTitle("");
    setBody("");
  };

  const deleteNote = (id) => {
    setNotes(notes.filter((note) => note.id !== id));
  };

  return (
    <section className="tool">
      <header>
        <h2>{choose(lang, "Notas", "Notes")}</h2>
        <p>{choose(lang, "Guarda ideas rapidas en localStorage.", "Save quick ideas to localStorage.")}</p>
      </header>
      <div className="panel">
        <div className="grid two">
          <label className="field">
            {choose(lang, "Titulo", "Title")}
            <input value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <label className="field">
            {choose(lang, "Contenido", "Content")}
            <textarea value={body} onChange={(event) => setBody(event.target.value)} rows="3" />
          </label>
        </div>
        <div className="actions">
          <button onClick={addNote}>{choose(lang, "Guardar nota", "Save note")}</button>
        </div>
        <div className="notes-grid">
          {notes.length === 0 ? (
            <div className="muted">{choose(lang, "Sin notas guardadas.", "No saved notes.")}</div>
          ) : (
            notes.map((note) => (
              <div key={note.id} className="note-card">
                <strong>{note.title}</strong>
                <p>{note.body}</p>
                <span>{note.timestamp}</span>
                <button className="ghost" onClick={() => deleteNote(note.id)}>
                  {choose(lang, "Borrar", "Delete")}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

const HashTool = ({ lang }) => {
  const [input, setInput] = useState("");
  const [md5Hash, setMd5Hash] = useState("");
  const [shaHash, setShaHash] = useState("");
  const [fileHash, setFileHash] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!input) {
      setMd5Hash("");
      setShaHash("");
      return;
    }
    setMd5Hash(md5(input));
    const run = async () => {
      try {
        const enc = new TextEncoder().encode(input);
        const digest = await crypto.subtle.digest("SHA-256", enc);
        const hex = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
        setShaHash(hex);
      } catch {
        setError(choose(lang, "No se pudo generar SHA-256.", "Could not generate SHA-256."));
      }
    };
    run();
  }, [input]);

  const handleFile = async (file) => {
    if (!file) return;
    setError("");
    try {
      const buffer = await file.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", buffer);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      setFileHash(hex);
    } catch {
      setError(choose(lang, "No se pudo generar hash del archivo.", "Could not hash file."));
    }
  };

  return (
    <section className="tool">
      <header>
        <h2>Hash Lab</h2>
        <p>{choose(lang, "Genera hashes de texto o archivos.", "Generate hashes for text or files.")}</p>
      </header>
      <div className="panel">
        <label className="field">
          {choose(lang, "Texto", "Text")}
          <textarea value={input} onChange={(event) => setInput(event.target.value)} rows="3" />
        </label>
        <div className="grid two">
          <div className="output">
            <label>MD5</label>
            <div className="code-block">{md5Hash || "..."}</div>
          </div>
          <div className="output">
            <label>SHA-256</label>
            <div className="code-block">{shaHash || "..."}</div>
          </div>
        </div>
        <label className="field file">
          {choose(lang, "Hash de archivo", "File hash")}
          <input type="file" onChange={(event) => handleFile(event.target.files[0])} />
        </label>
        {fileHash ? <div className="code-block">{fileHash}</div> : null}
        {error ? <div className="notice bad">{error}</div> : null}
      </div>
    </section>
  );
};

const ValidatorTool = ({ lang }) => {
  const [jsonInput, setJsonInput] = useState("");
  const [jsonOutput, setJsonOutput] = useState("");
  const [jsonError, setJsonError] = useState("");
  const [csvInput, setCsvInput] = useState("");
  const [csvResult, setCsvResult] = useState("");

  const validateJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonOutput(JSON.stringify(parsed, null, 2));
      setJsonError("");
    } catch (err) {
      setJsonError(err.message || choose(lang, "JSON invalido.", "Invalid JSON."));
    }
  };

  const validateCsv = () => {
    const parsed = parseCSV(csvInput);
    if (!parsed.columns.length) {
      setCsvResult(choose(lang, "CSV vacio o invalido.", "Empty or invalid CSV."));
      return;
    }
    setCsvResult(
      choose(lang, "Columnas", "Columns") +
        `: ${parsed.columns.length} | ` +
        choose(lang, "Filas", "Rows") +
        `: ${parsed.rows.length}`
    );
  };

  return (
    <section className="tool">
      <header>
        <h2>{choose(lang, "Validador JSON/CSV", "JSON/CSV Validator")}</h2>
        <p>{choose(lang, "Revisa formato y visualiza datos rapidamente.", "Check format and preview data quickly.")}</p>
      </header>
      <div className="grid two">
        <div className="panel">
          <h3>JSON</h3>
          <label className="field">
            {choose(lang, "Entrada", "Input")}
            <textarea value={jsonInput} onChange={(event) => setJsonInput(event.target.value)} rows="6" />
          </label>
          <div className="actions">
            <button onClick={validateJson}>{choose(lang, "Validar", "Validate")}</button>
          </div>
          {jsonError ? <div className="notice bad">{jsonError}</div> : null}
          {jsonOutput ? <pre className="code-block">{jsonOutput}</pre> : null}
        </div>
        <div className="panel">
          <h3>CSV</h3>
          <label className="field">
            {choose(lang, "Entrada", "Input")}
            <textarea value={csvInput} onChange={(event) => setCsvInput(event.target.value)} rows="6" />
          </label>
          <div className="actions">
            <button onClick={validateCsv}>{choose(lang, "Validar", "Validate")}</button>
          </div>
          {csvResult ? <div className="code-block">{csvResult}</div> : null}
        </div>
      </div>
    </section>
  );
};

const CounterTool = ({ lang }) => {
  const [text, setText] = useState("");

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const lines = text ? text.split(/\n/).length : 0;
    const minutes = words ? Math.ceil(words / 200) : 0;
    return { words, chars, lines, minutes };
  }, [text]);

  return (
    <section className="tool">
      <header>
        <h2>{choose(lang, "Conteo de texto", "Text counter")}</h2>
        <p>{choose(lang, "Analiza longitud, palabras y tiempo de lectura.", "Analyze length, words, and reading time.")}</p>
      </header>
      <div className="panel">
        <label className="field">
          {choose(lang, "Texto", "Text")}
          <textarea value={text} onChange={(event) => setText(event.target.value)} rows="6" />
        </label>
        <div className="summary">
          <div>
            <span>{choose(lang, "Palabras", "Words")}</span>
            <strong>{stats.words}</strong>
          </div>
          <div>
            <span>{choose(lang, "Caracteres", "Characters")}</span>
            <strong>{stats.chars}</strong>
          </div>
          <div>
            <span>{choose(lang, "Lineas", "Lines")}</span>
            <strong>{stats.lines}</strong>
          </div>
          <div>
            <span>{choose(lang, "Min lectura", "Reading min")}</span>
            <strong>{stats.minutes}</strong>
          </div>
        </div>
      </div>
    </section>
  );
};

const KANBAN_KEY = "multitool_kanban_v1";

const KanbanTool = ({ lang }) => {
  const [columns, setColumns] = useState({
    todo: [],
    doing: [],
    done: [],
  });
  const [title, setTitle] = useState("");

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem(KANBAN_KEY) || "null");
    if (stored) setColumns(stored);
  }, []);

  useEffect(() => {
    localStorage.setItem(KANBAN_KEY, JSON.stringify(columns));
  }, [columns]);

  const addTask = () => {
    if (!title.trim()) return;
    const task = { id: Date.now(), title: title.trim() };
    setColumns((prev) => ({ ...prev, todo: [task, ...prev.todo] }));
    setTitle("");
  };

  const moveTask = (from, to, id) => {
    setColumns((prev) => {
      const task = prev[from].find((item) => item.id === id);
      if (!task) return prev;
      return {
        ...prev,
        [from]: prev[from].filter((item) => item.id !== id),
        [to]: [task, ...prev[to]],
      };
    });
  };

  const removeTask = (column, id) => {
    setColumns((prev) => ({
      ...prev,
      [column]: prev[column].filter((item) => item.id !== id),
    }));
  };

  return (
    <section className="tool">
      <header>
        <h2>Kanban</h2>
        <p>{choose(lang, "Organiza tareas rapidas con columnas clasicas.", "Organize tasks with classic columns.")}</p>
      </header>
      <div className="panel">
        <div className="actions">
          <input
            className="input-inline"
            placeholder={choose(lang, "Nueva tarea", "New task")}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <button onClick={addTask}>{choose(lang, "Agregar", "Add")}</button>
        </div>
        <div className="kanban">
          {[
            { id: "todo", label: choose(lang, "Por hacer", "To do") },
            { id: "doing", label: choose(lang, "En proceso", "Doing") },
            { id: "done", label: choose(lang, "Hecho", "Done") },
          ].map((column) => (
            <div key={column.id} className="kanban-column">
              <h3>{column.label}</h3>
              {columns[column.id].map((task) => (
                <div key={task.id} className="kanban-card">
                  <span>{task.title}</span>
                  <div className="kanban-actions">
                    {column.id === "doing" ? (
                      <button onClick={() => moveTask("doing", "todo", task.id)}>◀</button>
                    ) : null}
                    {column.id === "done" ? (
                      <button onClick={() => moveTask("done", "doing", task.id)}>◀</button>
                    ) : null}
                    {column.id === "todo" ? (
                      <button onClick={() => moveTask("todo", "doing", task.id)}>▶</button>
                    ) : null}
                    {column.id === "doing" ? (
                      <button onClick={() => moveTask("doing", "done", task.id)}>▶</button>
                    ) : null}
                    <button className="ghost" onClick={() => removeTask(column.id, task.id)}>
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const RegexTool = ({ lang }) => {
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("");
  const [matches, setMatches] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!pattern) {
      setMatches([]);
      setError("");
      return;
    }
    try {
      const safeFlags = flags.includes("g") ? flags : `${flags}g`;
      const regex = new RegExp(pattern, safeFlags);
      const result = [];
      let match;
      let idx = 0;
      while ((match = regex.exec(text)) !== null) {
        result.push({ id: idx, value: match[0], index: match.index });
        idx += 1;
        if (match.index === regex.lastIndex) regex.lastIndex += 1;
      }
      setMatches(result);
      setError("");
    } catch (err) {
      setError(err.message || "Regex invalida.");
      setMatches([]);
    }
  }, [pattern, flags, text]);

  return (
    <section className="tool">
      <header>
        <h2>Regex Lab</h2>
        <p>{choose(lang, "Prueba expresiones regulares en tiempo real.", "Test regular expressions in real time.")}</p>
      </header>
      <div className="panel">
        <div className="grid two">
          <label className="field">
            {choose(lang, "Patron", "Pattern")}
            <input value={pattern} onChange={(event) => setPattern(event.target.value)} placeholder="\\d+" />
          </label>
          <label className="field">
            Flags
            <input value={flags} onChange={(event) => setFlags(event.target.value)} placeholder="gim" />
          </label>
        </div>
        <label className="field">
          {choose(lang, "Texto", "Text")}
          <textarea value={text} onChange={(event) => setText(event.target.value)} rows="4" />
        </label>
        {error ? <div className="notice bad">{error}</div> : null}
        <div className="notes-grid">
          {matches.length === 0 ? (
            <div className="muted">{choose(lang, "Sin coincidencias.", "No matches.")}</div>
          ) : (
            matches.map((match) => (
              <div key={match.id} className="note-card">
                <strong>{match.value}</strong>
                <span>{choose(lang, "Indice", "Index")}: {match.index}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

const PaletteTool = ({ lang }) => {
  const [palette, setPalette] = useState(() => randomPalette());

  const handleGenerate = () => {
    setPalette(randomPalette());
  };

  const cssVars = palette
    .map((color, idx) => `--color-${idx + 1}: ${color};`)
    .join("\n");

  return (
    <section className="tool">
      <header>
        <h2>{choose(lang, "Paletas", "Palettes")}</h2>
        <p>{choose(lang, "Genera paletas rapidas y exporta variables CSS.", "Generate palettes and export CSS variables.")}</p>
      </header>
      <div className="panel">
        <div className="palette">
          {palette.map((color) => (
            <div key={color} className="swatch" style={{ background: color }}>
              <span>{color}</span>
            </div>
          ))}
        </div>
        <div className="actions">
          <button onClick={handleGenerate}>{choose(lang, "Nueva paleta", "New palette")}</button>
        </div>
        <pre className="code-block">{cssVars}</pre>
      </div>
    </section>
  );
};

const FormatTool = ({ lang }) => {
  const [jsonInput, setJsonInput] = useState("");
  const [csvInput, setCsvInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const toCsv = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      if (!Array.isArray(parsed)) {
        throw new Error(choose(lang, "El JSON debe ser un array de objetos.", "JSON must be an array of objects."));
      }
      const columns = Array.from(
        parsed.reduce((acc, row) => {
          Object.keys(row).forEach((key) => acc.add(key));
          return acc;
        }, new Set())
      );
      const csv = toCSV(columns, parsed);
      setOutput(csv);
      setError("");
    } catch (err) {
      setError(err.message || choose(lang, "JSON invalido.", "Invalid JSON."));
    }
  };

  const toJson = () => {
    const parsed = parseCSV(csvInput);
    if (!parsed.columns.length) {
      setError(choose(lang, "CSV invalido.", "Invalid CSV."));
      return;
    }
    setOutput(JSON.stringify(parsed.rows, null, 2));
    setError("");
  };

  return (
    <section className="tool">
      <header>
        <h2>{choose(lang, "Convertidor JSON/CSV", "JSON/CSV Converter")}</h2>
        <p>{choose(lang, "Convierte datos entre formatos sin dependencias externas.", "Convert data between formats without external deps.")}</p>
      </header>
      <div className="grid two">
        <div className="panel">
          <h3>{choose(lang, "JSON a CSV", "JSON to CSV")}</h3>
          <label className="field">
            JSON
            <textarea value={jsonInput} onChange={(event) => setJsonInput(event.target.value)} rows="6" />
          </label>
          <button onClick={toCsv}>{choose(lang, "Convertir", "Convert")}</button>
        </div>
        <div className="panel">
          <h3>{choose(lang, "CSV a JSON", "CSV to JSON")}</h3>
          <label className="field">
            CSV
            <textarea value={csvInput} onChange={(event) => setCsvInput(event.target.value)} rows="6" />
          </label>
          <button onClick={toJson}>{choose(lang, "Convertir", "Convert")}</button>
        </div>
      </div>
      {error ? <div className="notice bad">{error}</div> : null}
      {output ? <pre className="code-block">{output}</pre> : null}
    </section>
  );
};

const BeautifierTool = ({ lang }) => {
  const [mode, setMode] = useState("json");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const beautify = () => {
    try {
      if (mode === "json") {
        const parsed = JSON.parse(input);
        setOutput(JSON.stringify(parsed, null, 2));
      } else if (mode === "html") {
        setOutput(beautifyHtml(input));
      } else {
        setOutput(beautifyCss(input));
      }
      setError("");
    } catch (err) {
      setError(err.message || choose(lang, "No se pudo formatear.", "Could not format."));
    }
  };

  const minify = () => {
    try {
      if (mode === "json") {
        const parsed = JSON.parse(input);
        setOutput(JSON.stringify(parsed));
      } else if (mode === "html") {
        setOutput(minifyHtml(input));
      } else {
        setOutput(minifyCss(input));
      }
      setError("");
    } catch (err) {
      setError(err.message || choose(lang, "No se pudo minificar.", "Could not minify."));
    }
  };

  return (
    <section className="tool">
      <header>
        <h2>Beautifier</h2>
        <p>{choose(lang, "Formatea o minifica JSON, HTML y CSS.", "Format or minify JSON, HTML, and CSS.")}</p>
      </header>
      <div className="panel">
        <label className="field">
          {choose(lang, "Tipo", "Type")}
          <select value={mode} onChange={(event) => setMode(event.target.value)}>
            <option value="json">JSON</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
          </select>
        </label>
        <label className="field">
          {choose(lang, "Entrada", "Input")}
          <textarea value={input} onChange={(event) => setInput(event.target.value)} rows="6" />
        </label>
        <div className="actions">
          <button onClick={beautify}>{choose(lang, "Formatear", "Beautify")}</button>
          <button className="ghost" onClick={minify}>
            {choose(lang, "Minificar", "Minify")}
          </button>
        </div>
        {error ? <div className="notice bad">{error}</div> : null}
        {output ? <pre className="code-block">{output}</pre> : null}
      </div>
    </section>
  );
};

const ContrastTool = ({ lang }) => {
  const [foreground, setForeground] = useState("#ffffff");
  const [background, setBackground] = useState("#0f172a");
  const ratio = contrastRatio(foreground, background);
  const score = ratio ? (ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : choose(lang, "Bajo", "Low")) : "N/A";

  return (
    <section className="tool">
      <header>
        <h2>{choose(lang, "Contraste", "Contrast")}</h2>
        <p>{choose(lang, "Comprueba el ratio de contraste entre colores.", "Check contrast ratio between colors.")}</p>
      </header>
      <div className="panel">
        <div className="grid two">
          <label className="field">
            {choose(lang, "Texto", "Text")}
            <input value={foreground} onChange={(event) => setForeground(event.target.value)} />
          </label>
          <label className="field">
            {choose(lang, "Fondo", "Background")}
            <input value={background} onChange={(event) => setBackground(event.target.value)} />
          </label>
        </div>
        <div className="contrast-preview" style={{ color: foreground, background }}>
          {choose(lang, "Vista previa de contraste", "Contrast preview")}
        </div>
        <div className="summary">
          <div>
            <span>Ratio</span>
            <strong>{ratio ? ratio.toFixed(2) : "N/A"}</strong>
          </div>
          <div>
            <span>WCAG</span>
            <strong>{score}</strong>
          </div>
        </div>
      </div>
    </section>
  );
};

const MarkdownTool = ({ lang }) => {
  const [text, setText] = useState(
    choose(lang, "# Hola\nEscribe *markdown* basico aqui.", "# Hello\nWrite *markdown* here.")
  );
  const preview = useMemo(() => markdownToHtml(text), [text]);

  return (
    <section className="tool">
      <header>
        <h2>Markdown</h2>
        <p>{choose(lang, "Editor con previsualizacion rapida.", "Editor with quick preview.")}</p>
      </header>
      <div className="grid two">
        <div className="panel">
          <label className="field">
            {choose(lang, "Texto", "Text")}
            <textarea value={text} onChange={(event) => setText(event.target.value)} rows="10" />
          </label>
        </div>
        <div className="panel">
          <h3>{choose(lang, "Vista previa", "Preview")}</h3>
          <div className="markdown" dangerouslySetInnerHTML={{ __html: preview }} />
        </div>
      </div>
    </section>
  );
};

const IdLabTool = ({ lang }) => {
  const [uuid, setUuid] = useState(uuidv4());
  const [shortId, setShortId] = useState(Math.random().toString(36).slice(2, 10));
  const [timestamp, setTimestamp] = useState(Date.now());

  const refresh = () => {
    setUuid(uuidv4());
    setShortId(Math.random().toString(36).slice(2, 10));
    setTimestamp(Date.now());
  };

  return (
    <section className="tool">
      <header>
        <h2>{choose(lang, "IDs & Tiempo", "IDs & Time")}</h2>
        <p>{choose(lang, "Genera UUIDs, IDs cortos y timestamps.", "Generate UUIDs, short IDs, and timestamps.")}</p>
      </header>
      <div className="panel">
        <div className="actions">
          <button onClick={refresh}>{choose(lang, "Generar", "Generate")}</button>
        </div>
        <div className="grid three">
          <div className="output">
            <label>UUID</label>
            <div className="code-block">{uuid}</div>
          </div>
          <div className="output">
            <label>{choose(lang, "ID corto", "Short ID")}</label>
            <div className="code-block">{shortId}</div>
          </div>
          <div className="output">
            <label>Timestamp</label>
            <div className="code-block">
              {timestamp} | {new Date(timestamp).toISOString()}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const StopwatchTool = ({ lang }) => {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState([]);

  useEffect(() => {
    if (!running) return;
    const start = Date.now() - elapsed;
    const timer = setInterval(() => {
      setElapsed(Date.now() - start);
    }, 100);
    return () => clearInterval(timer);
  }, [running, elapsed]);

  const reset = () => {
    setElapsed(0);
    setLaps([]);
    setRunning(false);
  };

  const addLap = () => {
    setLaps((prev) => [elapsed, ...prev]);
  };

  const seconds = Math.floor(elapsed / 1000);
  const millis = Math.floor((elapsed % 1000) / 100);

  return (
    <section className="tool">
      <header>
        <h2>{choose(lang, "Cronometro", "Stopwatch")}</h2>
        <p>{choose(lang, "Mide tiempos con vueltas.", "Measure time with laps.")}</p>
      </header>
      <div className="panel">
        <div className="timer">
          <span className="time">
            {formatTime(seconds)}.{millis}
          </span>
        </div>
        <div className="actions">
          <button onClick={() => setRunning((prev) => !prev)}>
            {running ? choose(lang, "Pausar", "Pause") : choose(lang, "Iniciar", "Start")}
          </button>
          <button className="ghost" onClick={addLap} disabled={!running}>
            Lap
          </button>
          <button className="ghost" onClick={reset}>
            {choose(lang, "Reset", "Reset")}
          </button>
        </div>
        {laps.length ? (
          <div className="notes-grid">
            {laps.map((lap, idx) => (
              <div key={`${lap}-${idx}`} className="note-card">
                <strong>Lap {laps.length - idx}</strong>
                <span>{formatTime(Math.floor(lap / 1000))}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
};

const SNIPPETS_KEY = "multitool_snippets_v1";

const SnippetsTool = ({ lang }) => {
  const [snippets, setSnippets] = useState([]);
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("");
  const [code, setCode] = useState("");

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem(SNIPPETS_KEY) || "[]");
    setSnippets(stored);
  }, []);

  useEffect(() => {
    localStorage.setItem(SNIPPETS_KEY, JSON.stringify(snippets));
  }, [snippets]);

  const addSnippet = () => {
    if (!title || !code) return;
    const snippet = {
      id: Date.now(),
      title,
      tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      code,
    };
    setSnippets([snippet, ...snippets]);
    setTitle("");
    setTags("");
    setCode("");
  };

  const removeSnippet = (id) => {
    setSnippets(snippets.filter((snippet) => snippet.id !== id));
  };

  return (
    <section className="tool">
      <header>
        <h2>Snippets</h2>
        <p>{choose(lang, "Guarda fragmentos de codigo o texto con etiquetas.", "Save code/text snippets with tags.")}</p>
      </header>
      <div className="panel">
        <div className="grid two">
          <label className="field">
            {choose(lang, "Titulo", "Title")}
            <input value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <label className="field">
            {choose(lang, "Tags (coma)", "Tags (comma)")}
            <input value={tags} onChange={(event) => setTags(event.target.value)} />
          </label>
        </div>
        <label className="field">
          Snippet
          <textarea value={code} onChange={(event) => setCode(event.target.value)} rows="5" />
        </label>
        <div className="actions">
          <button onClick={addSnippet}>{choose(lang, "Guardar", "Save")}</button>
        </div>
        <div className="notes-grid">
          {snippets.length === 0 ? (
            <div className="muted">{choose(lang, "Sin snippets guardados.", "No snippets saved.")}</div>
          ) : (
            snippets.map((snippet) => (
              <div key={snippet.id} className="note-card">
                <strong>{snippet.title}</strong>
                <span>{snippet.tags.join(" • ")}</span>
                <pre className="code-block">{snippet.code}</pre>
                <button className="ghost" onClick={() => removeSnippet(snippet.id)}>
                  {choose(lang, "Borrar", "Delete")}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

const App = () => {
  const [activeTool, setActiveTool] = useState("password");
  const [lang, setLang] = useState("es");

  useEffect(() => {
    const stored = localStorage.getItem(LANGUAGE_KEY);
    if (stored) setLang(stored);
  }, []);

  useEffect(() => {
    localStorage.setItem(LANGUAGE_KEY, lang);
  }, [lang]);

  const t = (key) => getTranslation(lang, key);

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">{t("app.eyebrow")}</p>
          <h1>{t("app.title")}</h1>
          <p className="subtitle">{t("app.subtitle")}</p>
        </div>
        <div className="tool-list">
          {TOOL_LIST.map((tool) => (
            <button
              key={tool.id}
              className={activeTool === tool.id ? "active" : ""}
              onClick={() => setActiveTool(tool.id)}
            >
              {t(tool.labelKey)}
            </button>
          ))}
        </div>
        <div className="lang-toggle">
          <span>{t("app.language")}</span>
          <button className={lang === "es" ? "active" : ""} onClick={() => setLang("es")}>
            {t("app.langEs")}
          </button>
          <button className={lang === "en" ? "active" : ""} onClick={() => setLang("en")}>
            {t("app.langEn")}
          </button>
        </div>
      </header>

      <main>
        {activeTool === "password" && <PasswordTool lang={lang} t={t} />}
        {activeTool === "calculator" && <CalculatorTool lang={lang} />}
        {activeTool === "csv" && <CSVTool lang={lang} />}
        {activeTool === "inventory" && <InventoryTool lang={lang} t={t} />}
        {activeTool === "converter" && <ConverterTool lang={lang} />}
        {activeTool === "currency" && <CurrencyTool lang={lang} />}
        {activeTool === "pomodoro" && <PomodoroTool lang={lang} />}
        {activeTool === "qr" && <QRTool lang={lang} />}
        {activeTool === "image" && <ImageTool lang={lang} />}
        {activeTool === "notes" && <NotesTool lang={lang} />}
        {activeTool === "hash" && <HashTool lang={lang} />}
        {activeTool === "validator" && <ValidatorTool lang={lang} />}
        {activeTool === "counter" && <CounterTool lang={lang} />}
        {activeTool === "kanban" && <KanbanTool lang={lang} />}
        {activeTool === "regex" && <RegexTool lang={lang} />}
        {activeTool === "palette" && <PaletteTool lang={lang} />}
        {activeTool === "format" && <FormatTool lang={lang} />}
        {activeTool === "beautify" && <BeautifierTool lang={lang} />}
        {activeTool === "contrast" && <ContrastTool lang={lang} />}
        {activeTool === "markdown" && <MarkdownTool lang={lang} />}
        {activeTool === "idlab" && <IdLabTool lang={lang} />}
        {activeTool === "stopwatch" && <StopwatchTool lang={lang} />}
        {activeTool === "snippets" && <SnippetsTool lang={lang} />}
      </main>
    </div>
  );
};

export default App;
