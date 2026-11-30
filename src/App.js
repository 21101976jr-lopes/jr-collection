import { useState, useRef, useCallback, useMemo, useEffect } from "react";

const _PREFIX = process.env.REACT_APP_USER_NAME
  ? process.env.REACT_APP_USER_NAME.toLowerCase().replace(/[^a-z0-9]/g,"")
  : "jr";
const STORAGE_KEY = `${_PREFIX}-collection-records`;
const CATS_KEY = `${_PREFIX}-collection-categories`;

// ── Flat outline icon set (inherits color via currentColor) ────────────────
const Icon = {
  Search: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
  ),
  Camera: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
  ),
  Grid: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
  ),
  List: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
  ),
  Plus: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
  ),
  Mic: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
  ),
  Music: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
  ),
  Pin: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
  ),
  Vinyl: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="1" fill={color||"currentColor"}/></svg>
  ),
  Calendar: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
  ),
  Tag: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41 11 4H4v7l9.59 9.59a2 2 0 0 0 2.82 0l4.18-4.18a2 2 0 0 0 0-2.82z"/><line x1="7.5" y1="7.5" x2="7.5" y2="7.5" strokeWidth="3"/></svg>
  ),
  Person: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="7" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg>
  ),
  People: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="7" r="3.5"/><path d="M3.5 20v-1.5A5.5 5.5 0 0 1 9 13a5.5 5.5 0 0 1 5.5 5.5V20"/><circle cx="17" cy="8" r="3"/><path d="M14.5 13.2A4.5 4.5 0 0 1 20.5 17v3"/></svg>
  ),
  Book: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 4.5A2.5 2.5 0 0 1 4.5 2H11v18H4.5A2.5 2.5 0 0 1 2 17.5z"/><path d="M22 4.5A2.5 2.5 0 0 0 19.5 2H13v18h6.5a2.5 2.5 0 0 0 2.5-2.5z"/></svg>
  ),
  Tv: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M8 2l4 4 4-4"/><line x1="8" y1="16" x2="8" y2="16.01"/></svg>
  ),
  Image: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
  ),
  Save: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
  ),
  Folder: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
  ),
  Share: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/></svg>
  ),
  Edit: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z"/></svg>
  ),
  Trash: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
  ),
  Play: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color||"currentColor"} stroke="none"><polygon points="6 4 20 12 6 20"/></svg>
  ),
  Pause: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color||"currentColor"} stroke="none"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
  ),
  Close: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2.4" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
  ),
  Sort: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="6" y1="20" x2="6" y2="4"/><polyline points="3 7 6 4 9 7"/><line x1="18" y1="4" x2="18" y2="20"/><polyline points="15 17 18 20 21 17"/></svg>
  ),
  Brain: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="6" width="12" height="12" rx="2.5"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/></svg>
  ),
  Check: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
  ),
  Sparkle: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/></svg>
  ),
  Clock: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
  ),
  Warning: ({ size=16, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||"currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
  ),
};

const textColorFor = (hex) => {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  const luminance = (0.299*r + 0.587*g + 0.114*b) / 255;
  return luminance > 0.55 ? "#111111" : "#ffffff";
};

const loadCategories = () => {
  try {
    const s = localStorage.getItem(CATS_KEY);
    return s ? JSON.parse(s) : [
      { id: "banda",    name: "Banda / Artista", color: "#c0392b" },
      { id: "novela",   name: "Novela",           color: "#9b59b6" },
      { id: "coletanea",name: "Coletânea",         color: "#27ae60" },
      { id: "outros",   name: "Outros",            color: "#e67e22" },
    ];
  } catch { return []; }
};

const saveCategories = (cats) => {
  try { localStorage.setItem(CATS_KEY, JSON.stringify(cats)); } catch {}
};

const DB_NAME = `${_PREFIX}CollectionDB`;
const DB_VERSION = 1;

let _db = null;
const openDB = () => new Promise((resolve, reject) => {
  if (_db) { resolve(_db); return; }
  const req = indexedDB.open(DB_NAME, DB_VERSION);
  req.onupgradeneeded = e => {
    const db = e.target.result;
    if (!db.objectStoreNames.contains("covers")) db.createObjectStore("covers");
  };
  req.onsuccess = e => { _db = e.target.result; resolve(_db); };
  req.onerror = () => reject(req.error);
});

const dbSetCover = async (id, dataUrl) => {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction("covers", "readwrite");
      if (dataUrl) tx.objectStore("covers").put(dataUrl, String(id));
      else tx.objectStore("covers").delete(String(id));
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch { return false; }
};

const dbGetAllCovers = async () => {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction("covers", "readonly");
      const store = tx.objectStore("covers");
      const result = {};
      const keysReq = store.getAllKeys();
      const valsReq = store.getAll();
      let keys, vals;
      keysReq.onsuccess = () => {
        keys = keysReq.result;
        if (vals !== undefined) {
          keys.forEach((k, i) => { result[String(k)] = vals[i]; });
          resolve(result);
        }
      };
      valsReq.onsuccess = () => {
        vals = valsReq.result;
        if (keys !== undefined) {
          keys.forEach((k, i) => { result[String(k)] = vals[i]; });
          resolve(result);
        }
      };
      tx.onerror = () => resolve({});
    });
  } catch { return {}; }
};

const loadRecords = () => {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    return s ? JSON.parse(s) : null;
  } catch { return null; }
};

const saveRecords = (records) => {
  try {
    const slim = records.map(({ coverPhoto, ...rest }) => rest);
    const serialized = JSON.stringify(slim);
    localStorage.setItem(STORAGE_KEY, serialized);
    return localStorage.getItem(STORAGE_KEY) === serialized;
  } catch(e) {
    console.error("Save error:", e);
    return false;
  }
};

const saveSingleCover = async (id, dataUrl) => {
  await dbSetCover(id, dataUrl);
};

const compressImage = (dataUrl, maxWidth = 500) => new Promise(resolve => {
  if (!dataUrl) { resolve(null); return; }
  if (dataUrl.startsWith("http")) { resolve(dataUrl); return; }
  if (!dataUrl.startsWith("data:image")) { resolve(dataUrl); return; }
  try {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height, 1));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        let result = canvas.toDataURL("image/jpeg", 0.7);
        if (result.length > 150000) result = canvas.toDataURL("image/jpeg", 0.5);
        if (result.length > 150000) result = canvas.toDataURL("image/jpeg", 0.35);
        resolve(result && result.length > 100 ? result : dataUrl);
      } catch { resolve(dataUrl); }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  } catch { resolve(dataUrl); }
});

const fetchAndCompressUrl = (url) => new Promise(resolve => {
  if (!url || !url.startsWith("http")) { resolve(url); return; }
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    try {
      const canvas = document.createElement("canvas");
      const maxW = 500;
      const scale = Math.min(1, maxW / Math.max(img.width, img.height, 1));
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      let result = canvas.toDataURL("image/jpeg", 0.7);
      if (result.length > 150000) result = canvas.toDataURL("image/jpeg", 0.5);
      resolve(result && result.length > 100 ? result : url);
    } catch { resolve(url); }
  };
  img.onerror = () => resolve(url);
  img.src = url;
});

const exportCatalog = (records) => {
  const data = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), records }, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `jr-collection-backup-${new Date().toISOString().split("T")[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

const importCatalog = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      const records = data.records || data;
      if (Array.isArray(records)) resolve(records);
      else reject(new Error("Formato inválido"));
    } catch { reject(new Error("Arquivo inválido")); }
  };
  reader.onerror = () => reject(new Error("Erro ao ler arquivo"));
  reader.readAsText(file);
});

const useDeezerPreview = () => {
  const [playing, setPlaying] = useState(null);
  const [loading, setLoading] = useState(null);
  const audioRef = useRef(null);

  const searchAndPlay = async (trackName, record, trackPosition) => {
    if (playing === trackName) {
      if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
      setPlaying(null);
      return;
    }
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    setPlaying(null);
    setLoading(trackName);

    try {
      const songTitle = trackName.includes(" - ")
        ? trackName.split(" - ").slice(1).join(" - ")
        : trackName;
      const searchArtist = trackName.includes(" - ")
        ? trackName.split(" - ")[0]
        : (record?.artist || "");

      const params = new URLSearchParams({
        track: songTitle,
        artist: searchArtist,
        album: record?.album || "",
      });
      if (record?.year) params.set("year", record.year);
      if (trackPosition) params.set("position", trackPosition);
      const res = await fetch(`/api/deezer?${params}`);
      if (!res.ok) throw new Error(`Preview search returned ${res.status}`);
      const data = await res.json();
      const preview = data.results?.[0]?.preview;

      if (!preview) {
        setLoading(null);
        alert("Prévia não disponível");
        return;
      }

      const audio = new Audio(preview);
      audioRef.current = audio;
      audio.volume = 0.85;
      audio.onended = () => { setPlaying(null); audioRef.current = null; };
      audio.onerror = () => { setPlaying(null); setLoading(null); audioRef.current = null; };
      await audio.play();
      setPlaying(trackName);
    } catch(e) {
      alert("Prévia não disponível");
    }
    setLoading(null);
  };

  const stop = () => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    setPlaying(null);
  };

  return { playing, loading, searchAndPlay, stop };
};

const normalizeArtistSearch = (value) => typeof value === "string"
  ? value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim().toLowerCase()
  : "";

const findTrackInterpreterMatch = (track, searchTerm, recordArtist, knownArtists) => {
  if (typeof track !== "string" || typeof searchTerm !== "string") return null;
  const term = normalizeArtistSearch(searchTerm);
  if (!term) return null;

  const scoreSide = (value, allowPartial) => {
    const normalized = normalizeArtistSearch(value);
    const wordMatch = normalized.split(/\s+/).some(word => word.startsWith(term));
    if (!normalized || !(allowPartial ? normalized.includes(term) : wordMatch)) return 0;
    if (normalized === term) return 3000;
    if (normalized.startsWith(term)) return 2000 + term.length / normalized.length;
    return 1000 + term.length / normalized.length;
  };

  const candidates = [];
  for (const match of track.matchAll(/[-–—]/g)) {
    const separatorIndex = match.index;
    const left = track.slice(0, separatorIndex).replace(/\s+/g, " ").trim();
    const right = track.slice(separatorIndex + match[0].length).replace(/\s+/g, " ").trim();
    if (!left || !right) continue;
    candidates.push([left, right]);
  }

  const normalizedRecordArtist = normalizeArtistSearch(recordArtist);
  const recognizedArtists = candidates.flat().filter(side => {
    const normalized = normalizeArtistSearch(side);
    return normalized === normalizedRecordArtist || knownArtists?.has(normalized);
  });
  const likelyArtists = candidates.flatMap(([left, right]) => {
    const artistWord = /\b(band|banda|orchestra|orquestra|group|grupo|gang|trio|quartet|quarteto|singers)\b/i;
    const leftHasArtistWord = artistWord.test(left);
    const rightHasArtistWord = artistWord.test(right);
    if (leftHasArtistWord !== rightHasArtistWord) return [leftHasArtistWord ? left : right];
    const leftWords = left.split(/\s+/).length;
    const rightWords = right.split(/\s+/).length;
    if (leftWords !== rightWords) return [leftWords < rightWords ? left : right];
    return [left, right];
  });
  const sidesToCheck = recognizedArtists.length > 0 ? recognizedArtists : [...new Set(likelyArtists)];
  const allowPartial = recognizedArtists.length > 0;

  let bestMatch = null;
  for (const side of sidesToCheck) {
    const score = scoreSide(side, allowPartial);
    if (score && (!bestMatch || score > bestMatch.score)) {
      bestMatch = { interpreter: side, score };
    }
  }
  return bestMatch;
};

const DEMO_DATA = [
  { id: 1, tipo: "banda", artist: "Pink Floyd", album: "The Wall - Disco 1", year: 1979, genre: "Rock Progressivo", label: "Harvest", washed: true, washedDate: "2024-10-15", scratches: false, coverPhoto: null, coverEmoji: "🎸", tracks: ["In the Flesh?","The Thin Ice","Another Brick in the Wall Pt.1","The Happiest Days","Another Brick in the Wall Pt.2","Mother","Goodbye Blue Sky","Empty Spaces","Young Lust","One of My Turns"] },
  { id: 2, tipo: "banda", artist: "Pink Floyd", album: "The Wall - Disco 2", year: 1979, genre: "Rock Progressivo", label: "Harvest", washed: false, washedDate: "2023-03-01", scratches: false, coverPhoto: null, coverEmoji: "🎸", tracks: ["Don't Leave Me Now","Another Brick in the Wall Pt.3","Goodbye Cruel World","Hey You","Is There Anybody Out There?","Nobody Home","Vera","Bring the Boys Back Home","Comfortably Numb","The Show Must Go On","In the Flesh","Run Like Hell","Waiting for the Worms","Stop","The Trial","Outside the Wall"] },
  { id: 3, tipo: "banda", artist: "Pink Floyd", album: "Dark Side of the Moon", year: 1973, genre: "Rock Progressivo", label: "Harvest", washed: false, washedDate: "2022-01-01", scratches: false, coverPhoto: null, coverEmoji: "🌑", tracks: ["Speak to Me","Breathe","On the Run","Time","The Great Gig in the Sky","Money","Us and Them","Brain Damage","Eclipse"] },
  { id: 4, tipo: "coletanea", artist: "Vários Artistas", album: "Rock in Rio Vol. 1", year: 1985, genre: "Coletânea", label: "CBS", washed: true, washedDate: "2025-01-20", scratches: true, coverPhoto: null, coverEmoji: "🎪", tracks: ["Queen - Bohemian Rhapsody","AC/DC - Back in Black","Rod Stewart - Do Ya Think I'm Sexy","Ozzy Osbourne - Crazy Train","Iron Maiden - The Trooper"] },
];

const monthsAgo = (d) => (new Date() - new Date(d)) / (1000 * 60 * 60 * 24 * 30);

const washInfo = (washed, washedDate) => {
  if (!washed) return { color: "#e74c3c", glow: "#e74c3c33", label: "Não lavado", key: "red" };
  const m = monthsAgo(washedDate);
  if (m > 12) return { color: "#f39c12", glow: "#f39c1233", label: "Lavado há mais de 1 ano", key: "yellow" };
  return              { color: "#2ecc71", glow: "#2ecc7133", label: "Lavado recentemente", key: "green" };
};

const WashBadge = ({ washed, washedDate }) => {
  const { color, glow, label } = washInfo(washed, washedDate);
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, background: glow, border: `1px solid ${color}44`, borderRadius: 20, padding: "4px 12px 4px 8px" }}>
      <span style={{ width: 12, height: 12, borderRadius: "50%", background: color, boxShadow: `0 0 6px ${color}`, flexShrink: 0, display: "inline-block" }} />
      <span style={{ fontSize: 13, color: "#f0ece4", fontFamily: "monospace" }}>{label}</span>
    </span>
  );
};

const WashDot = ({ washed, washedDate }) => {
  const { color, glow } = washInfo(washed, washedDate);
  return <span style={{ width: 12, height: 12, borderRadius: "50%", background: color, boxShadow: `0 0 0 3px ${glow}`, flexShrink: 0, display: "inline-block" }} />;
};

const VinylSVG = ({ size = 36, spin = false }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={spin ? { animation: "spin 2.5s linear infinite" } : {}}>
    <circle cx="50" cy="50" r="48" fill="#111" stroke="#2a2a2a" strokeWidth="2" />
    {[40, 32, 24, 16].map(r => <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="#1e1e1e" strokeWidth="1.5" />)}
    <circle cx="50" cy="50" r="10" fill="#c0392b" />
    <circle cx="50" cy="50" r="4" fill="#0a0a0a" />
  </svg>
);

const PhotoPicker = ({ value, onChange }) => {
  const fileRef = useRef(null);
  const camRef = useRef(null);
  return (
    <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
      {value
        ? <img src={value} alt="capa" style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 12, border: "2px solid #c0392b" }} />
        : <div style={{ width: 100, height: 100, background: "#111", borderRadius: 12, border: "2px dashed #2a2a2a", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon.Vinyl size={36} color="#444" /></div>
      }
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <button type="button" style={{...pBtn, display:"flex", alignItems:"center", gap:7, justifyContent:"center"}} onClick={() => camRef.current.click()}><Icon.Camera size={16} /> Câmera</button>
        <button type="button" style={{...pBtn, display:"flex", alignItems:"center", gap:7, justifyContent:"center"}} onClick={() => fileRef.current.click()}><Icon.Image size={16} /> Galeria</button>
        {value && <button type="button" style={{ ...pBtn, color: "#e74c3c", borderColor: "#e74c3c44", display:"flex", alignItems:"center", gap:7, justifyContent:"center" }} onClick={() => onChange(null)}><Icon.Close size={15} /> Remover</button>}
      </div>
      <input ref={camRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = ev => onChange(ev.target.result); r.readAsDataURL(f); }} />
      <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = ev => onChange(ev.target.result); r.readAsDataURL(f); }} />
    </div>
  );
};
const pBtn = { background: "transparent", border: "1px solid #f0c03077", color: "#f0c030", borderRadius: 9, padding: "8px 16px", cursor: "pointer", fontSize: 14, fontFamily: "monospace" };

function ScanOverlay({ onClose, onDetected }) {
  const videoRef = useRef(null), canvasRef = useRef(null), streamRef = useRef(null), fileRef = useRef(null);
  const [phase, setPhase] = useState("camera");
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [errMsg, setErrMsg] = useState("");
  const [camErr, setCamErr] = useState(false);
  const [manualQuery, setManualQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [altResults, setAltResults] = useState([]);
  const [useGemini, setUseGemini] = useState(false);

  const startCam = useCallback(async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = s;
      if (videoRef.current) { videoRef.current.srcObject = s; videoRef.current.play(); }
    } catch { setCamErr(true); }
  }, []);
  const stopCam = useCallback(() => streamRef.current?.getTracks().forEach(t => t.stop()), []);
  useEffect(() => { startCam(); return stopCam; }, [startCam, stopCam]);

  const snap = () => {
    const v = videoRef.current, c = canvasRef.current;
    if (!v || !c) return;
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d").drawImage(v, 0, 0);
    stopCam(); setPreview(c.toDataURL("image/jpeg", 0.85)); setPhase("preview");
  };
  const handleFile = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const r = new FileReader();
    r.onload = ev => { stopCam(); setPreview(ev.target.result); setPhase("preview"); };
    r.readAsDataURL(file);
  };

  const analyze = async (imageBase64, manual, forceGemini) => {
    setPhase("analyzing");
    const gemini = forceGemini !== undefined ? forceGemini : useGemini;
    try {
      const body = manual
        ? { manualQuery: manual }
        : { imageBase64: imageBase64.split(",")[1], imageMimeType: imageBase64.slice(5, imageBase64.indexOf(";")), useGemini: gemini };

      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const parsed = await res.json();

      if (parsed.error) {
        setErrMsg(res.ok ? "Não consegui identificar. Digite o nome do disco abaixo para buscar." : (parsed.error || "O serviço de reconhecimento está indisponível. Tente buscar pelo nome."));
        setPhase("manual");
      } else {
        setResult(parsed);
        setAltResults(parsed.discogsResults || []);
        setPhase("result");
        if (parsed.foundOnDiscogs === false) {
          setErrMsg("Disco não encontrado no Discogs. Dados preenchidos pela IA — confira e complete as faixas.");
        } else {
          setErrMsg("");
        }
      }
    } catch {
      setErrMsg("Erro ao analisar. Verifique sua conexão.");
      setPhase("manual");
    }
  };

  const searchManual = async () => {
    if (!manualQuery.trim()) return;
    setSearching(true);
    await analyze(null, manualQuery.trim());
    setSearching(false);
  };

  const pickAlt = async (altId) => {
    setPhase("analyzing");
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ discogsId: altId })
      });
      const parsed = await res.json();
      if (!parsed.error) { setResult(parsed); setAltResults(parsed.discogsResults || []); setPhase("result"); }
      else { setPhase("result"); }
    } catch { setPhase("result"); }
  };

  const retry = () => { setPreview(null); setResult(null); setErrMsg(""); setManualQuery(""); setAltResults([]); setPhase("camera"); startCam(); };

  const rb = "2px solid #c0392b";
  const btn = (p, color) => ({
    background: p ? (color||"#c0392b") : "transparent",
    border: `1px solid ${p ? (color||"#c0392b") : "#f0c03077"}`,
    color: p ? "#fff" : "#f0c030",
    borderRadius: 9, padding: "12px 24px", cursor: "pointer", fontSize: 15, fontFamily: "monospace"
  });

  return (
    <div style={{ position:"fixed", inset:0, background:"#000", zIndex:1000, display:"flex", flexDirection:"column", fontFamily:"'Georgia',serif" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"16px 20px", borderBottom:"1px solid #1a1a1a" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}><VinylSVG size={24}/><span style={{ fontSize:14, fontFamily:"monospace", letterSpacing:2, color:"#888", textTransform:"uppercase" }}>Escanear capa</span></div>
        <button style={{ background:"#f0c030", border:"1px solid #f0c030", color:"#111", borderRadius:9, padding:"7px 16px", cursor:"pointer", fontSize:14, fontFamily:"monospace", fontWeight:"bold", display:"flex", alignItems:"center", gap:6 }} onClick={() => { stopCam(); onClose(); }}><Icon.Close size={15} /> Fechar</button>
      </div>

      <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24, gap:20, overflowY:"auto" }}>
        {phase==="camera" && !camErr && (<>
          <p style={{ fontSize:15, fontFamily:"monospace", color:"#999", textAlign:"center" }}>Aponte para a capa do disco e fotografe</p>
          <div style={{ position:"relative", width:"100%", maxWidth:460 }}>
            <video ref={videoRef} autoPlay playsInline muted style={{ width:"100%", borderRadius:12, border:"2px solid #1e1e1e", background:"#111", display:"block" }} />
            {[{top:8,left:8,borderTop:rb,borderLeft:rb},{top:8,right:8,borderTop:rb,borderRight:rb},{bottom:8,left:8,borderBottom:rb,borderLeft:rb},{bottom:8,right:8,borderBottom:rb,borderRight:rb}].map((s,i)=><div key={i} style={{ position:"absolute", width:24, height:24, ...s }}/>)}
          </div>
          <canvas ref={canvasRef} style={{ display:"none" }}/>
          <button style={{ width:80, height:80, borderRadius:"50%", background:"#c0392b", border:"none", boxShadow:"0 4px 16px #00000066, inset 0 0 0 3px #96281b", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff" }} onClick={snap}><Icon.Camera size={32} /></button>
          <button
            style={{ background: useGemini?"#4285f4":"transparent", border:`1px solid ${useGemini?"#4285f4":"#444"}`, color: useGemini?"#fff":"#777", borderRadius:20, padding:"7px 18px", cursor:"pointer", fontSize:13, fontFamily:"monospace", display:"flex", alignItems:"center", gap:6 }}
            onClick={() => setUseGemini(g => !g)}
            title="Usar Gemini para capas difíceis ou sem texto">
            <Icon.Brain size={16} /> {useGemini ? "Gemini ativado" : "Usar IA Avançada"}
          </button>
          <button style={btn(false)} onClick={() => fileRef.current.click()}><Icon.Image size={16} style={{display:"inline",verticalAlign:"middle",marginRight:6}}/> Usar foto da galeria</button>
          <input ref={fileRef} type="file" accept="image/*" style={{ display:"none" }} onChange={handleFile}/>
        </>)}

        {phase==="camera" && camErr && (<>
          <div style={{ display:"flex", justifyContent:"center" }}><Icon.Camera size={52} color="#555" /></div>
          <p style={{ fontFamily:"monospace", fontSize:15, color:"#999", lineHeight:1.7, textAlign:"center" }}>Câmera não disponível.<br/>Use uma foto da galeria.</p>
          <button style={btn(true)} onClick={() => fileRef.current.click()}><Icon.Image size={16} style={{display:"inline",verticalAlign:"middle",marginRight:6}}/> Escolher da galeria</button>
          <input ref={fileRef} type="file" accept="image/*" style={{ display:"none" }} onChange={handleFile}/>
        </>)}

        {phase==="preview" && (<>
          <p style={{ fontSize:15, fontFamily:"monospace", color:"#999", textAlign:"center" }}>A foto ficou boa?</p>
          <img src={preview} alt="preview" style={{ width:"100%", maxWidth:380, borderRadius:12, border:"2px solid #1e1e1e" }}/>
          <div style={{ display:"flex", gap:10, flexWrap:"wrap", justifyContent:"center" }}>
            <button style={btn(false)} onClick={retry}>↩ Tirar outra</button>
            <button style={btn(true)} onClick={() => analyze(preview, null)}><Icon.Search size={15} /> Identificar</button>
            <button
              style={{ background: useGemini?"#4285f4":"transparent", border:`1px solid ${useGemini?"#4285f4":"#444"}`, color: useGemini?"#fff":"#777", borderRadius:9, padding:"12px 18px", cursor:"pointer", fontSize:14, fontFamily:"monospace" }}
              onClick={() => { setUseGemini(true); analyze(preview, null, true); }}
              title="Usar Gemini — melhor para capas sem texto">
              <Icon.Brain size={16} /> IA Avançada
            </button>
          </div>
        </>)}

        {phase==="analyzing" && (<>
          <div style={{ width:50, height:50, borderRadius:"50%", border:"3px solid #1e1e1e", borderTop:"3px solid #c0392b", animation:"spin 0.8s linear infinite" }}/>
          <p style={{ fontSize:15, fontFamily:"monospace", color:"#999" }}>Buscando disco…</p>
          <VinylSVG size={48} spin/>
        </>)}

        {phase==="result" && result && (<>
          <p style={{ fontFamily:"monospace", color: result.foundOnDiscogs===false ? "#f39c12" : "#2ecc71", fontSize:14, textAlign:"center" }}>
            {result.foundOnDiscogs===false ? <><Icon.Warning size={14} style={{display:"inline",verticalAlign:"middle",marginRight:6}}/> Identificado pela IA (não encontrado no Discogs)</> : <><Icon.Check size={14} style={{display:"inline",verticalAlign:"middle",marginRight:6}}/> Disco identificado!</>}
            {result.usedGemini && <span style={{ marginLeft:8, fontSize:11, background:"#4285f422", color:"#4285f4", border:"1px solid #4285f444", borderRadius:9, padding:"1px 6px", display:"inline-flex", alignItems:"center", gap:4 }}><Icon.Brain size={13} /> Gemini</span>}
          </p>
          {errMsg && result.foundOnDiscogs===false && (
            <p style={{ fontFamily:"monospace", color:"#f39c12", fontSize:12, textAlign:"center", maxWidth:420, lineHeight:1.6 }}>{errMsg}</p>
          )}
          <div style={{ width:"100%", maxWidth:460, background:"#0e0e0e", border:"1px solid #222", borderRadius:12, overflow:"hidden" }}>
            <div style={{ display:"flex", gap:0 }}>
              {result.coverUrl && <img src={result.coverUrl} alt="capa" style={{ width:110, height:110, objectFit:"cover", flexShrink:0 }}/>}
              <div style={{ padding:14, flex:1 }}>
                <div style={{ fontSize:12, color:"#c0392b", fontFamily:"monospace", textTransform:"uppercase", letterSpacing:1, marginBottom:3 }}>{result.artist}</div>
                <div style={{ fontSize:19, color:"#f0ece4", marginBottom:3, lineHeight:1.2 }}>{result.album}</div>
                <div style={{ fontSize:12, color:"#999", fontFamily:"monospace" }}>{result.year} · {result.label}</div>
              </div>
            </div>
            {result.tracks?.length > 0 && (
              <div style={{ maxHeight:130, overflowY:"auto", borderTop:"1px solid #1a1a1a", padding:"8px 14px" }}>
                {result.tracks.map((t,i)=><div key={i} style={{ fontSize:13, fontFamily:"monospace", color:"#999", padding:"3px 0" }}><span style={{ color:"#999", marginRight:10 }}>{String(i+1).padStart(2,"0")}</span>{t}</div>)}
              </div>
            )}
          </div>

          {altResults.length > 1 && (
            <div style={{ width:"100%", maxWidth:460 }}>
              <p style={{ fontSize:12, fontFamily:"monospace", color:"#999", marginBottom:8 }}>Não é esse? Veja outras opções:</p>
              {altResults.slice(1).map(r => (
                <div key={r.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 12px", background:"#0e0e0e", border:"1px solid #1a1a1a", borderRadius:11, marginBottom:6, cursor:"pointer" }}
                  onClick={() => pickAlt(r.id)}>
                  {r.cover ? <img src={r.cover} alt="" style={{ width:40, height:40, objectFit:"cover", borderRadius:9 }}/> : <div style={{ width:40, height:40, background:"#111", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>💿</div>}
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:13, color:"#ddd", fontFamily:"monospace", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{r.title}</div>
                    <div style={{ fontSize:11, color:"#999", fontFamily:"monospace" }}>{r.year} · {r.label} · {r.country}</div>
                  </div>
                  <span style={{ color:"#c0392b", fontSize:18 }}>›</span>
                </div>
              ))}
            </div>
          )}

          <div style={{ width:"100%", maxWidth:460, background:"#1a0a0a", border:"1px solid #c0392b33", borderRadius:12, padding:"12px 16px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:10 }}>
            <span style={{ fontSize:13, fontFamily:"monospace", color:"#888" }}>Disco errado?</span>
            <button style={{ background:"#c0392b22", border:"1px solid #c0392b66", color:"#ff8080", borderRadius:9, padding:"9px 18px", cursor:"pointer", fontSize:14, fontFamily:"monospace" }}
              onClick={() => { setPhase("manual"); setManualQuery(""); }}>
              <Icon.Edit size={14} style={{display:"inline",verticalAlign:"middle",marginRight:6}}/> Corrigir — buscar pelo nome
            </button>
          </div>
          <button style={btn(true)} onClick={() => onDetected(result)}>+ Adicionar ao catálogo</button>
        </>)}

        {phase==="manual" && (<>
          {errMsg && <p style={{ fontFamily:"monospace", color:"#f39c12", fontSize:14, textAlign:"center", maxWidth:340 }}>{errMsg}</p>}
          <p style={{ fontFamily:"monospace", color:"#888", fontSize:14, textAlign:"center" }}>Digite o nome do disco para buscar no Discogs:</p>
          <div style={{ width:"100%", maxWidth:420, display:"flex", flexDirection:"column", gap:10 }}>
            <input
              style={{ width:"100%", background:"#111", border:"1px solid #c0392b55", borderRadius:11, padding:"13px 16px", color:"#f0ece4", fontSize:16, fontFamily:"monospace", outline:"none", boxSizing:"border-box" }}
              placeholder="Ex: Final Feliz Internacional"
              value={manualQuery}
              onChange={e => setManualQuery(e.target.value)}
              onKeyDown={e => e.key==="Enter" && searchManual()}
              autoFocus
            />
            <button style={{ ...btn(true), opacity: searching||!manualQuery.trim() ? 0.6 : 1 }} onClick={searchManual} disabled={searching||!manualQuery.trim()}>
              {searching ? "Buscando…" : <><Icon.Search size={14} style={{display:"inline",verticalAlign:"middle",marginRight:6}}/> Buscar no Discogs</>}
            </button>
          </div>
          <button style={btn(false)} onClick={retry}>↩ Tirar outra foto</button>
        </>)}

        {phase==="error" && (<>
          <div style={{ display:"flex", justifyContent:"center" }}><Icon.Search size={48} color="#555" /></div>
          <p style={{ fontFamily:"monospace", color:"#e74c3c", fontSize:14, textAlign:"center", maxWidth:340 }}>{errMsg}</p>
          <button style={btn(true)} onClick={retry}>↩ Tentar novamente</button>
        </>)}
      </div>
    </div>
  );
}

const getTrackEntries = (tracks) => {
  const occurrences = new Map();
  return (Array.isArray(tracks) ? tracks : []).map((track, index) => {
    const text = typeof track === "string" ? track : "";
    const occurrence = (occurrences.get(text) || 0) + 1;
    occurrences.set(text, occurrence);
    return { text, index, key: JSON.stringify([text, occurrence]) };
  });
};

const EMPTY_FORM = { artist: "", album: "", year: "", genre: "", label: "", tipo: "banda", location: "", washed: false, washedDate: new Date().toISOString().split("T")[0], scratches: false, scratchedTrackKeys: [], tracks: "", coverPhoto: null, coverEmoji: "💿" };

const fStyle = { width: "100%", background: "#0e0e0e", border: "1px solid #1e1e1e", borderRadius: 9, padding: "11px 14px", color: "#f0ece4", fontSize: 16, fontFamily: "monospace", outline: "none", boxSizing: "border-box" };
const lStyle = { display: "block", fontSize: 12, fontFamily: "monospace", color: "#999", letterSpacing: 1, marginBottom: 6, textTransform: "uppercase" };

const UncategorizedBadge = ({ compact = false }) => (
  <span style={{ fontSize:compact?9:12, background:"#77777722", color:"#aaa", border:"1px solid #77777744", borderRadius:9, padding:compact?"1px 5px":"3px 10px", fontFamily:"monospace", flexShrink:0 }}>
    {compact ? "SEM CAT." : "Sem categoria"}
  </span>
);

function RecordForm({ initial, onSave, onCancel, title, categories }) {
  const [form, setForm] = useState(initial);
  const [discogsQuery, setDiscogsQuery] = useState("");
  const [discogsResults, setDiscogsResults] = useState([]);
  const [discogsLoading, setDiscogsLoading] = useState(false);
  const [showDiscogs, setShowDiscogs] = useState(false);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const editableTracks = typeof form.tracks === "string"
    ? form.tracks.split("\n").map(t => t.trim()).filter(Boolean)
    : (Array.isArray(form.tracks) ? form.tracks : []);
  const editableTrackEntries = getTrackEntries(editableTracks);
  const selectedScratchKeys = new Set(Array.isArray(form.scratchedTrackKeys) ? form.scratchedTrackKeys : []);

  const toggleScratchedTrack = (trackKey) => {
    setForm(p => {
      const current = new Set(Array.isArray(p.scratchedTrackKeys) ? p.scratchedTrackKeys : []);
      if (current.has(trackKey)) current.delete(trackKey);
      else current.add(trackKey);
      return { ...p, scratchedTrackKeys: [...current] };
    });
  };

  const searchDiscogs = async () => {
    if (!discogsQuery.trim()) return;
    setDiscogsLoading(true);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ manualQuery: discogsQuery.trim() })
      });
      const data = await res.json();
      if (!data.error) {
        const allResults = data.discogsResults || [];
        if (data.album && !allResults.find(r => r.title === data.album)) {
          allResults.unshift({
            id: null,
            title: `${data.artist} - ${data.album}`,
            year: data.year,
            label: data.label,
            cover: data.coverUrl,
            country: "",
            _fullData: data,
          });
        }
        setDiscogsResults(allResults.length ? allResults : []);
        if (allResults.length === 0) {
          setForm(p => ({
            ...p,
            artist: data.artist || p.artist,
            album: data.album || p.album,
            year: String(data.year || p.year),
            genre: data.genre || p.genre,
            label: data.label || p.label,
            tracks: Array.isArray(data.tracks) ? data.tracks.join("\n") : (data.tracks || p.tracks),
            coverPhoto: data.coverUrl || p.coverPhoto,
          }));
          setShowDiscogs(false);
          alert("Nenhum resultado encontrado. Preencha manualmente.");
        }
      }
    } catch {}
    setDiscogsLoading(false);
  };

  const pickDiscogsResult = async (r) => {
    setDiscogsLoading(true);
    try {
      let data;
      if (r._fullData) {
        data = r._fullData;
      } else {
        const res = await fetch("/api/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ discogsId: r.id })
        });
        data = await res.json();
      }
      if (!data.error) {
        setForm(p => ({
          ...p,
          artist: data.artist || p.artist,
          album: data.album || p.album,
          year: String(data.year || p.year),
          genre: data.genre || p.genre,
          label: data.label || p.label,
          tracks: Array.isArray(data.tracks) ? data.tracks.join("\n") : (data.tracks || p.tracks),
          coverPhoto: data.coverUrl || p.coverPhoto,
        }));
        setShowDiscogs(false);
        setDiscogsResults([]);
        setDiscogsQuery("");
      }
    } catch {}
    setDiscogsLoading(false);
  };

  const handleSaveAction = async () => {
    const tracks = typeof form.tracks === "string" ? form.tracks.split("\n").map(t => t.trim()).filter(Boolean) : form.tracks;
    const validTrackKeys = new Set(getTrackEntries(tracks).map(track => track.key));
    const scratchedTrackKeys = form.scratches
      ? (Array.isArray(form.scratchedTrackKeys) ? form.scratchedTrackKeys : []).filter(key => validTrackKeys.has(key))
      : [];
    const coverPhoto = form.coverPhoto && !form.coverPhoto.startsWith("http")
      ? await compressImage(form.coverPhoto)
      : (form.coverPhoto || null);
    onSave({ ...form, tracks, scratchedTrackKeys, year: parseInt(form.year) || new Date().getFullYear(), coverPhoto });
  };

  return (
    <div style={{ padding: 18, maxWidth: 480, paddingBottom: 90 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <h2 style={{ fontWeight: "normal", letterSpacing: 2, fontSize: 18, textTransform: "uppercase", margin: 0 }}>{title}</h2>
        <button style={{ background: "#f0c030", border: "1px solid #f0c030", color: "#111", borderRadius: 9, padding: "7px 16px", cursor: "pointer", fontSize: 14, fontFamily: "monospace", fontWeight: "bold", display:"flex", alignItems:"center", gap:6 }} onClick={onCancel}><Icon.Close size={15} /> Cancelar</button>
      </div>

      <div style={{ marginBottom: 20, background: "#0e0e0e", border: "1px solid #1e1e1e", borderRadius: 12, overflow: "hidden" }}>
        <button
          style={{ width: "100%", background: showDiscogs ? "#1a1a1a" : "transparent", border: "none", color: "#4db8ff", padding: "12px 16px", cursor: "pointer", fontSize: 14, fontFamily: "monospace", textAlign: "left", display: "flex", alignItems: "center", gap: 10 }}
          onClick={() => setShowDiscogs(s => !s)}>
          <Icon.Search size={18} />
          <span>Buscar no Discogs para preencher automaticamente</span>
          <span style={{ marginLeft: "auto" }}>{showDiscogs ? "▲" : "▼"}</span>
        </button>
        {showDiscogs && (
          <div style={{ padding: "0 16px 16px", borderTop: "1px solid #1a1a1a" }}>
            <div style={{ display: "flex", gap: 8, marginTop: 14, marginBottom: discogsResults.length ? 12 : 0 }}>
              <input
                style={{ flex: 1, background: "#111", border: "1px solid #2a2a2a", borderRadius: 9, padding: "10px 14px", color: "#f0ece4", fontSize: 15, fontFamily: "monospace", outline: "none" }}
                placeholder="Nome do disco ou artista…"
                value={discogsQuery}
                onChange={e => setDiscogsQuery(e.target.value)}
                onKeyDown={e => e.key === "Enter" && searchDiscogs()}
                autoFocus
              />
              <button
                style={{ background: "#c0392b22", border: "1px solid #c0392b66", color: "#ff8080", borderRadius: 9, padding: "10px 18px", cursor: "pointer", fontSize: 14, fontFamily: "monospace", opacity: discogsLoading ? 0.6 : 1 }}
                onClick={searchDiscogs} disabled={discogsLoading}>
                {discogsLoading ? "…" : "Buscar"}
              </button>
            </div>
            {discogsResults.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <p style={{ fontSize: 13, fontFamily: "monospace", color: "#5EEDED", margin: "0 0 8px" }}>
                  {discogsResults.length} resultado{discogsResults.length!==1?"s":""} — toque para selecionar:
                </p>
                {discogsResults.map((r, i) => (
                  <div key={r.id||i}
                    style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: "#111", border: "1px solid #252525", borderRadius: 12, cursor: "pointer" }}
                    onClick={() => pickDiscogsResult(r)}>
                    {r.cover
                      ? <img src={r.cover} alt="" style={{ width:52, height:52, objectFit:"cover", borderRadius:11, flexShrink:0 }}/>
                      : <div style={{ width:52, height:52, background:"#1a1a1a", borderRadius:11, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0 }}>💿</div>
                    }
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:14, color:"#f0ece4", fontFamily:"monospace", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{r.title}</div>
                      <div style={{ fontSize:12, color:"#999", fontFamily:"monospace" }}>
                        {[r.year, r.label, r.country].filter(Boolean).join(" · ")}
                      </div>
                    </div>
                    <span style={{ color:"#c0392b", fontSize:22, flexShrink:0 }}>›</span>
                  </div>
                ))}
                <button
                  style={{ background:"transparent", border:"1px solid #333", color:"#999", borderRadius:9, padding:"8px", cursor:"pointer", fontSize:12, fontFamily:"monospace", marginTop:4 }}
                  onClick={() => { setDiscogsResults([]); setDiscogsQuery(""); }}>
                  <Icon.Close size={13} style={{display:"inline",verticalAlign:"middle",marginRight:6}}/> Limpar resultados
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ marginBottom: 18 }}>
        <label style={lStyle}>Tipo de disco</label>
        {!categories.some(cat => cat.id === form.tipo) && (
          <div style={{ marginBottom:8 }}><UncategorizedBadge /></div>
        )}
        <div style={{ display:"flex", gap:8 }}>
          {categories.map(cat => {
            const CatIcon = cat.id==="banda" ? Icon.Person : cat.id==="novela" ? Icon.Tv : cat.id==="coletanea" ? Icon.People : Icon.Tag;
            const active = form.tipo===cat.id;
            return (
              <button key={cat.id} type="button"
                style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:6, background: active ? cat.color : "#0e0e0e", border:`1px solid ${active ? cat.color : "#2a2a2a"}`, color: active ? textColorFor(cat.color) : "#888", borderRadius:12, padding:"12px 4px", cursor:"pointer", fontSize:11, fontFamily:"monospace", textAlign:"center" }}
                onClick={() => set("tipo", cat.id)}>
                <CatIcon size={22} />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ marginBottom: 18 }}>
        <label style={lStyle}>Foto da capa</label>
        <PhotoPicker value={form.coverPhoto} onChange={v => set("coverPhoto", v)} />
      </div>

      {[["artist","Artista / Banda", Icon.Person],["album","Nome do Álbum", Icon.Vinyl],["year","Ano", Icon.Calendar],["genre","Gênero musical", Icon.Music],["label","Gravadora", Icon.Vinyl]].map(([f,l,FIcon]) => (
        <div key={f} style={{ marginBottom: 14 }}>
          <label style={lStyle}>{l}</label>
          <div style={{ position:"relative" }}>
            <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#999", display:"flex", pointerEvents:"none" }}><FIcon size={18} /></span>
            <input style={{ ...fStyle, paddingLeft:38 }} value={form[f]} onChange={e => set(f, e.target.value)} />
          </div>
        </div>
      ))}

      <div style={{ marginBottom: 16 }}>
        <label style={lStyle}>Faixas (uma por linha)</label>
        <div style={{ position:"relative" }}>
          <span style={{ position:"absolute", left:12, top:14, color:"#999", display:"flex", pointerEvents:"none" }}><Icon.List size={18} /></span>
          <textarea style={{ ...fStyle, height: 140, resize: "vertical", paddingLeft:38 }} placeholder={"Faixa 1\nFaixa 2\nFaixa 3"} value={form.tracks} onChange={e => set("tracks", e.target.value)} />
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ ...lStyle, display:"flex", alignItems:"center", gap:6 }}><Icon.Pin size={15} color="#c0392b" /> Localização (onde está o disco)</label>
        <div style={{ position:"relative" }}>
          <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#999", display:"flex", pointerEvents:"none" }}><Icon.Pin size={18} /></span>
          <input
            style={{ ...fStyle, paddingLeft:38 }}
            placeholder="Ex: Armário 1, Estante porta, Nacionais, Sala..."
            value={form.location||""}
            onChange={e => set("location", e.target.value)}
          />
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={lStyle}>Status de lavagem</label>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { key: "green", label: "Lavado recentemente (menos de 1 ano)", color: "#2ecc71", Ico: Icon.Sparkle },
            { key: "yellow", label: "Lavado há mais de 1 ano", color: "#f39c12", Ico: Icon.Clock },
            { key: "red", label: "Nunca lavado / sem registro", color: "#e74c3c", Ico: Icon.Warning },
          ].map(opt => {
            const m = monthsAgo(form.washedDate);
            const isSelected = opt.key === "green" ? (form.washed && m <= 12) : opt.key === "yellow" ? (form.washed && m > 12) : !form.washed;
            return (
              <label key={opt.key} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", padding: "12px 14px", background: isSelected ? `${opt.color}11` : "#0e0e0e", border: `1px solid ${isSelected ? opt.color+"55" : "#1e1e1e"}`, borderRadius: 11 }}>
                <input type="radio" name="washStatus" checked={isSelected} onChange={() => {
                  if (opt.key === "green") { set("washed", true); set("washedDate", new Date().toISOString().split("T")[0]); }
                  else if (opt.key === "yellow") { set("washed", true); const d = new Date(); d.setFullYear(d.getFullYear() - 2); set("washedDate", d.toISOString().split("T")[0]); }
                  else { set("washed", false); set("washedDate", ""); }
                }} style={{ accentColor: opt.color }} />
                <span style={{ width: 14, height: 14, borderRadius: "50%", background: opt.color, boxShadow: `0 0 6px ${opt.color}`, display: "inline-block", flexShrink: 0 }} />
                <opt.Ico size={17} color={opt.color} />
                <span style={{ fontSize: 15, color: "#ddd", fontFamily: "monospace" }}>{opt.label}</span>
              </label>
            );
          })}
        </div>
        {form.washed && (
          <div style={{ marginTop: 12 }}>
            <label style={lStyle}>Data exata da lavagem (opcional)</label>
            <input type="date" style={fStyle} value={form.washedDate} onChange={e => set("washedDate", e.target.value)} />
          </div>
        )}
      </div>

      <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 15, fontFamily: "monospace", color: "#aaa", marginBottom: 22 }}>
        <input type="checkbox" checked={form.scratches} onChange={e => set("scratches", e.target.checked)} style={{ width: 18, height: 18 }} />
        Disco tem riscos
      </label>

      {form.scratches && editableTrackEntries.length > 0 && (
        <div style={{ margin:"-8px 0 22px", background:"#0e0e0e", border:"1px solid #c0392b44", borderRadius:12, padding:12 }}>
          <div style={{ ...lStyle, color:"#ff8080", marginBottom:10 }}>Selecionar faixas com risco</div>
          <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
            {editableTrackEntries.map(track => {
              const active = selectedScratchKeys.has(track.key);
              return (
                <button key={track.key} type="button" onClick={() => toggleScratchedTrack(track.key)}
                  style={{ display:"flex", alignItems:"center", gap:9, width:"100%", textAlign:"left", background:active?"#c0392b22":"#111", border:`1px solid ${active?"#e74c3c88":"#252525"}`, color:active?"#ff8080":"#ccc", borderRadius:9, padding:"9px 10px", cursor:"pointer", fontSize:13, fontFamily:"monospace" }}>
                  <span style={{ color:active?"#ff8080":"#777", minWidth:20 }}>{String(track.index+1).padStart(2,"0")}</span>
                  <span style={{ flex:1 }}>{track.text}</span>
                  {active && <Icon.Check size={15} />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button style={{ background: "#c0392b22", border: "1px solid #c0392b66", color: "#ff8080", borderRadius: 9, padding: "14px 32px", cursor: "pointer", fontSize: 15, fontFamily: "monospace", letterSpacing: 1 }} onClick={handleSaveAction}>SALVAR</button>

      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#111", borderTop: "1px solid #222", padding: "10px 14px", display: "flex", gap: 8, zIndex: 300, boxSizing: "border-box", alignItems: "center", justifyContent: "space-between" }}>
        <button
          onClick={onCancel}
          style={{ background: "#f0c030", border: "none", color: "#111", borderRadius: 8, padding: "10px 14px", fontSize: 13, fontFamily: "monospace", fontWeight: "bold", cursor: "pointer", flex: 1 }}>
          ← Voltar
        </button>
        <button
          onClick={onCancel}
          style={{ background: "#e67e22", border: "none", color: "#fff", borderRadius: 8, padding: "10px 14px", fontSize: 13, fontFamily: "monospace", fontWeight: "bold", cursor: "pointer", flex: 1 }}>
          Cancelar
        </button>
        <button
          onClick={handleSaveAction}
          style={{ background: "#c0392b22", border: "1px solid #c0392b66", color: "#ff8080", borderRadius: 8, padding: "10px 14px", fontSize: 13, fontFamily: "monospace", fontWeight: "bold", cursor: "pointer", flex: 1 }}>
          SALVAR
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [records, setRecords] = useState(() => loadRecords() || DEMO_DATA);
  const [categories, setCategories] = useState(() => loadCategories());
  const [filterCat, setFilterCat] = useState(null);
  const [sortBy, setSortBy] = useState("cat_alpha");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showCatManager, setShowCatManager] = useState(false);
  const { playing, loading, searchAndPlay, stop } = useDeezerPreview();
  const [coversLoaded, setCoversLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [filterArtist, setFilterArtist] = useState("");
  const [filterTrack, setFilterTrack] = useState("");
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState("catalog");
  const [viewMode, setViewMode] = useState("grid");
  const [scanning, setScanning] = useState(false);
  const [hovCard, setHovCard] = useState(null);
  const [toast, setToast] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [generatingShare, setGeneratingShare] = useState(false);
  const [shareResult, setShareResult] = useState(null);
  const catalogScrollRef = useRef(0);
  const restoreCatalogScrollRef = useRef(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowTopBtn(true);
      } else {
        setShowTopBtn(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    dbGetAllCovers().then(covers => {
      if (Object.keys(covers).length > 0) {
        setRecords(prev => prev.map(r => ({
          ...r,
          coverPhoto: covers[String(r.id)] || r.coverPhoto || null
        })));
      }
      setCoversLoaded(true);
    }).catch(() => setCoversLoaded(true));
  }, []);

  useEffect(() => { saveRecords(records); }, [records]);
  useEffect(() => { saveCategories(categories); }, [categories]);
  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); };
  const copyShareLink = async (url, fallbackLabel = "Copiar link") => {
    try {
      await navigator.clipboard.writeText(url);
      showToast("Link copiado!");
      return true;
    } catch {
      window.prompt(`${fallbackLabel}:`, url);
      return false;
    }
  };
  const generateShareLink = async () => {
    if (generatingShare) return;
    if (!coversLoaded) {
      showToast("Aguarde as capas terminarem de carregar.");
      return;
    }
    setGeneratingShare(true);
    try {
      const response = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          catalogName: process.env.REACT_APP_USER_NAME ? `${process.env.REACT_APP_USER_NAME} Collection` : "Jr Collection",
          records: records.map(record => ({
            category: record?.tipo || "", artist: record?.artist || "", album: record?.album || "",
            year: record?.year || "", genre: record?.genre || "", coverPhoto: record?.coverPhoto || ""
          }))
        })
      });
      const data = await response.json();
      if (!response.ok || !data.url) throw new Error(data.error || "Não foi possível gerar o link.");
      const copied = await copyShareLink(data.url);
      setShareResult({ ...data, copied });
      showToast(copied ? "Link criado e copiado!" : "Link criado.");
    } catch (error) {
      showToast(error.message || "Não foi possível gerar o link.");
    } finally {
      setGeneratingShare(false);
    }
  };
  const knownArtists = useMemo(() => new Set(records
    .map(record => normalizeArtistSearch(record?.artist))
    .filter(Boolean)), [records]);

  const results = useMemo(() => {
    const q  = query.toLowerCase().trim();
    const fa = filterArtist.toLowerCase().trim();
    const ft = filterTrack.toLowerCase().trim();
    return records.filter(r => {
      if (!r) return false;
      const artist = typeof r.artist === "string" ? r.artist : "";
      const album = typeof r.album === "string" ? r.album : "";
      const label = typeof r.label === "string" ? r.label : "";
      const tracks = Array.isArray(r.tracks) ? r.tracks : [];
      if (filterCat && r.tipo !== filterCat) return false;
      if (fa) {
        const hasArtistMatch = artist.toLowerCase().includes(fa) ||
          tracks.some(t => findTrackInterpreterMatch(t, fa, artist, knownArtists));
        if (!hasArtistMatch) return false;
      }
      if (ft) {
        const hasMatch = tracks.some(t => {
          if (typeof t !== "string") return false;
          const parts = t.split(" - ");
          const songPart = parts.length > 1 ? parts.slice(1).join(" - ") : t;
          return songPart.toLowerCase().includes(ft);
        });
        if (!hasMatch) return false;
      }
      if (!q) return true;
      return (
        artist.toLowerCase().includes(q) ||
        album.toLowerCase().includes(q) ||
        label.toLowerCase().includes(q) ||
        tracks.some(t => typeof t === "string" && t.toLowerCase().includes(q))
      );
    }).sort((a, b) => {
      if (sortBy === "year_new") return (b.year||0) - (a.year||0);
      if (sortBy === "year_old") return (a.year||0) - (b.year||0);
      if (sortBy === "alpha_za") {
        const cmp = (a.artist||"").localeCompare(b.artist||"", "pt-BR", {sensitivity:"base"});
        if (cmp !== 0) return -cmp;
        return (a.album||"").localeCompare(b.album||"", "pt-BR", {sensitivity:"base"}) * -1;
      }
      if (sortBy === "alpha_az") {
        const cmp = (a.artist||"").localeCompare(b.artist||"", "pt-BR", {sensitivity:"base"});
        if (cmp !== 0) return cmp;
        return (a.album||"").localeCompare(b.album||"", "pt-BR", {sensitivity:"base"});
      }
      const catIds = categories.map(c => c.id);
      const ta = catIds.indexOf(a.tipo);
      const tb = catIds.indexOf(b.tipo);
      const orderA = ta === -1 ? catIds.length : ta;
      const orderB = tb === -1 ? catIds.length : tb;
      if (orderA !== orderB) return orderA - orderB;
      const artistCmp = (a.artist||"").localeCompare(b.artist||"", "pt-BR", {sensitivity:"base"});
      if (artistCmp !== 0) return artistCmp;
      return (a.album||"").localeCompare(b.album||"", "pt-BR", {sensitivity:"base"});
    });
  }, [query, records, filterArtist, filterTrack, filterCat, categories, sortBy, knownArtists]);

  const matchedTracks = (r) => {
    const tracks = Array.isArray(r?.tracks) ? r.tracks : [];
    if (filterArtist.trim() && !filterTrack.trim() && !query.trim()) {
      const artistTerm = filterArtist.toLowerCase().trim();
      return tracks.filter(t => findTrackInterpreterMatch(t, artistTerm, r?.artist, knownArtists));
    }
    const term = filterTrack || query;
    if (!term.trim()) return [];
    if (filterTrack.trim()) {
      return tracks.filter(t => {
        if (typeof t !== "string") return false;
        const parts = t.split(" - ");
        const songPart = parts.length > 1 ? parts.slice(1).join(" - ") : t;
        return songPart.toLowerCase().includes(term.toLowerCase());
      });
    }
    return tracks.filter(t => typeof t === "string" && t.toLowerCase().includes(term.toLowerCase()));
  };

  const openRecordDetails = (record) => {
    catalogScrollRef.current = window.scrollY;
    setSelected(record);
    setView("detail");
  };

  const returnToCatalog = () => {
    restoreCatalogScrollRef.current = true;
    setView("catalog");
    setSelected(null);
  };

  useEffect(() => {
    if (view !== "catalog" || !restoreCatalogScrollRef.current) return;
    let secondFrame;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        window.scrollTo({ top: catalogScrollRef.current, left: 0, behavior: "auto" });
        restoreCatalogScrollRef.current = false;
      });
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      if (secondFrame) cancelAnimationFrame(secondFrame);
    };
  }, [view, viewMode, results.length, coversLoaded]);

  const hlTerm = filterTrack || filterArtist || query;

  const Hl = ({ text }) => {
    const q = hlTerm.toLowerCase();
    if (!q) return <span>{text}</span>;
    const idx = text.toLowerCase().indexOf(q);
    if (idx === -1) return <span>{text}</span>;
    return <span>{text.slice(0,idx)}<mark style={{ background:"#c0392b33", color:"#ff8080", padding:"0 2px", borderRadius:2, fontStyle:"normal" }}>{text.slice(idx,idx+q.length)}</mark>{text.slice(idx+q.length)}</span>;
  };

  const addRecord = async (data) => {
    const id = Date.now();
    let coverPhoto = data.coverPhoto || null;
    if (coverPhoto) {
      if (coverPhoto.startsWith("http")) {
        coverPhoto = await fetchAndCompressUrl(coverPhoto);
      } else {
        coverPhoto = await compressImage(coverPhoto);
      }
    }
    const rec = { ...data, id, coverPhoto };
    if (coverPhoto) await saveSingleCover(id, coverPhoto);
    setRecords(p => [rec, ...p]);
    showToast(`"${data.album}" adicionado! 🎵`);
    setView("catalog");
  };

  const updateRecord = async (data) => {
    let coverPhoto = data.coverPhoto || null;
    if (coverPhoto) {
      if (coverPhoto.startsWith("http")) {
        coverPhoto = await fetchAndCompressUrl(coverPhoto);
      } else if (coverPhoto.startsWith("data:")) {
        coverPhoto = await compressImage(coverPhoto);
      }
    }
    const updated = { ...data, coverPhoto };
    await saveSingleCover(updated.id, coverPhoto || null);
    setRecords(p => p.map(r => r.id === data.id ? updated : r));
    setSelected(updated);
    showToast("Disco atualizado! ✓");
    setView("detail");
  };

  const handleScanDetected = (data) => {
    setScanning(false);
    const tracks = Array.isArray(data.tracks) ? data.tracks.join("\n") : (data.tracks || "");
    setEditForm({ artist: data.artist||"", album: data.album||"", year: String(data.year||""), genre: data.genre||"", label: data.label||"", washed: false, washedDate: new Date().toISOString().split("T")[0], scratches: false, tracks, coverPhoto: data.coverUrl || null, coverEmoji: "💿" });
    setView("add");
    showToast("Disco identificado! Confira e salve ✓");
  };

  const deleteRecord = (id) => {
    if (!window.confirm("Remover este disco?")) return;
    setRecords(p => p.filter(r => r.id !== id));
    setSelected(null); setView("catalog"); showToast("Disco removido.");
  };

  const deleteCategory = (cat) => {
    const affectedCount = records.filter(r => r && r.tipo === cat.id).length;
    if (affectedCount === 0) {
      setCategories(prev => prev.filter(c => c.id !== cat.id));
      return;
    }

    const discLabel = affectedCount === 1 ? "1 disco" : `${affectedCount} discos`;
    const confirmed = window.confirm(
      `A categoria ‘${cat.name}’ contém ${discLabel}. Tem certeza de que deseja excluir esta categoria? Somente a categoria será excluída. Os discos continuarão salvos e ficarão sem categoria.`
    );
    if (!confirmed) return;

    const updatedRecords = records.map(r =>
      r && r.tipo === cat.id ? { ...r, tipo: null } : r
    );
    if (!saveRecords(updatedRecords)) {
      window.alert("Não foi possível salvar os discos sem categoria. A categoria não foi excluída.");
      return;
    }

    setRecords(updatedRecords);
    setCategories(prev => prev.filter(c => c.id !== cat.id));
    showToast(`Categoria “${cat.name}” excluída. ${discLabel} preservado${affectedCount === 1 ? "" : "s"} sem categoria.`);
  };

  return (
    <div style={{ minHeight: "100dvh", background: "#0a0a0a", color: "#f0ece4", fontFamily: "'Georgia','Times New Roman',serif", overflowX: "hidden", paddingBottom: view === "detail" ? 70 : 0 }}>
      <style>{`
        @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
        input::placeholder,textarea::placeholder{color:#2a8080}
        input:focus,textarea:focus{border-color:#c0392b!important}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:#080808}::-webkit-scrollbar-thumb{background:#1e1e1e;border-radius:3px}
        *{-webkit-tap-highlight-color:transparent}
        .main-toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;position:relative}
        .share-catalog-button{position:absolute;right:18px;top:10px;width:36px;height:32px;padding:0;background:transparent;border:1px solid #f0c03066;color:#d4af6a;border-radius:9px;cursor:pointer;display:flex;align-items:center;justify-content:center}
        .toolbar-count{margin-left:auto;white-space:nowrap}
        .toolbar-square{width:36px;height:32px;padding:0;display:flex;align-items:center;justify-content:center;box-sizing:border-box}
      `}</style>

      {scanning && <ScanOverlay onClose={() => setScanning(false)} onDetected={handleScanDetected} />}
      {toast && <div style={{ position:"fixed", bottom:28, left:"50%", transform:"translateX(-50%)", background:"#111", border:"1px solid #c0392b55", color:"#f0ece4", padding:"12px 24px", borderRadius:12, fontFamily:"monospace", fontSize:14, zIndex:500, whiteSpace:"nowrap", boxShadow:"0 4px 20px #000" }}>{toast}</div>}
      {showShareDialog && (
        <div role="presentation" onMouseDown={e => { if (e.target === e.currentTarget && !generatingShare) { setShowShareDialog(false); setShareResult(null); } }} style={{ position:"fixed", inset:0, zIndex:600, background:"#000b", display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
          <div role="dialog" aria-modal="true" aria-labelledby="share-dialog-title" style={{ width:"min(420px,100%)", background:"#111", border:"1px solid #f0c03066", borderRadius:14, padding:22, boxShadow:"0 18px 60px #000" }}>
            <h2 id="share-dialog-title" style={{ margin:"0 0 12px", color:"#f0ece4", fontSize:22, fontWeight:"normal" }}>Compartilhar Catálogo</h2>
            {!shareResult ? <>
              <p style={{ margin:"0 0 22px", color:"#bbb", fontFamily:"monospace", fontSize:14, lineHeight:1.6 }}>Deseja gerar uma página temporária da sua coleção? Ela será somente para visualização e ficará disponível por 72 horas.</p>
              <div style={{ display:"flex", justifyContent:"flex-end", gap:10 }}>
                <button type="button" disabled={generatingShare} onClick={() => setShowShareDialog(false)} style={{ background:"transparent", border:"1px solid #555", color:"#ccc", borderRadius:9, padding:"9px 16px", cursor:generatingShare?"default":"pointer", fontFamily:"monospace", opacity:generatingShare?.55:1 }}>Não</button>
                <button type="button" disabled={generatingShare} onClick={generateShareLink} style={{ background:"#c0392b22", border:"1px solid #c0392b88", color:"#ff8080", borderRadius:9, padding:"9px 16px", cursor:generatingShare?"wait":"pointer", fontFamily:"monospace", minWidth:142 }}>{generatingShare ? "Gerando link..." : "Sim, gerar link"}</button>
              </div>
            </> : <>
              <p style={{ color:"#9fd5a6", fontFamily:"monospace", fontSize:14, lineHeight:1.5 }}>{shareResult.copied ? "Link criado e copiado!" : "Link criado!"} Ele ficará disponível por 72 horas.</p>
              <input readOnly value={shareResult.url} onFocus={e => e.target.select()} aria-label="Link compartilhável" style={{ width:"100%", boxSizing:"border-box", background:"#080808", border:"1px solid #333", borderRadius:8, padding:"10px 12px", color:"#ddd", fontFamily:"monospace", fontSize:12 }} />
              <p style={{ color:"#999", fontFamily:"monospace", fontSize:12, lineHeight:1.5 }}>Expira em {new Date(shareResult.expiresAt).toLocaleString("pt-BR")}</p>
              <div style={{ display:"flex", flexWrap:"wrap", justifyContent:"flex-end", gap:10 }}>
                <button type="button" onClick={() => copyShareLink(shareResult.url, "Copiar link")} style={{ background:"transparent", border:"1px solid #f0c03066", color:"#d4af6a", borderRadius:9, padding:"9px 14px", cursor:"pointer", fontFamily:"monospace" }}>{shareResult.copied ? "Copiar novamente" : "Copiar link"}</button>
                {navigator.share && <button type="button" onClick={() => navigator.share({ title:"Jr Collection", url:shareResult.url }).catch(() => {})} style={{ background:"#c0392b22", border:"1px solid #c0392b88", color:"#ff8080", borderRadius:9, padding:"9px 14px", cursor:"pointer", fontFamily:"monospace" }}>Compartilhar</button>}
                <button type="button" onClick={() => { setShowShareDialog(false); setShareResult(null); }} style={{ background:"transparent", border:"1px solid #555", color:"#ccc", borderRadius:9, padding:"9px 14px", cursor:"pointer", fontFamily:"monospace" }}>Fechar</button>
              </div>
            </>}
          </div>
        </div>
      )}

      <div style={{ background:"linear-gradient(180deg,#130707 0%,#0a0a0a 100%)", borderBottom:"1px solid #1a1a1a", padding:"18px 18px 14px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:14 }}>
          <img src="/icon-192.png" alt="JR Collection" style={{ width:64, height:64, borderRadius:14, flexShrink:0 }} />
          <div>
            <h1 style={{ fontSize:32, fontWeight:"normal", letterSpacing:3, color:"#f0ece4", margin:"0 0 3px" }}>{process.env.REACT_APP_USER_NAME ? `${process.env.REACT_APP_USER_NAME} Collection` : "Jr Collection"}</h1>
            <div style={{ fontSize:12, color:"#c0392b", fontFamily:"monospace", letterSpacing:3, textTransform:"uppercase" }}>Discos-LP</div>
            <div style={{ fontSize:13, color:"#999", letterSpacing:1, fontFamily:"monospace", marginTop:2 }}>{records.length} disco{records.length!==1?"s":""} no catálogo</div>
          </div>
        </div>
        {view==="catalog" && !selected && (
          <div style={{ position:"relative" }}>
            <span style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", color:"#5EEDED", display:"flex", pointerEvents:"none" }}><Icon.Search size={18} /></span>
            <input style={{ width:"100%", background:"#0e0e0e", border:"1px solid #1e1e1e", borderRadius:11, padding:"13px 14px 13px 44px", color:"#5EEDED", fontSize:16, fontFamily:"monospace", outline:"none", boxSizing:"border-box" }} placeholder="Busca geral: artista, disco, música…" value={query} onChange={e => setQuery(e.target.value)} />
          </div>
        )}
      </div>

      <div className="main-toolbar" style={{ padding:"10px 18px", borderBottom:"1px solid #141414", background:"#080808" }}>
        <button className="catalog-button" style={{ background: view==="catalog"&&!selected ? "#c0392b22" : "transparent", border: `1px solid ${view==="catalog"&&!selected ? "#c0392b66" : "#f0c03055"}`, color: view==="catalog"&&!selected ? "#ff8080" : "#d4af6a", borderRadius: 9, padding: "7px 18px", cursor: "pointer", fontSize: 14, fontFamily: "monospace", letterSpacing: 1, display:"flex", alignItems:"center", gap:7 }} onClick={() => { if (view==="catalog" && !selected) { setViewMode(mode => mode==="grid" ? "list" : "grid"); } else { setView("catalog"); setSelected(null); } }}>{viewMode==="grid" ? <Icon.Grid size={16} /> : <Icon.List size={16} />} CATÁLOGO</button>
        <button className="manual-button" style={{ background: view==="add" ? "#c0392b22" : "transparent", border: `1px solid ${view==="add" ? "#c0392b66" : "#f0c03055"}`, color: view==="add" ? "#ff8080" : "#d4af6a", borderRadius: 9, padding: "7px 18px", cursor: "pointer", fontSize: 14, fontFamily: "monospace", letterSpacing: 1, display:"flex", alignItems:"center", gap:7 }} onClick={() => { setEditForm(null); setView("add"); }}><Icon.Plus size={16} /> MANUAL</button>
        <button className="scan-button" style={{ background:"#4a4a4a", border:"1px solid #f0c03066", color:"#f0f0f0", borderRadius:9, padding:"7px 18px", cursor:"pointer", fontSize:14, fontFamily:"monospace", letterSpacing:1, display:"flex", alignItems:"center", gap:6 }} onClick={() => setScanning(true)}><Icon.Camera size={16} /> ESCANEAR</button>
        {view==="catalog"&&!selected&&<span className="toolbar-count" style={{ fontSize:12, fontFamily:"monospace", color:"#999" }}>{results.length} disco{results.length!==1?"s":""}</span>}
        <button className="toolbar-square save-button" style={{ background:"transparent", border:"1px solid #f0c03066", color:"#d4af6a", borderRadius:9, cursor:"pointer" }}
          onClick={() => exportCatalog(records)} title="Exportar backup">
          <Icon.Save size={16} />
        </button>
        <label className="toolbar-square folder-button" style={{ background:"transparent", border:"1px solid #f0c03066", color:"#d4af6a", borderRadius:9, cursor:"pointer" }} title="Importar backup">
          <Icon.Folder size={16} />
          <input type="file" accept=".json" style={{ display:"none" }} onChange={async e => {
            const file = e.target.files[0]; if (!file) return;
            try {
              const imported = await importCatalog(file);
              if (window.confirm(`Importar ${imported.length} discos? Isso VAI SUBSTITUIR seu catálogo atual.`)) {
                showToast("Importando... aguarde");
                const fixed = await Promise.all(imported.map(async r => {
                  if (r.coverPhoto && r.coverPhoto.startsWith("http")) {
                    const b64 = await fetchAndCompressUrl(r.coverPhoto);
                    if (r.id) await saveSingleCover(r.id, b64);
                    return { ...r, coverPhoto: b64 };
                  }
                  if (r.coverPhoto && r.coverPhoto.startsWith("data:") && r.coverPhoto.length > 200000) {
                    const b64 = await compressImage(r.coverPhoto);
                    if (r.id) await saveSingleCover(r.id, b64);
                    return { ...r, coverPhoto: b64 };
                  }
                  if (r.id && r.coverPhoto) await saveSingleCover(r.id, r.coverPhoto);
                  return r;
                }));
                setRecords(fixed);
                showToast(`${fixed.length} discos importados! ✓`);
              }
            } catch(err) { showToast("Erro ao importar: " + err.message); }
            e.target.value = "";
          }} />
        </label>
        <button className="share-catalog-button" type="button" onClick={() => { setShareResult(null); setShowShareDialog(true); }} aria-label="Compartilhar catálogo" title="Compartilhar catálogo"><Icon.Share size={16} /></button>
      </div>

      {view==="catalog" && !selected && (<>
        <div style={{ display:"flex", gap:6, padding:"10px 18px", borderBottom:"1px solid #111", flexWrap:"wrap", alignItems:"center" }}>
          <button style={{ background:filterCat===null?"#f0ece4":"transparent", border:`1px solid ${filterCat===null?"#f0ece4":"#f0c03066"}`, color:filterCat===null?"#0a0a0a":"#d4af6a", borderRadius:20, padding:"5px 14px", cursor:"pointer", fontSize:12, fontFamily:"monospace" }} onClick={() => setFilterCat(null)}>Todos</button>
          {categories.map(cat => (
            <button key={cat.id} style={{ background:filterCat===cat.id?cat.color:"transparent", border:`1px solid ${filterCat===cat.id?cat.color:"#f0c03066"}`, color:filterCat===cat.id?textColorFor(cat.color):"#d4af6a", borderRadius:20, padding:"5px 14px", cursor:"pointer", fontSize:12, fontFamily:"monospace" }} onClick={() => setFilterCat(filterCat===cat.id?null:cat.id)}>{cat.name}</button>
          ))}
          <button style={{ marginLeft:"auto", background:"transparent", border:"1px solid #f0c03055", color:"#f0c030", borderRadius:20, padding:"5px 12px", cursor:"pointer", fontSize:11, fontFamily:"monospace", display:"flex", alignItems:"center", gap:5 }} onClick={() => setShowCatManager(true)}><Icon.Edit size={15} /> categorias</button>
        </div>

        <div style={{ display:"flex", gap:8, padding:"12px 18px", borderBottom:"1px solid #111", flexWrap:"wrap", alignItems:"center" }}>
          <div style={{ position:"relative", flex:1, minWidth:100 }}>
            <span style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", color:"#5EEDED", display:"flex", pointerEvents:"none" }}><Icon.Mic size={17} /></span>
            <input style={{ width:"100%", background:"#0e0e0e", border:"1px solid #2a2a2a", color:"#5EEDED", borderRadius:9, padding:"9px 12px 9px 32px", fontSize:15, fontFamily:"monospace", outline:"none", boxSizing:"border-box" }} placeholder="Cantor / Banda" value={filterArtist} onChange={e => setFilterArtist(e.target.value)} />
          </div>
          <div style={{ position:"relative", flex:1, minWidth:100 }}>
            <span style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", color:"#5EEDED", display:"flex", pointerEvents:"none" }}><Icon.Music size={17} /></span>
            <input style={{ width:"100%", background:"#0e0e0e", border:"1px solid #2a2a2a", color:"#5EEDED", borderRadius:9, padding:"9px 12px 9px 32px", fontSize:15, fontFamily:"monospace", outline:"none", boxSizing:"border-box" }} placeholder="Música" value={filterTrack} onChange={e => setFilterTrack(e.target.value)} />
          </div>
          <div style={{ display:"flex", border:"1px solid #f0c03066", borderRadius:9, overflow:"hidden" }}>
            <button style={{ background:viewMode==="grid"?"#c0392b22":"transparent", border:"none", color:viewMode==="grid"?"#ff8080":"#d4af6a", padding:"8px 14px", cursor:"pointer", display:"flex", alignItems:"center" }} onClick={() => setViewMode("grid")}><Icon.Grid size={18} /></button>
            <button style={{ background:viewMode==="list"?"#c0392b22":"transparent", border:"none", color:viewMode==="list"?"#ff8080":"#d4af6a", padding:"8px 14px", cursor:"pointer", display:"flex", alignItems:"center" }} onClick={() => setViewMode("list")}><Icon.List size={18} /></button>
          </div>
          <div style={{ position:"relative" }}>
            <button
              style={{ background: sortBy!=="cat_alpha"?"#1a3a5a":"transparent", border:`1px solid ${sortBy!=="cat_alpha"?"#5EEDED55":"#f0c03066"}`, color: sortBy!=="cat_alpha"?"#5EEDED":"#d4af6a", borderRadius:9, padding:"8px 12px", cursor:"pointer", fontSize:12, fontFamily:"monospace", whiteSpace:"nowrap" }}
              onClick={() => setShowSortMenu(s => !s)}>
              <span style={{display:"flex",alignItems:"center",gap:6}}><Icon.Sort size={15} />{sortBy==="cat_alpha"?"Ordem":sortBy==="alpha_az"?"A→Z":sortBy==="alpha_za"?"Z→A":sortBy==="year_new"?"+ Novo":"+ Antigo"}</span>
            </button>
            {showSortMenu && (
              <div style={{ position:"absolute", left:0, top:"110%", background:"#111", border:"1px solid #2a2a2a", borderRadius:12, zIndex:100, minWidth:160, overflow:"hidden", boxShadow:"0 8px 24px #000" }}>
                {[
                  ["cat_alpha","↕ Categoria + A→Z"],
                  ["alpha_az","A → Z"],
                  ["alpha_za","Z → A"],
                  ["year_new","Ano: mais novo"],
                  ["year_old","Ano: mais antigo"],
                ].map(([val, label]) => (
                  <button key={val}
                    style={{ display:"block", width:"100%", textAlign:"left", background: sortBy===val?"#c0392b22":"transparent", border:"none", borderBottom:"1px solid #1a1a1a", color: sortBy===val?"#ff8080":"#aaa", padding:"11px 16px", cursor:"pointer", fontSize:13, fontFamily:"monospace" }}
                    onClick={() => { setSortBy(val); setShowSortMenu(false); }}>
                    {sortBy===val && <Icon.Check size={12} style={{display:"inline",verticalAlign:"middle",marginRight:6}}/>}{label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {results.length===0
          ? <div style={{ textAlign:"center", padding:"60px 18px", color:"#999" }}><VinylSVG size={56}/><p style={{ marginTop:16, fontFamily:"monospace", fontSize:15 }}>Nenhum disco encontrado</p></div>
          : viewMode==="grid"
            ? <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:14, padding:16 }}>
                {results.map(r => {
                  const mt = matchedTracks(r);
                  return (
                    <div key={r.id} style={{ background:hovCard===r.id?"#141414":"#0c0c0c", border:`1px solid ${hovCard===r.id?"#2a2a2a":"#141414"}`, borderRadius:13, cursor:"pointer", overflow:"hidden", transition:"all 0.15s" }}
                      onMouseEnter={()=>setHovCard(r.id)} onMouseLeave={()=>setHovCard(null)} onClick={()=>openRecordDetails(r)}>
                      {r.coverPhoto
                        ? <img src={r.coverPhoto} alt="capa" style={{ width:"100%", aspectRatio:"1", objectFit:"cover" }} />
                        : <div style={{ width:"100%", aspectRatio:"1", background:"#111", display:"flex", alignItems:"center", justifyContent:"center" }}>{r.coverEmoji&&r.coverEmoji!=="💿"?<span style={{fontSize:48}}>{r.coverEmoji}</span>:<Icon.Vinyl size={40} color="#3a3a3a" />}</div>
                      }
                      <div style={{ padding:"12px 12px 14px" }}>
                        <div style={{ display:"flex", alignItems:"center", gap:5, marginBottom:4 }}>
                          <div style={{ fontSize:12, color:"#c0392b", fontFamily:"monospace", letterSpacing:1, textTransform:"uppercase", flex:1, minWidth:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}><Hl text={r.artist}/></div>
                          {(()=>{ const cat = categories.find(c=>c.id===r.tipo); return cat ? <span style={{ fontSize:9, background:cat.color+"22", color:cat.color, border:`1px solid ${cat.color}44`, borderRadius:9, padding:"1px 5px", fontFamily:"monospace", flexShrink:0 }}>{cat.name.toUpperCase().slice(0,7)}</span> : <UncategorizedBadge compact />; })()}
                        </div>
                        <div style={{ fontSize:16, color:"#f0ece4", lineHeight:1.3, marginBottom:6 }}><Hl text={r.album}/></div>
                        <div style={{ fontSize:12, color:"#999", fontFamily:"monospace", marginBottom:10 }}>{r.year} · {r.genre}</div>
                        <WashDot washed={r.washed} washedDate={r.washedDate} />
                        {mt.length>0 && <div style={{ marginTop:8, borderTop:"1px solid #1e1e1e", paddingTop:8 }}>
                          {mt.slice(0,3).map((t,i)=>{
                            const q=hlTerm.toLowerCase();
                            const idx=t.toLowerCase().indexOf(q);
                            const before=idx>=0?t.slice(0,idx):"";
                            const match=idx>=0?t.slice(idx,idx+q.length):"";
                            const after=idx>=0?t.slice(idx+q.length):"";
                            return <div key={i} style={{ fontSize:12, fontFamily:"monospace", color:"#aaa", padding:"3px 0", display:"flex", alignItems:"flex-start", gap:6 }}>
                              <span style={{ color:"#c0392b", flexShrink:0, display:"flex" }}><Icon.Music size={11} /></span>
                              <span>{before}<span style={{ background:"#c0392b33", color:"#ff8080", padding:"0 2px", borderRadius:2 }}>{match}</span>{after}</span>
                            </div>;
                          })}
                          {mt.length>3&&<div style={{ fontSize:11, color:"#999", fontFamily:"monospace", marginTop:2 }}>+{mt.length-3} músicas com "{filterArtist||filterTrack||query}"</div>}
                        </div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            : <div style={{ padding:"8px 16px", display:"flex", flexDirection:"column", gap:2 }}>
                {results.map(r=>{
                  const mt = matchedTracks(r);
                  const hq = hlTerm.toLowerCase();
                  return (
                    <div key={r.id}>
                      <div style={{ display:"flex", alignItems:"center", gap:14, padding:"13px 14px", background:hovCard===r.id?"#111":"transparent", borderRadius:12, cursor:"pointer", transition:"background 0.1s", borderBottom:"1px solid #111" }}
                        onMouseEnter={()=>setHovCard(r.id)} onMouseLeave={()=>setHovCard(null)} onClick={()=>openRecordDetails(r)}>
                        {r.coverPhoto
                          ? <img src={r.coverPhoto} alt="capa" style={{ width:56, height:56, objectFit:"cover", borderRadius:11, flexShrink:0 }} />
                          : <div style={{ width:56, height:56, background:"#111", borderRadius:11, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>{r.coverEmoji&&r.coverEmoji!=="💿"?<span style={{fontSize:26}}>{r.coverEmoji}</span>:<Icon.Vinyl size={24} color="#3a3a3a" />}</div>
                        }
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                            <div style={{ fontSize:14, color:"#c0392b", fontFamily:"monospace", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}><Hl text={r.artist}/></div>
                            {(()=>{ const cat = categories.find(c=>c.id===r.tipo); return cat ? <span style={{ fontSize:9, background:cat.color+"22", color:cat.color, border:`1px solid ${cat.color}44`, borderRadius:9, padding:"1px 5px", fontFamily:"monospace", flexShrink:0 }}>{cat.name.toUpperCase().slice(0,7)}</span> : <UncategorizedBadge compact />; })()}
                          </div>
                          <div style={{ fontSize:17, color:"#f0ece4", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{r.album}</div>
                          <div style={{ fontSize:12, color:"#999", fontFamily:"monospace" }}>{r.year}{r.location ? <span style={{ color:"#5EEDED", marginLeft:8, display:"inline-flex", alignItems:"center", gap:4 }}><Icon.Pin size={11} /> {r.location}</span> : ""}</div>
                        </div>
                        <WashDot washed={r.washed} washedDate={r.washedDate} />
                      </div>
                      {mt.length>0 && (
                        <div style={{ padding:"4px 14px 10px 80px", borderBottom:"1px solid #0e0e0e" }}>
                          {mt.slice(0,2).map((t,i)=>{
                            const idx=t.toLowerCase().indexOf(hq);
                            const before=idx>=0?t.slice(0,idx):"";
                            const match=idx>=0?t.slice(idx,idx+hq.length):"";
                            const after=idx>=0?t.slice(idx+hq.length):"";
                            return <div key={i} style={{ fontSize:12, fontFamily:"monospace", color:"#aaa", display:"flex", alignItems:"flex-start", gap:6 }}>
                              <span style={{ color:"#c0392b", flexShrink:0, display:"flex" }}><Icon.Music size={11} /></span>
                              <span>{before}<span style={{ background:"#c0392b33", color:"#ff8080", padding:"0 2px", borderRadius:2 }}>{match}</span>{after}</span>
                            </div>;
                          })}
                          {mt.length>2&&<div style={{ fontSize:11, color:"#999", fontFamily:"monospace" }}>+{mt.length-2} músicas{filterArtist.trim()&&!filterTrack.trim()&&!query.trim()?` com "${filterArtist}"`:""}</div>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
        }

        {showTopBtn && (
          <button
            onClick={scrollToTop}
            style={{ position: "fixed", bottom: 20, left: "50%", transform: "translateX(-50%)", background: "#f0c030", border: "none", color: "#111", borderRadius: 20, padding: "10px 24px", fontSize: 13, fontFamily: "monospace", fontWeight: "bold", cursor: "pointer", boxShadow: "0 4px 16px rgba(0,0,0,0.6)", zIndex: 400 }}>
            ▲ TOPO
          </button>
        )}
      </>)}

      {view==="detail" && selected && (
        <div style={{ padding:18, maxWidth:680 }}>
          <div style={{ display:"flex", gap:10, marginBottom:20, alignItems:"center" }}>
            <button style={{ background:"#f0c030", border:"1px solid #f0c030", color:"#111", borderRadius:9, padding:"8px 16px", cursor:"pointer", fontSize:14, fontFamily:"monospace", fontWeight:"bold" }} onClick={returnToCatalog}>← VOLTAR</button>
            <button style={{ background:"#f0c03011", border:"1px solid #f0c03088", color:"#f0c030", borderRadius:9, padding:"8px 18px", cursor:"pointer", fontSize:14, fontFamily:"monospace", display:"flex", alignItems:"center", gap:6, marginLeft:"auto" }}
              onClick={() => { setEditForm({ ...selected, tracks: selected.tracks.join("\n") }); setView("edit"); }}>
              <Icon.Edit size={16} /> Editar disco
            </button>
          </div>

          <div style={{ display:"flex", gap:18, marginBottom:22, alignItems:"flex-start" }}>
            {selected.coverPhoto
              ? <img src={selected.coverPhoto} alt="capa" style={{ width:120, height:120, objectFit:"cover", borderRadius:13, flexShrink:0 }} />
              : <div style={{ width:120, height:120, background:"#111", borderRadius:13, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>{selected.coverEmoji&&selected.coverEmoji!=="💿"?<span style={{fontSize:50}}>{selected.coverEmoji}</span>:<Icon.Vinyl size={50} color="#3a3a3a" />}</div>
            }
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:13, color:"#c0392b", fontFamily:"monospace", letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>{selected.artist}</div>
              <h2 style={{ margin:"0 0 6px", fontSize:24, fontWeight:"normal", lineHeight:1.2 }}>{selected.album}</h2>
              <div style={{ fontSize:14, color:"#999", fontFamily:"monospace", marginBottom:14 }}>{selected.year} · {selected.label} · {selected.genre}</div>
              <WashBadge washed={selected.washed} washedDate={selected.washedDate} />
              {selected.scratches && <div style={{ marginTop:10 }}><span style={{ fontSize:14, background:"#c0392b14", color:"#ff8080", border:"1px solid #c0392b55", borderRadius:9, padding:"4px 11px", fontFamily:"monospace", display:"inline-flex", alignItems:"center", gap:6 }}><Icon.Warning size={15} /> Tem riscos</span></div>}
              <div style={{ marginTop:10, display:"flex", gap:8, flexWrap:"wrap" }}>
                {(()=>{ const cat = categories.find(c=>c.id===selected.tipo); return cat ? <span style={{ fontSize:12, background:cat.color+"22", color:cat.color, border:`1px solid ${cat.color}44`, borderRadius:9, padding:"3px 10px", fontFamily:"monospace" }}>{cat.name}</span> : <UncategorizedBadge />; })()}
              </div>
              {selected.location && (
                <div style={{ marginTop:10, marginBottom:4, display:"flex", alignItems:"center", gap:8 }}>
                  <span style={{ fontSize:14, color:"#5EEDED", fontFamily:"monospace", background:"#5EEDED11", border:"1px solid #5EEDED33", borderRadius:11, padding:"4px 12px", display:"inline-flex", alignItems:"center", gap:7 }}><Icon.Pin size={14} /> {selected.location}</span>
                </div>
              )}
              <div style={{ marginTop:14, display:"flex", gap:10, flexWrap:"wrap" }}>
                <button style={{ background:"#e74c3c11", border:"1px solid #e74c3c33", color:"#e74c3c", borderRadius:9, padding:"9px 18px", cursor:"pointer", fontSize:14, fontFamily:"monospace", display:"flex", alignItems:"center", gap:6 }} onClick={()=>deleteRecord(selected.id)}><Icon.Trash size={16} /> Remover disco</button>
              </div>
            </div>
          </div>

          <div style={{ fontSize:13, fontFamily:"monospace", color:"#999", letterSpacing:1, marginBottom:8 }}>FAIXAS — {selected.tracks.length} <span style={{ color:"#999", fontSize:11 }}>▶ toque para ouvir 30s</span></div>
          <div style={{ background:"#0c0c0c", border:"1px solid #141414", borderRadius:12, padding:"6px 0" }}>
            {getTrackEntries(selected.tracks).map(({ text:t, index:i, key:trackKey })=>{
              const q = filterTrack||query;
              const m = q && t.toLowerCase().includes(q.toLowerCase());
              const isPlaying = playing === t;
              const isLoading = loading === t;
              const isScratched = selected.scratches && Array.isArray(selected.scratchedTrackKeys) && selected.scratchedTrackKeys.includes(trackKey);
              return (
                <div key={trackKey} style={{ padding:"8px 14px", fontSize:14, fontFamily:"monospace", color:isScratched?"#ff8080":m?"#ff8080":isPlaying?"#5EEDED":"#f0ece4", background:isPlaying?"#5EEDED0d":m?"#c0392b0c":"transparent", borderLeft:`3px solid ${m?"#c0392b":isPlaying?"#5EEDED":"transparent"}`, display:"flex", alignItems:"center", gap:10 }}>
                  <span style={{ color:"#999", flexShrink:0, fontSize:12, minWidth:20 }}>{String(i+1).padStart(2,"0")}</span>
                  <span style={{ flex:1, lineHeight:1.3 }}>{t}</span>
                  <button
                    onClick={() => searchAndPlay(t, selected, i + 1)}
                    title={isPlaying?"Pausar":"Ouvir prévia de 30s"}
                    style={{ background:isPlaying?"#5EEDED22":"#111", border:`1px solid ${isPlaying?"#5EEDED66":"#f0c03066"}`, borderRadius:"50%", width:28, height:28, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, color:isPlaying?"#5EEDED":"#d4af6a", transition:"all 0.15s" }}>
                    {isLoading ? <div style={{ width:12, height:12, borderRadius:"50%", border:"2px solid #5EEDED33", borderTop:"2px solid #5EEDED", animation:"spin 0.7s linear infinite" }}/> : isPlaying ? <Icon.Pause size={12} /> : <Icon.Play size={12} />}
                  </button>
                </div>
              );
            })}
          </div>
          {playing && (
            <div style={{ marginTop:10, display:"flex", alignItems:"center", gap:10, padding:"10px 14px", background:"#5EEDED11", border:"1px solid #5EEDED33", borderRadius:12 }}>
              <Icon.Music size={18} color="#5EEDED" />
              <span style={{ fontSize:12, fontFamily:"monospace", color:"#5EEDED", flex:1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{playing}</span>
              <button onClick={stop} style={{ background:"transparent", border:"1px solid #5EEDED44", color:"#5EEDED", borderRadius:9, padding:"4px 12px", cursor:"pointer", fontSize:12, fontFamily:"monospace", display:"flex", alignItems:"center", gap:6 }}><Icon.Pause size={11} /> parar</button>
            </div>
          )}

          <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#111", borderTop: "1px solid #222", padding: "10px 14px", display: "flex", gap: 8, zIndex: 300, boxSizing: "border-box", alignItems: "center" }}>
            <button
              onClick={returnToCatalog}
              style={{ background: "#f0c030", border: "none", color: "#111", borderRadius: 8, padding: "10px 18px", fontSize: 13, fontFamily: "monospace", fontWeight: "bold", cursor: "pointer", flex: 1 }}>
              ← Voltar ao Catálogo
            </button>
            <button
              onClick={() => { setEditForm({ ...selected, tracks: selected.tracks.join("\n") }); setView("edit"); }}
              style={{ background: "#f0c03011", border: "1px solid #f0c03088", color: "#f0c030", borderRadius: 8, padding: "10px 18px", fontSize: 13, fontFamily: "monospace", fontWeight: "bold", cursor: "pointer", flex: 1 }}>
              Editar Disco
            </button>
          </div>
        </div>
      )}

      {showCatManager && (
        <div style={{ position:"fixed", inset:0, background:"#000000cc", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
          <div style={{ background:"#0e0e0e", border:"1px solid #222", borderRadius:14, padding:24, width:"100%", maxWidth:420, maxHeight:"80vh", overflowY:"auto" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
              <h3 style={{ fontWeight:"normal", fontSize:16, letterSpacing:2, textTransform:"uppercase", color:"#f0ece4", margin:0 }}>Gerenciar Categorias</h3>
              <button style={{ background:"#f0c030", border:"1px solid #f0c030", color:"#111", borderRadius:9, padding:"5px 12px", cursor:"pointer", fontSize:12, fontFamily:"monospace", fontWeight:"bold" }} onClick={() => setShowCatManager(false)}>X Fechar</button>
            </div>
            <p style={{ fontSize:12, fontFamily:"monospace", color:"#999", marginBottom:16, lineHeight:1.6 }}>
              Toque no quadrado colorido para mudar a cor. Toque no nome para renomear.
            </p>
            {categories.map((cat, idx) => (
              <div key={cat.id} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                <input type="color" value={cat.color}
                  onChange={e => setCategories(prev => prev.map((c,i) => i===idx ? {...c, color:e.target.value} : c))}
                  style={{ width:36, height:36, border:"none", background:"none", cursor:"pointer", borderRadius:11, flexShrink:0, padding:2 }}
                />
                <input
                  style={{ flex:1, background:"#111", border:"1px solid #2a2a2a", borderRadius:11, padding:"10px 12px", color:"#f0ece4", fontSize:15, fontFamily:"monospace", outline:"none" }}
                  value={cat.name}
                  onChange={e => setCategories(prev => prev.map((c,i) => i===idx ? {...c, name:e.target.value} : c))}
                />
                <button
                  style={{ background:"transparent", border:"1px solid #e74c3c44", color:"#e74c3c", borderRadius:11, padding:"8px 12px", cursor:"pointer", fontSize:14, flexShrink:0 }}
                  onClick={() => deleteCategory(cat)}>Delete</button>
              </div>
            ))}
            <button
              style={{ width:"100%", marginTop:12, background:"transparent", border:"1px solid #f0c030", color:"#f0c030", borderRadius:11, padding:"12px", cursor:"pointer", fontSize:14, fontFamily:"monospace", fontWeight:"bold" }}
              onClick={() => {
                const name = prompt("Nome da nova categoria:");
                if (!name || !name.trim()) return;
                setCategories(prev => [...prev, { id:"cat_"+Date.now(), name:name.trim(), color:"#3498db" }]);
              }}>
              + Adicionar nova categoria
            </button>
          </div>
        </div>
      )}

      {view==="add" && (
        <RecordForm
          initial={editForm || EMPTY_FORM}
          title="Adicionar disco"
          onSave={addRecord}
          onCancel={() => setView("catalog")}
          categories={categories}
        />
      )}

      {view==="edit" && selected && editForm && (
        <RecordForm
          initial={editForm}
          title="Editar disco"
          onSave={(data) => updateRecord({ ...selected, ...data })}
          onCancel={() => setView("detail")}
          categories={categories}
        />
      )}
    </div>
  );
}
