/* NSCT 2027 Preparation Suite — HEC 6-Degree Exam Workbench
   2,164 Section I Common Core MCQs + 360 Section II Domain Core MCQs (2,524 Total)
   Full localStorage persistence (progress, streaks, active-test auto-resume, JSON export/import),
   hash URL routing for GitHub Pages, and zero-overflow responsive Grid/Flexbox UX */

(function () {
  "use strict";

  const STORAGE_KEY = "nsct_2027_hec_workbench_v2";
  const SESSION_KEY = "nsct_2027_active_session_v2";

  // Safe localStorage wrapper (gracefully falls back to memory in private/restricted browsers)
  const memoryStore = {};
  const safeStorage = {
    get(key) {
      try { return window.localStorage.getItem(key); } catch (_) { return memoryStore[key] || null; }
    },
    set(key, val) {
      memoryStore[key] = val;
      try { window.localStorage.setItem(key, val); return true; } catch (_) { return false; }
    },
    remove(key) {
      delete memoryStore[key];
      try { window.localStorage.removeItem(key); } catch (_) {}
    },
  };

  // Unified 16px Lucide-style inline SVG icons (stroke-width 1.5, inherits currentColor)
  const ICONS = {
    menu: '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
    bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    bookmarkFilled: '<path fill="currentColor" d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    xCircle: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
    arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    video: '<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
  };

  function icon(name) {
    return `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  }

  // Global Data References
  const COMMON_BANK = window.NSCT_BANK || { subjects: [], questions: [] };
  const DOMAIN_DATA = window.NSCT_DOMAIN_TRACKS || { tracks: [], questions: [] };
  const MASTER_RESOURCES = window.NSCT_RESOURCES || [];
  const PART_B = window.NSCT_PART_B || {};

  // Build Unified Index across Section I (Common Core) and Section II (6 Degree Tracks)
  const SUBJECT_MAP = {};
  const SUBTOPIC_MAP = {};
  const TRACK_MAP = {};
  const COURSE_MAP = {};
  const QUESTION_MAP = {};
  const QUESTIONS_BY_SUBJECT = {};
  const QUESTIONS_BY_SUBTOPIC = {};
  const QUESTIONS_BY_TRACK = {};
  const QUESTIONS_BY_COURSE = {};
  const ALL_QUESTIONS = [];

  COMMON_BANK.subjects.forEach((s) => {
    SUBJECT_MAP[s.id] = s;
    QUESTIONS_BY_SUBJECT[s.id] = [];
    (s.subtopics || []).forEach((st) => {
      SUBTOPIC_MAP[st.id] = {
        ...st,
        section: "common",
        subjectId: s.id,
        subjectName: s.name,
        subjectShort: s.short,
      };
      QUESTIONS_BY_SUBTOPIC[st.id] = [];
    });
  });

  COMMON_BANK.questions.forEach((rawQ) => {
    const q = {
      ...rawQ,
      section: "common",
      sectionLabel: "Section I · Common Core",
      trackId: "common",
      groupTitle: SUBJECT_MAP[rawQ.subjectId] ? SUBJECT_MAP[rawQ.subjectId].short : rawQ.subjectId,
    };
    QUESTION_MAP[q.id] = q;
    ALL_QUESTIONS.push(q);
    if (QUESTIONS_BY_SUBJECT[q.subjectId]) QUESTIONS_BY_SUBJECT[q.subjectId].push(q);
    if (QUESTIONS_BY_SUBTOPIC[q.subtopicId]) QUESTIONS_BY_SUBTOPIC[q.subtopicId].push(q);
  });

  (DOMAIN_DATA.tracks || []).forEach((t) => {
    TRACK_MAP[t.trackId] = t;
    QUESTIONS_BY_TRACK[t.trackId] = [];
    (t.courses || []).forEach((c) => {
      COURSE_MAP[c.id] = {
        ...c,
        section: "domain",
        trackId: t.trackId,
        trackCode: t.code,
        trackName: t.name,
      };
      QUESTIONS_BY_COURSE[c.id] = [];
    });
  });

  (DOMAIN_DATA.questions || []).forEach((rawQ) => {
    const t = TRACK_MAP[rawQ.trackId];
    const c = COURSE_MAP[rawQ.courseId];
    const q = {
      ...rawQ,
      section: "domain",
      sectionLabel: `Section II · ${t ? t.code : rawQ.trackId.toUpperCase()} Domain`,
      subjectId: rawQ.courseId,
      subtopicId: rawQ.courseId,
      subtopicNum: c ? c.num : 1,
      subtopicTitle: c ? c.title : "",
      groupTitle: c ? `${t.code} · ${c.title}` : rawQ.courseId,
    };
    QUESTION_MAP[q.id] = q;
    ALL_QUESTIONS.push(q);
    if (QUESTIONS_BY_TRACK[q.trackId]) QUESTIONS_BY_TRACK[q.trackId].push(q);
    if (QUESTIONS_BY_COURSE[q.courseId]) QUESTIONS_BY_COURSE[q.courseId].push(q);
  });

  // Official HEC NSCT 2027 Section I Framework: 10 Equal 10% Common Computing Core Courses (75 MCQs in Part A Mock)
  // Problem Solving (file_01) & Web Development (file_06) remain available as Bonus Skill Drills!
  const HEC_2027_CORE_COURSES = [
    {
      id: "core_pf", num: "01", short: "Programming Fundamentals", name: "Programming Fundamentals (PF)",
      mockCount: 8, sourceFile: "file_02",
      subtopicIds: [
        "file_02_s01", "file_02_s02", "file_02_s03", "file_02_s04", "file_02_s05",
        "file_02_s06", "file_02_s07", "file_02_s08", "file_02_s10", "file_02_s15",
        "file_01_s04", "file_01_s10", "file_01_s12"
      ],
    },
    {
      id: "core_oop", num: "02", short: "Object-Oriented Programming", name: "Object-Oriented Programming (OOP)",
      mockCount: 8, sourceFile: "file_02",
      subtopicIds: ["file_02_s09", "file_02_s11", "file_02_s12", "file_02_s13", "file_02_s14", "file_02_s16"],
    },
    {
      id: "core_ds", num: "03", short: "Data Structures", name: "Data Structures (DS)",
      mockCount: 8, sourceFile: "file_03",
      subtopicIds: ["file_03_s02", "file_03_s03", "file_03_s06", "file_03_s07", "file_03_s10"],
    },
    {
      id: "core_aoa", num: "04", short: "Analysis of Algorithms", name: "Analysis of Algorithms (AoA)",
      mockCount: 8, sourceFile: "file_03",
      subtopicIds: [
        "file_03_s01", "file_03_s04", "file_03_s05", "file_03_s08", "file_03_s09",
        "file_03_s11", "file_03_s12", "file_01_s08", "file_01_s11"
      ],
    },
    {
      id: "core_dbms", num: "05", short: "Database Systems", name: "Database Systems (DBMS)",
      mockCount: 8, sourceFile: "file_04", subjectId: "file_04",
    },
    {
      id: "core_se", num: "06", short: "Software Engineering", name: "Software Engineering (SE)",
      mockCount: 7, sourceFile: "file_05", subjectId: "file_05",
    },
    {
      id: "core_cn", num: "07", short: "Computer Networks", name: "Computer Networks (CN)",
      mockCount: 7, sourceFile: "file_07", subjectId: "file_07",
    },
    {
      id: "core_ai", num: "08", short: "Artificial Intelligence", name: "Artificial Intelligence (AI)",
      mockCount: 7, sourceFile: "file_08", subjectId: "file_08",
    },
    {
      id: "core_os", num: "09", short: "Operating Systems", name: "Operating Systems (OS)",
      mockCount: 7, sourceFile: "file_09", subjectId: "file_09",
    },
    {
      id: "core_is", num: "10", short: "Information Security", name: "Information Security (InfoSec)",
      mockCount: 7, sourceFile: "file_10", subjectId: "file_10",
    },
  ];

  const HEC_2027_CORE_MAP = {};
  const QUESTIONS_BY_CORE2027 = {};
  HEC_2027_CORE_COURSES.forEach((c) => {
    HEC_2027_CORE_MAP[c.id] = c;
    if (c.subjectId) {
      QUESTIONS_BY_CORE2027[c.id] = (QUESTIONS_BY_SUBJECT[c.subjectId] || []).slice();
    } else {
      const list = [];
      (c.subtopicIds || []).forEach((stid) => {
        (QUESTIONS_BY_SUBTOPIC[stid] || []).forEach((q) => list.push(q));
      });
      QUESTIONS_BY_CORE2027[c.id] = list;
    }
    // Tag questions with their primary HEC 2027 Section I course for analytics
    QUESTIONS_BY_CORE2027[c.id].forEach((q) => {
      if (!q.hec2027Id) {
        q.hec2027Id = c.id;
        q.hec2027Label = `${c.num}. ${c.short}`;
      }
    });
  });

  const BONUS_DRILL_SUBJECT_IDS = ["file_01", "file_06"];

  // Classic 2026 Section I 75-Question Proportions (sum = 75) — preserved for 2026 Mode toggle
  const HEC_2026_COMMON_75_WEIGHTS = {
    file_01: 15, // Problem Solving (20%)
    file_02: 8,  // Programming PF+OOP (10%)
    file_03: 8,  // DSA (10%)
    file_04: 7,  // Databases (10%)
    file_05: 7,  // Software Engineering (10%)
    file_06: 7,  // Web Development (10%)
    file_07: 7,  // Computer Networks & Cloud (10%)
    file_08: 7,  // AI/ML & Data Analytics (10%)
    file_09: 5,  // Operating Systems (5%)
    file_10: 4,  // Cyber Security (5%)
  };

  function todayDateKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function yesterdayDateKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  // Persistent Progress State
  function defaultProgress() {
    return {
      activeTrack: TRACK_MAP.bscs ? "bscs" : (DOMAIN_DATA.tracks[0] ? DOMAIN_DATA.tracks[0].trackId : "bscs"),
      syllabusMode: "2027", // "2027" (10 equal 10% core courses) | "2026" (classic 20/10/5 weights)
      qStats: {},
      history: [],
      partBDrafts: {},
      partBRubric: {},
      daily: { lastDate: null, todayCount: 0, streak: 0 },
    };
  }

  function loadProgress() {
    try {
      const raw = safeStorage.get(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const base = defaultProgress();
        return {
          activeTrack: parsed.activeTrack && TRACK_MAP[parsed.activeTrack] ? parsed.activeTrack : base.activeTrack,
          syllabusMode: parsed.syllabusMode === "2026" ? "2026" : "2027",
          qStats: parsed.qStats || {},
          history: Array.isArray(parsed.history) ? parsed.history : [],
          partBDrafts: parsed.partBDrafts || {},
          partBRubric: parsed.partBRubric || {},
          daily: parsed.daily || base.daily,
        };
      }
    } catch (_) {}
    return defaultProgress();
  }

  let PROGRESS = loadProgress();
  function saveProgress() {
    safeStorage.set(STORAGE_KEY, JSON.stringify(PROGRESS));
  }

  function bumpDailyActivity(count = 1) {
    const today = todayDateKey();
    const yest = yesterdayDateKey();
    const d = PROGRESS.daily || { lastDate: null, todayCount: 0, streak: 0 };
    if (d.lastDate === today) {
      d.todayCount += count;
    } else if (d.lastDate === yest) {
      d.streak = (d.streak || 0) + 1;
      d.todayCount = count;
      d.lastDate = today;
    } else {
      d.streak = 1;
      d.todayCount = count;
      d.lastDate = today;
    }
    PROGRESS.daily = d;
  }

  function getDailyStats() {
    const d = PROGRESS.daily || { lastDate: null, todayCount: 0, streak: 0 };
    const today = todayDateKey();
    const yest = yesterdayDateKey();
    const todayCount = d.lastDate === today ? d.todayCount : 0;
    const streak = (d.lastDate === today || d.lastDate === yest) ? (d.streak || 0) : 0;
    return { todayCount, streak };
  }

  // Active Quiz Session Auto-Save & Resume in localStorage
  function saveActiveSession(qz) {
    if (!qz || qz.submitted) {
      safeStorage.remove(SESSION_KEY);
      return;
    }
    try {
      const compact = {
        title: qz.title,
        subtitle: qz.subtitle,
        mode: qz.mode,
        index: qz.index,
        timeLimitSec: qz.timeLimitSec,
        remainingSec: qz.remainingSec,
        elapsedSec: qz.elapsedSec,
        savedAt: Date.now(),
        items: qz.items.map((it) => ({
          id: it.q.id,
          order: it.order || ["A", "B", "C", "D"],
          selected: it.selected,
          flagged: it.flagged,
        })),
      };
      safeStorage.set(SESSION_KEY, JSON.stringify(compact));
    } catch (_) {}
  }

  function loadSavedSession() {
    try {
      const raw = safeStorage.get(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.items) || !parsed.items.length) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function clearSavedSession() {
    safeStorage.remove(SESSION_KEY);
  }

  function getActiveTrack() {
    return TRACK_MAP[PROGRESS.activeTrack] || DOMAIN_DATA.tracks[0];
  }

  function setActiveTrack(trackId) {
    if (!TRACK_MAP[trackId]) return;
    PROGRESS.activeTrack = trackId;
    saveProgress();
    syncTrackSelectors();
  }

  function getSyllabusMode() {
    return PROGRESS.syllabusMode === "2026" ? "2026" : "2027";
  }

  function setSyllabusMode(mode) {
    PROGRESS.syllabusMode = mode === "2026" ? "2026" : "2027";
    saveProgress();
  }

  function getQStat(qid) {
    return PROGRESS.qStats[qid] || { attempts: 0, correct: 0, lastCorrect: null, bookmarked: false };
  }

  function recordAnswerStat(qid, isCorrect) {
    const st = getQStat(qid);
    st.attempts += 1;
    if (isCorrect) st.correct += 1;
    st.lastCorrect = isCorrect;
    PROGRESS.qStats[qid] = st;
    bumpDailyActivity(1);
    saveProgress();
  }

  function toggleBookmark(qid) {
    const st = getQStat(qid);
    st.bookmarked = !st.bookmarked;
    PROGRESS.qStats[qid] = st;
    saveProgress();
    return st.bookmarked;
  }

  // UI State
  const APP = {
    view: "dashboard",
    selectedSubjectId: COMMON_BANK.subjects[0] ? COMMON_BANK.subjects[0].id : null,
    quiz: null,
    mobilePaletteOpen: false,
    paletteFilter: "all", // 'all' | 'unanswered' | 'flagged'
    lastResult: null,
    reviewFilter: "all",
    bankSearch: "",
    bankSection: "all",
    bankFilterId: "all",
    bankStatus: "all",
    bankShowAnswers: false,
    bankPage: 1,
    resTab: "master",
    resSubject: "all",
    resCat: "all",
    resSearch: "",
    partBDrillId: "drill_1",
    partBTab: "blueprint",
    partBTimerSec: 30 * 60,
    partBTimerRunning: false,
    partBTimerHandle: null,
  };

  // DOM References
  const $main = document.getElementById("main-content");
  const $toast = document.getElementById("toast");
  const $modalBackdrop = document.getElementById("modal-backdrop");
  const $modalTitle = document.getElementById("modal-title");
  const $modalBody = document.getElementById("modal-body");
  const $trackSelect = document.getElementById("global-track-select");
  const $brandTrackMeta = document.getElementById("brand-track-meta");
  const $mobileNav = document.getElementById("mobile-nav");
  const $mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const $importInput = document.getElementById("progress-import-input");
  let toastTimer = null;

  // Populate static button & mobile bottom tabbar icons
  document.getElementById("modal-close").innerHTML = icon("x");
  $mobileMenuBtn.innerHTML = icon("menu");
  document.querySelectorAll(".tabbar-btn[data-tab-icon]").forEach((btn) => {
    const span = btn.querySelector(".tabbar-icon");
    if (span) span.innerHTML = icon(btn.dataset.tabIcon);
  });

  function showToast(msg) {
    $toast.textContent = msg;
    $toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $toast.classList.add("hidden"), 2500);
  }

  function openModal(title, html) {
    $modalTitle.textContent = title;
    $modalBody.innerHTML = html;
    $modalBackdrop.classList.remove("hidden");
  }

  function closeModal() {
    $modalBackdrop.classList.add("hidden");
  }

  document.getElementById("modal-close").addEventListener("click", closeModal);
  $modalBackdrop.addEventListener("click", (e) => {
    if (e.target === $modalBackdrop) closeModal();
  });

  $mobileMenuBtn.addEventListener("click", () => {
    const isHidden = $mobileNav.classList.toggle("hidden");
    $mobileMenuBtn.setAttribute("aria-expanded", String(!isHidden));
  });

  // Auto-close mobile overflow drawer if viewport widens to desktop
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 769 && !$mobileNav.classList.contains("hidden")) {
      $mobileNav.classList.add("hidden");
      $mobileMenuBtn.setAttribute("aria-expanded", "false");
    }
  });

  // JSON Backup Import Handler
  $importInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || typeof parsed !== "object" || (!parsed.qStats && !parsed.history)) {
          showToast("Invalid NSCT backup JSON file");
          return;
        }
        PROGRESS = {
          activeTrack: parsed.activeTrack && TRACK_MAP[parsed.activeTrack] ? parsed.activeTrack : PROGRESS.activeTrack,
          syllabusMode: parsed.syllabusMode === "2026" ? "2026" : (PROGRESS.syllabusMode || "2027"),
          qStats: parsed.qStats || {},
          history: Array.isArray(parsed.history) ? parsed.history : [],
          partBDrafts: parsed.partBDrafts || PROGRESS.partBDrafts,
          partBRubric: parsed.partBRubric || PROGRESS.partBRubric,
          daily: parsed.daily || PROGRESS.daily,
        };
        saveProgress();
        syncTrackSelectors();
        render();
        showToast("Progress backup imported successfully");
      } catch (_) {
        showToast("Could not parse backup file");
      } finally {
        $importInput.value = "";
      }
    };
    reader.readAsText(file);
  });

  // Single Unified Track Selector (shared cleanly across desktop and mobile — no duplicate DOM select)
  function initTrackSelectors() {
    const optionsHtml = (DOMAIN_DATA.tracks || [])
      .map((t) => `<option value="${t.trackId}">${t.code} · ${escapeHtml(t.short)}</option>`)
      .join("");
    $trackSelect.innerHTML = optionsHtml;
    syncTrackSelectors();

    $trackSelect.addEventListener("change", () => {
      setActiveTrack($trackSelect.value);
      const t = getActiveTrack();
      showToast(`Active degree track: ${t.name}`);
      $mobileNav.classList.add("hidden");
      if (APP.view !== "quiz") render();
    });
  }

  function syncTrackSelectors() {
    const t = getActiveTrack();
    if (!t) return;
    $trackSelect.value = t.trackId;
    $brandTrackMeta.textContent = `${t.code} · ${ALL_QUESTIONS.length.toLocaleString()} MCQs`;
  }

  // Formatting Helpers
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatInline(text) {
    let s = escapeHtml(text);
    s = s.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    return s;
  }

  function renderRichText(text) {
    if (!text) return "";
    const parts = String(text).split(/```(?:\w+)?\n?([\s\S]*?)```/g);
    let html = "";
    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 1) {
        html += `<div class="code-block-wrap"><pre class="code-block"><code>${escapeHtml(parts[i].replace(/\n$/, ""))}</code></pre></div>`;
      } else {
        const paras = parts[i].split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
        paras.forEach((p) => {
          html += `<p>${formatInline(p).replace(/\n/g, "<br/>")}</p>`;
        });
      }
    }
    return html;
  }

  function formatDuration(sec) {
    sec = Math.max(0, Math.floor(sec));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function isPositionDependent(q) {
    const phrases = [
      "all of the above", "none of the above", "both a and b", "both a & b",
      "a and b", "a and c", "b and c", "all of these", "none of these",
      "options a and b", "option a", "option b", "option c"
    ];
    for (const k of ["A", "B", "C", "D"]) {
      const low = (q.options[k] || "").toLowerCase();
      if (phrases.some((p) => low.includes(p))) return true;
    }
    return false;
  }

  function buildItemWithOrder(q, order) {
    const letters = ["A", "B", "C", "D"];
    const displayOptions = {};
    let displayAnswer = q.answer;
    letters.forEach((dispKey, idx) => {
      const origKey = order[idx];
      displayOptions[dispKey] = q.options[origKey];
      if (origKey === q.answer) displayAnswer = dispKey;
    });
    return {
      q,
      order,
      options: displayOptions,
      answer: displayAnswer,
      selected: null,
      flagged: false,
    };
  }

  function prepareQuestionItem(q, shouldShuffleOpts) {
    const letters = ["A", "B", "C", "D"];
    const order = (shouldShuffleOpts && !isPositionDependent(q)) ? shuffleArray(letters) : letters.slice();
    return buildItemWithOrder(q, order);
  }

  // Hash URL Routing (GitHub Pages Friendly)
  const VALID_VIEWS = ["dashboard", "tracks", "subjects", "builder", "bank", "partb", "resources"];
  function setActiveNav(view) {
    document.querySelectorAll(".nav-btn, .tabbar-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === view);
    });
    document.body.classList.toggle("in-quiz", view === "quiz");
  }

  function navigate(view, updateHash = true) {
    if (APP.view === "quiz" && APP.quiz && !APP.quiz.submitted && view !== "quiz") {
      // Auto-saved in localStorage so user can safely leave and resume later!
      saveActiveSession(APP.quiz);
      stopQuizTimer();
      APP.quiz = null;
      showToast("Progress saved — resume anytime from Overview");
    }
    APP.view = view;
    $mobileNav.classList.add("hidden");
    setActiveNav(view);
    if (updateHash && VALID_VIEWS.includes(view)) {
      const targetHash = view === "dashboard" ? "#overview" : `#${view}`;
      if (window.location.hash !== targetHash) {
        try { window.history.pushState(null, "", targetHash); } catch (_) {}
      }
    }
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  window.addEventListener("hashchange", () => {
    const h = (window.location.hash || "").replace(/^#/, "");
    const mapped = h === "overview" || h === "" ? "dashboard" : h;
    if (VALID_VIEWS.includes(mapped) && mapped !== APP.view) {
      navigate(mapped, false);
    }
  });

  document.getElementById("nav-brand").addEventListener("click", () => navigate("dashboard"));
  document.querySelectorAll(".nav-btn, .tabbar-btn").forEach((btn) => {
    btn.addEventListener("click", () => navigate(btn.dataset.view));
  });

  // Statistics Computation
  function computePoolStats(list) {
    let attempted = 0, mastered = 0, wrong = 0, bookmarked = 0;
    let totalAttempts = 0, totalCorrect = 0;
    list.forEach((q) => {
      const st = PROGRESS.qStats[q.id];
      if (!st) return;
      if (st.bookmarked) bookmarked++;
      if (st.attempts > 0) {
        attempted++;
        totalAttempts += st.attempts;
        totalCorrect += st.correct;
        if (st.lastCorrect === true) mastered++;
        else if (st.lastCorrect === false) wrong++;
      }
    });
    const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
    const pct = list.length ? Math.round((mastered / list.length) * 100) : 0;
    return { total: list.length, attempted, mastered, wrong, bookmarked, accuracy, pct };
  }

  function getTrackRelevantQuestions(trackId) {
    return COMMON_BANK.questions.map((q) => QUESTION_MAP[q.id]).concat(QUESTIONS_BY_TRACK[trackId] || []);
  }

  // ==================== QUIZ ENGINE ====================

  function stopQuizTimer() {
    if (APP.quiz && APP.quiz.timerHandle) {
      clearInterval(APP.quiz.timerHandle);
      APP.quiz.timerHandle = null;
    }
  }

  function attachQuizTimer() {
    if (!APP.quiz) return;
    APP.quiz.timerHandle = setInterval(() => {
      if (!APP.quiz || APP.quiz.submitted) return;
      APP.quiz.elapsedSec += 1;
      if (APP.quiz.elapsedSec % 5 === 0) saveActiveSession(APP.quiz);
      if (APP.quiz.timeLimitSec > 0) {
        APP.quiz.remainingSec = Math.max(0, APP.quiz.timeLimitSec - APP.quiz.elapsedSec);
        const pill = document.getElementById("quiz-timer-text");
        const wrap = document.getElementById("quiz-timer-pill");
        if (pill) pill.textContent = formatDuration(APP.quiz.remainingSec);
        if (wrap) wrap.classList.toggle("warning", APP.quiz.remainingSec <= 300);
        if (APP.quiz.remainingSec === 0) {
          showToast("Time expired — submitting your exam");
          submitQuiz(true);
        }
      } else {
        const pill = document.getElementById("quiz-timer-text");
        if (pill) pill.textContent = formatDuration(APP.quiz.elapsedSec);
      }
    }, 1000);
  }

  function startQuiz({ title, subtitle, questions, mode = "practice", timeLimitMin = 0, shuffleQuestions = true, shuffleOptions = true }) {
    if (!questions || questions.length === 0) {
      showToast("No questions match your selection");
      return;
    }
    stopQuizTimer();
    const list = shuffleQuestions ? shuffleArray(questions) : questions.slice();
    const items = list.map((q) => prepareQuestionItem(q, shuffleOptions));

    APP.quiz = {
      title,
      subtitle: subtitle || `${items.length} MCQs`,
      mode,
      items,
      index: 0,
      palettePage: 0,
      timeLimitSec: timeLimitMin > 0 ? timeLimitMin * 60 : 0,
      remainingSec: timeLimitMin > 0 ? timeLimitMin * 60 : 0,
      elapsedSec: 0,
      submitted: false,
      timerHandle: null,
    };
    APP.mobilePaletteOpen = false;
    saveActiveSession(APP.quiz);

    APP.view = "quiz";
    setActiveNav("quiz");
    attachQuizTimer();
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function resumeSavedSession() {
    const saved = loadSavedSession();
    if (!saved) {
      showToast("No saved session found");
      return;
    }
    const items = [];
    for (const s of saved.items) {
      const q = QUESTION_MAP[s.id];
      if (!q) continue;
      const item = buildItemWithOrder(q, s.order || ["A", "B", "C", "D"]);
      item.selected = s.selected;
      item.flagged = Boolean(s.flagged);
      items.push(item);
    }
    if (!items.length) {
      clearSavedSession();
      showToast("Saved session could not be restored");
      return;
    }
    stopQuizTimer();
    APP.quiz = {
      title: saved.title,
      subtitle: saved.subtitle,
      mode: saved.mode,
      items,
      index: Math.min(saved.index || 0, items.length - 1),
      palettePage: 0,
      timeLimitSec: saved.timeLimitSec || 0,
      remainingSec: saved.remainingSec || 0,
      elapsedSec: saved.elapsedSec || 0,
      submitted: false,
      timerHandle: null,
    };
    APP.mobilePaletteOpen = false;
    APP.view = "quiz";
    setActiveNav("quiz");
    attachQuizTimer();
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
    showToast("Resumed your saved session");
  }

  // Smart non-repeating sampler: prioritizes unseen -> wrong -> least-attempted so consecutive mock exams stay fresh!
  function sampleFresh(pool, count, excludeIds) {
    const avail = pool.filter((q) => !excludeIds || !excludeIds.has(q.id));
    const unseen = shuffleArray(avail.filter((q) => getQStat(q.id).attempts === 0));
    const missed = shuffleArray(avail.filter((q) => {
      const st = getQStat(q.id);
      return st.attempts > 0 && st.lastCorrect === false;
    }));
    const seen = shuffleArray(avail.filter((q) => {
      const st = getQStat(q.id);
      return st.attempts > 0 && st.lastCorrect !== false;
    }));
    return unseen.concat(missed, seen).slice(0, Math.min(count, avail.length));
  }

  function startOfficialTrackMock(trackId) {
    const track = TRACK_MAP[trackId] || getActiveTrack();
    const sMode = getSyllabusMode();
    const sec1 = [];
    const usedIds = new Set();

    if (sMode === "2026") {
      // Classic 2026 Mode: 20% Problem Solving, 10%x7 subjects (incl. Web Dev), 5% OS, 5% Cyber Security (75 Qs)
      Object.entries(HEC_2026_COMMON_75_WEIGHTS).forEach(([sid, count]) => {
        sampleFresh(QUESTIONS_BY_SUBJECT[sid] || [], count, usedIds).forEach((q) => {
          usedIds.add(q.id);
          sec1.push(q);
        });
      });
    } else {
      // Official HEC NSCT 2027 Mode: 10 equal 10% core courses (PF, OOP, DS, AoA, DBMS, SE, CN, AI, OS, InfoSec = 75 Qs)
      HEC_2027_CORE_COURSES.forEach((c) => {
        sampleFresh(QUESTIONS_BY_CORE2027[c.id] || [], c.mockCount, usedIds).forEach((q) => {
          usedIds.add(q.id);
          sec1.push(q);
        });
      });
    }

    // Official Section II (25 MCQs): 3 discipline-specific Domain Core courses (~8.33% each: 9 + 8 + 8)
    const sec2 = [];
    const perCourse = [9, 8, 8];
    (track.courses || []).forEach((c, idx) => {
      const take = perCourse[idx] || 8;
      sampleFresh(QUESTIONS_BY_COURSE[c.id] || [], take, usedIds).forEach((q) => {
        usedIds.add(q.id);
        sec2.push(q);
      });
    });

    const combined = shuffleArray(sec1).concat(shuffleArray(sec2));
    startQuiz({
      title: `${track.code} Official HEC ${sMode} Mock Exam`,
      subtitle: sMode === "2027"
        ? `100 MCQs · Section I 10×10% Core (75) + Section II ${track.code} Domain (25) · 2 Hours`
        : `100 MCQs · Section I 2026 Classic Weights (75) + Section II ${track.code} Domain (25) · 2 Hours`,
      questions: combined,
      mode: "exam",
      timeLimitMin: 120,
      shuffleQuestions: false,
      shuffleOptions: true,
    });
  }

  function startDomainTrackTest(trackId, mode = "practice") {
    const track = TRACK_MAP[trackId] || getActiveTrack();
    const qs = QUESTIONS_BY_TRACK[track.trackId] || [];
    startQuiz({
      title: `${track.code} Section II Domain Core`,
      subtitle: `${qs.length} specialized ${track.name} MCQs across 3 HEC domain courses`,
      questions: qs,
      mode,
      timeLimitMin: mode === "exam" ? Math.min(180, Math.max(45, Math.round(qs.length * 0.75))) : 0,
      shuffleQuestions: mode === "exam",
      shuffleOptions: true,
    });
  }

  function startTrackMarathon(trackId) {
    const track = TRACK_MAP[trackId] || getActiveTrack();
    const qs = getTrackRelevantQuestions(track.trackId);
    startQuiz({
      title: `${track.code} Full Preparation Marathon`,
      subtitle: `All ${qs.length.toLocaleString()} MCQs (${COMMON_BANK.questions.length.toLocaleString()} Common Core + ${(QUESTIONS_BY_TRACK[track.trackId] || []).length} ${track.code} Domain)`,
      questions: qs,
      mode: "practice",
      timeLimitMin: 0,
      shuffleQuestions: false,
      shuffleOptions: true,
    });
  }

  function startWrongRetry() {
    const wrongs = ALL_QUESTIONS.filter((q) => getQStat(q.id).lastCorrect === false);
    if (!wrongs.length) {
      showToast("No missed questions in your review queue");
      return;
    }
    startQuiz({
      title: "Missed Questions Retry",
      subtitle: `${wrongs.length} previously incorrect MCQs`,
      questions: wrongs,
      mode: "practice",
      timeLimitMin: 0,
      shuffleQuestions: true,
      shuffleOptions: true,
    });
  }

  function startBookmarksQuiz() {
    const bms = ALL_QUESTIONS.filter((q) => getQStat(q.id).bookmarked);
    if (!bms.length) {
      showToast("No bookmarked questions yet");
      return;
    }
    startQuiz({
      title: "Saved Questions Review",
      subtitle: `${bms.length} bookmarked MCQs`,
      questions: bms,
      mode: "practice",
      timeLimitMin: 0,
      shuffleQuestions: true,
      shuffleOptions: true,
    });
  }

  function openSubmitReviewModal() {
    const qz = APP.quiz;
    if (!qz || qz.submitted) return;
    const total = qz.items.length;
    const answered = qz.items.filter((i) => i.selected !== null).length;
    const unanswered = total - answered;
    const flagged = qz.items.filter((i) => i.flagged).length;
    const firstUnansweredIdx = qz.items.findIndex((i) => i.selected === null);
    const firstFlaggedIdx = qz.items.findIndex((i) => i.flagged);

    const html = `
      <div class="submit-summary-grid">
        <div class="submit-stat">
          <strong style="color:var(--accent-ink)">${answered}</strong>
          <span>Answered</span>
        </div>
        <div class="submit-stat">
          <strong style="color:${unanswered > 0 ? "var(--danger)" : "var(--text)"}">${unanswered}</strong>
          <span>Unanswered</span>
        </div>
        <div class="submit-stat">
          <strong style="color:${flagged > 0 ? "var(--warning)" : "var(--text)"}">${flagged}</strong>
          <span>Flagged</span>
        </div>
      </div>
      <p style="margin:0 0 16px;font-size:14px;color:var(--text-secondary);">
        ${unanswered > 0
          ? `There is no negative marking on NSCT — consider answering the remaining ${unanswered} question(s) before submitting.`
          : "All questions answered. Ready to grade and view your section-by-section breakdown."}
      </p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
        ${firstUnansweredIdx >= 0 ? `<button class="btn btn-sm" id="mod-jump-unans" type="button">Jump to Q${firstUnansweredIdx + 1} (Unanswered)</button>` : ""}
        ${firstFlaggedIdx >= 0 ? `<button class="btn btn-sm" id="mod-jump-flag" type="button">Jump to Q${firstFlaggedIdx + 1} (Flagged)</button>` : ""}
        <button class="btn btn-ghost btn-sm" id="mod-keep-working" type="button">Continue test</button>
        <button class="btn btn-primary btn-sm" id="mod-confirm-submit" type="button">${icon("check")} Submit &amp; grade</button>
      </div>
    `;
    openModal("Review before submitting", html);
    const jU = document.getElementById("mod-jump-unans");
    if (jU) jU.addEventListener("click", () => { closeModal(); qz.index = firstUnansweredIdx; saveActiveSession(qz); renderQuiz(); });
    const jF = document.getElementById("mod-jump-flag");
    if (jF) jF.addEventListener("click", () => { closeModal(); qz.index = firstFlaggedIdx; saveActiveSession(qz); renderQuiz(); });
    document.getElementById("mod-keep-working").addEventListener("click", closeModal);
    document.getElementById("mod-confirm-submit").addEventListener("click", () => { closeModal(); submitQuiz(true); });
  }

  function submitQuiz(force = false) {
    const qz = APP.quiz;
    if (!qz || qz.submitted) return;
    if (!force) {
      openSubmitReviewModal();
      return;
    }
    stopQuizTimer();
    qz.submitted = true;
    clearSavedSession();

    let correct = 0, wrong = 0, skipped = 0;
    const byGroup = {};
    const secStats = {
      common: { total: 0, correct: 0 },
      domain: { total: 0, correct: 0 },
    };

    const use2026Groups = qz.title.includes("2026");
    qz.items.forEach((it) => {
      const q = it.q;
      const gKey = q.section === "domain"
        ? q.courseId
        : (use2026Groups ? q.subjectId : (q.hec2027Id || q.subjectId));
      if (!byGroup[gKey]) {
        byGroup[gKey] = {
          key: gKey,
          section: q.section,
          label: q.section === "domain"
            ? `${TRACK_MAP[q.trackId].code} · ${COURSE_MAP[q.courseId].title}`
            : (use2026Groups
                ? `${SUBJECT_MAP[q.subjectId].num}. ${SUBJECT_MAP[q.subjectId].short}`
                : (q.hec2027Label || `${SUBJECT_MAP[q.subjectId].num}. ${SUBJECT_MAP[q.subjectId].short}`)),
          total: 0,
          correct: 0,
        };
      }
      byGroup[gKey].total++;
      secStats[q.section].total++;

      if (it.selected === null) {
        skipped++;
      } else if (it.selected === it.answer) {
        correct++;
        byGroup[gKey].correct++;
        secStats[q.section].correct++;
        if (qz.mode === "exam") recordAnswerStat(q.id, true);
      } else {
        wrong++;
        if (qz.mode === "exam") recordAnswerStat(q.id, false);
      }
    });

    const total = qz.items.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;

    PROGRESS.history.unshift({
      date: new Date().toISOString(),
      title: qz.title,
      mode: qz.mode,
      total,
      correct,
      wrong,
      skipped,
      pct,
      durationSec: qz.elapsedSec,
    });
    if (PROGRESS.history.length > 50) PROGRESS.history.length = 50;
    saveProgress();

    const groups = Object.values(byGroup).sort((a, b) => {
      if (a.section !== b.section) return a.section === "common" ? -1 : 1;
      return a.label.localeCompare(b.label);
    });

    APP.lastResult = {
      title: qz.title,
      subtitle: qz.subtitle,
      mode: qz.mode,
      total,
      correct,
      wrong,
      skipped,
      pct,
      durationSec: qz.elapsedSec,
      secStats,
      groups,
      items: qz.items,
    };
    APP.reviewFilter = wrong > 0 ? "wrong" : "all";
    APP.view = "results";
    setActiveNav("results");
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // ==================== STUDY NOTES MODALS ====================

  function openCourseNotesModal(courseId) {
    const c = COURSE_MAP[courseId];
    if (!c) return;
    const html = `
      <div class="tabs" id="notes-tabs">
        <button class="tab-btn active" data-ntab="notes" type="button">Quick notes (${(c.quickNotes || []).length})</button>
        <button class="tab-btn" data-ntab="traps" type="button">Common traps (${(c.commonTraps || []).length})</button>
        <button class="tab-btn" data-ntab="cheat" type="button">Cheat sheet (${(c.cheatSheet || []).length})</button>
      </div>
      <div id="notes-tab-panel"></div>
      <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border);display:flex;justify-content:flex-end;gap:8px;">
        <button class="btn btn-primary btn-sm" id="modal-start-course-quiz" type="button">${icon("play")} Practice course (${(QUESTIONS_BY_COURSE[c.id] || []).length} MCQs)</button>
      </div>
    `;
    openModal(`${c.trackCode} · Domain Course ${c.num}: ${c.title}`, html);

    const panel = document.getElementById("notes-tab-panel");
    function showTab(tab) {
      document.querySelectorAll("#notes-tabs .tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.ntab === tab));
      const list = tab === "notes" ? c.quickNotes : tab === "traps" ? c.commonTraps : c.cheatSheet;
      panel.innerHTML = (list && list.length)
        ? `<ul class="notes-list">${list.map((n) => `<li>${formatInline(n)}</li>`).join("")}</ul>`
        : `<p style="color:var(--text-muted)">No items available for this section.</p>`;
    }
    showTab("notes");
    document.querySelectorAll("#notes-tabs .tab-btn").forEach((b) => b.addEventListener("click", () => showTab(b.dataset.ntab)));
    document.getElementById("modal-start-course-quiz").addEventListener("click", () => {
      closeModal();
      startQuiz({
        title: `${c.trackCode} · ${c.title}`,
        subtitle: `Section II Domain Core · ${(QUESTIONS_BY_COURSE[c.id] || []).length} MCQs`,
        questions: QUESTIONS_BY_COURSE[c.id],
        mode: "practice",
        timeLimitMin: 0,
        shuffleQuestions: false,
        shuffleOptions: true,
      });
    });
  }

  function openSubtopicNotesModal(subtopicId) {
    if (COURSE_MAP[subtopicId]) return openCourseNotesModal(subtopicId);
    const st = SUBTOPIC_MAP[subtopicId];
    if (!st) return;
    const html = `
      <div class="tabs" id="notes-tabs">
        <button class="tab-btn active" data-ntab="notes" type="button">Quick notes (${st.quickNotes.length})</button>
        <button class="tab-btn" data-ntab="traps" type="button">Common traps (${st.commonTraps.length})</button>
        <button class="tab-btn" data-ntab="deep" type="button">Deep dive</button>
        <button class="tab-btn" data-ntab="cheat" type="button">Cheat sheet (${st.cheatSheet.length})</button>
        <button class="tab-btn" data-ntab="links" type="button">References (${st.resources.length})</button>
      </div>
      <div id="notes-tab-panel"></div>
      <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border);display:flex;justify-content:flex-end;gap:8px;">
        <button class="btn btn-primary btn-sm" id="modal-start-sub-quiz" type="button">${icon("play")} Practice subtopic (${st.questionCount} MCQs)</button>
      </div>
    `;
    openModal(`Subtopic ${String(st.num).padStart(2, "0")}: ${st.title}`, html);

    const panel = document.getElementById("notes-tab-panel");
    function showTab(tab) {
      document.querySelectorAll("#notes-tabs .tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.ntab === tab));
      if (tab === "notes") {
        panel.innerHTML = st.quickNotes.length
          ? `<ul class="notes-list">${st.quickNotes.map((n) => `<li>${formatInline(n)}</li>`).join("")}</ul>`
          : `<p style="color:var(--text-muted)">No Quick Notes listed for this subtopic.</p>`;
      } else if (tab === "traps") {
        panel.innerHTML = st.commonTraps.length
          ? `<ul class="notes-list">${st.commonTraps.map((n) => `<li>${formatInline(n)}</li>`).join("")}</ul>`
          : `<p style="color:var(--text-muted)">No Common Traps listed for this subtopic.</p>`;
      } else if (tab === "deep") {
        panel.innerHTML = st.deepDive
          ? `<div class="explanation-text">${renderRichText(st.deepDive)}</div>`
          : `<p style="color:var(--text-muted)">No Deep Dive listed for this subtopic.</p>`;
      } else if (tab === "cheat") {
        panel.innerHTML = st.cheatSheet.length
          ? `<ul class="notes-list">${st.cheatSheet.map((n) => `<li>${formatInline(n)}</li>`).join("")}</ul>`
          : `<p style="color:var(--text-muted)">No Cheat Sheet items listed for this subtopic.</p>`;
      } else if (tab === "links") {
        panel.innerHTML = st.resources.length
          ? `<div style="display:flex;flex-direction:column;gap:8px;">${st.resources.map((r) => `
              <a class="resource-link-card" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">
                <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
                  <strong>${escapeHtml(r.title)}</strong>${icon("external")}
                </div>
                <small>${escapeHtml(r.url)}</small>
              </a>`).join("")}</div>`
          : `<p style="color:var(--text-muted)">No external references listed for this subtopic.</p>`;
      }
    }
    showTab("notes");
    document.querySelectorAll("#notes-tabs .tab-btn").forEach((b) => b.addEventListener("click", () => showTab(b.dataset.ntab)));
    document.getElementById("modal-start-sub-quiz").addEventListener("click", () => {
      closeModal();
      startQuiz({
        title: `${st.subjectShort} · Subtopic ${String(st.num).padStart(2, "0")}`,
        subtitle: st.title,
        questions: QUESTIONS_BY_SUBTOPIC[st.id],
        mode: "practice",
        timeLimitMin: 0,
        shuffleQuestions: false,
        shuffleOptions: true,
      });
    });
  }

  // ==================== VIEW ROUTER ====================

  function render() {
    switch (APP.view) {
      case "dashboard": renderDashboard(); break;
      case "tracks": renderTracksView(); break;
      case "subjects": renderSubjects(); break;
      case "builder": renderBuilder(); break;
      case "quiz": renderQuiz(); break;
      case "results": renderResults(); break;
      case "bank": renderBankExplorer(); break;
      case "partb": renderPartB(); break;
      case "resources": renderResources(); break;
      default: renderDashboard();
    }
  }

  // 1. OVERVIEW DASHBOARD
  function renderDashboard() {
    const track = getActiveTrack();
    const sMode = getSyllabusMode();
    const trackPool = getTrackRelevantQuestions(track.trackId);
    const trackStats = computePoolStats(trackPool);
    const domainStats = computePoolStats(QUESTIONS_BY_TRACK[track.trackId] || []);
    const allStats = computePoolStats(ALL_QUESTIONS);
    const daily = getDailyStats();
    const savedSession = loadSavedSession();
    const savedAnswered = savedSession ? savedSession.items.filter((i) => i.selected !== null).length : 0;

    $main.innerHTML = `
      ${savedSession ? `
        <div class="resume-banner">
          <div class="resume-banner-info">
            <strong>Unfinished test saved in your browser: ${escapeHtml(savedSession.title)}</strong>
            <span class="tabular">${savedAnswered}/${savedSession.items.length} answered · Question ${(savedSession.index || 0) + 1} · ${savedSession.timeLimitSec > 0 ? formatDuration(savedSession.remainingSec) + " remaining" : formatDuration(savedSession.elapsedSec) + " elapsed"}</span>
          </div>
          <div class="resume-banner-actions">
            <button class="btn btn-primary btn-sm" id="btn-resume-session" type="button">${icon("play")} Resume test</button>
            <button class="btn btn-sm" id="btn-discard-session" type="button">Discard</button>
          </div>
        </div>
      ` : ""}

      <section class="overview-hero">
        <div class="panel hero-copy">
          <div>
            <span class="hero-eyebrow">HEC · NCEAC · VU · NSCT 2027 Examination Workbench</span>
            <h1>Prepare for ${escapeHtml(track.name)} (${track.code})</h1>
            <p>Select your BS computing degree to run authentic 100-MCQ HEC mock exams split into Section I Common Computing Core (75%) and Section II ${track.code} Domain Core (25%). Your practice progress saves automatically in your browser.</p>
          </div>

          <div>
            <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;">Active HEC degree track</div>
            <div class="track-switcher" id="hero-track-switcher">
              ${(DOMAIN_DATA.tracks || []).map((t) => `
                <button class="track-pill ${t.trackId === track.trackId ? "active" : ""}" data-pick-track="${t.trackId}" type="button">
                  <span class="track-pill-code">${t.code}</span>
                  <span class="track-pill-name">${escapeHtml(t.short)}</span>
                </button>
              `).join("")}
            </div>
          </div>

          <div class="hero-actions">
            <button class="btn btn-primary btn-lg" id="btn-start-track-mock" type="button">
              ${icon("play")} Start ${track.code} ${sMode} Mock Exam (100)
            </button>
            <button class="btn btn-lg" id="btn-start-domain-drill" type="button">
              Practice ${track.code} Domain Core (${domainStats.total})
            </button>
          </div>
        </div>

        <!-- Signature Moment: Official 75/25 HEC Blueprint with 2027 / 2026 Weight Toggle -->
        <div class="panel blueprint-card">
          <div>
            <div class="blueprint-head">
              <h2>${track.code} Part A Blueprint</h2>
              <div class="mode-toggle" role="group" aria-label="HEC Section I weightage mode">
                <button class="mode-toggle-btn ${sMode === "2027" ? "active" : ""}" data-smode="2027" type="button">2027 (10×10%)</button>
                <button class="mode-toggle-btn ${sMode === "2026" ? "active" : ""}" data-smode="2026" type="button">2026 Classic</button>
              </div>
            </div>
            <p style="margin:8px 0 14px;font-size:13.5px;color:var(--text-secondary);">
              ${sMode === "2027"
                ? `2027 Mode: Section I (75 Qs) gives equal 10% weight to PF, OOP, DS, AoA, DBMS, SE, CN, AI, OS &amp; InfoSec; Section II (25 Qs) tests 3 ${track.code} domain courses.`
                : `2026 Mode: Section I (75 Qs) uses classic 20/10/5 weights (incl. Problem Solving 20% &amp; Web Dev 10%); Section II (25 Qs) tests 3 ${track.code} domain courses.`}
            </p>

            <div class="split-bar" aria-label="75 percent Common Core and 25 percent Domain Core">
              <div class="split-seg-common"></div>
              <div class="split-seg-domain"></div>
            </div>
            <div class="split-legend" style="margin-top:8px;">
              <span><span class="status-dot" style="background:var(--text);opacity:0.35;margin-right:6px;"></span>Section I Common Core · <strong class="tabular">75%</strong></span>
              <span><span class="status-dot" style="background:var(--accent);margin-right:6px;"></span>Section II ${track.code} Domain · <strong class="tabular">25%</strong></span>
            </div>
          </div>

          <div>
            <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;">Section II · ${track.code} Specialized Domain Courses</div>
            <div class="domain-course-list">
              ${(track.courses || []).map((c) => {
                const cStats = computePoolStats(QUESTIONS_BY_COURSE[c.id] || []);
                return `
                  <div class="domain-course-row">
                    <div>
                      <strong>${c.num}. ${escapeHtml(c.title)}</strong>
                      <div style="font-size:12px;color:var(--text-muted);" class="tabular">${cStats.mastered}/${cStats.total} mastered</div>
                    </div>
                    <div class="domain-course-btns">
                      <button class="btn btn-sm" data-course-notes="${c.id}" type="button">Notes</button>
                      <button class="btn btn-primary btn-sm" data-course-quiz="${c.id}" type="button">Quiz</button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      </section>

      <!-- Quiet Stat Row -->
      <section class="stats-strip">
        <div class="stat-card">
          <div class="stat-label">${track.code} study bank</div>
          <div class="stat-value tabular">${trackPool.length.toLocaleString()}</div>
          <div class="stat-sub">${COMMON_BANK.questions.length.toLocaleString()} common + ${domainStats.total} domain</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Mastered in ${track.code}</div>
          <div class="stat-value tabular" style="color:var(--accent-ink)">${trackStats.mastered.toLocaleString()}</div>
          <div class="stat-sub tabular">${trackStats.pct}% of ${track.code} bank</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Overall accuracy</div>
          <div class="stat-value tabular">${allStats.accuracy}%</div>
          <div class="stat-sub tabular">${allStats.attempted.toLocaleString()} attempted · ${daily.todayCount} today</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Study streak &amp; queue</div>
          <div class="stat-value tabular">${daily.streak} ${daily.streak === 1 ? "day" : "days"}</div>
          <div class="stat-sub tabular">${allStats.wrong} missed · ${allStats.bookmarked} saved</div>
        </div>
      </section>

      <!-- Asymmetric Quick Launch Row -->
      <section class="action-strip">
        <div class="action-card">
          <div>
            <h3>Full ${track.code} Marathon</h3>
            <p>Work through all ${trackPool.length.toLocaleString()} MCQs for ${escapeHtml(track.name)} with instant explanations and auto-save.</p>
          </div>
          <button class="btn btn-sm" id="act-marathon" type="button">Launch ${trackPool.length.toLocaleString()} MCQs ${icon("arrowRight")}</button>
        </div>
        <div class="action-card">
          <div>
            <h3>Part B Prompt Simulator</h3>
            <p>30-minute locked-down editor with 6-Block Blueprint, C1–C5 rubric audit, and ${track.code} persona drills.</p>
          </div>
          <button class="btn btn-sm" id="act-partb" type="button">Open Part B workspace ${icon("arrowRight")}</button>
        </div>
        <div class="action-card">
          <div>
            <h3>Missed questions</h3>
            <p>Re-test the ${allStats.wrong} question(s) answered incorrectly.</p>
          </div>
          <button class="btn btn-sm" id="act-wrong" type="button" ${allStats.wrong === 0 ? "disabled" : ""}>Retry ${allStats.wrong} missed</button>
        </div>
        <div class="action-card">
          <div>
            <h3>Saved bookmarks</h3>
            <p>Review the ${allStats.bookmarked} question(s) you starred.</p>
          </div>
          <button class="btn btn-sm" id="act-saved" type="button" ${allStats.bookmarked === 0 ? "disabled" : ""}>Quiz ${allStats.bookmarked} saved</button>
        </div>
      </section>

      <!-- Section I Common Core Grid (Adapts cleanly to 2027 vs 2026 Mode) -->
      <div class="section-header">
        <div>
          <h2>${sMode === "2027"
            ? "Section I · HEC 2027 Common Core (75% · 10 Equal 10% Courses)"
            : "Section I · 2026 Classic Common Core (75% · 20% / 10% / 5% Weights)"}</h2>
          <p>${sMode === "2027"
            ? "PF, OOP, Data Structures, Analysis of Algorithms, DBMS, SE, Computer Networks, AI, Operating Systems, and Information Security each carry equal 10% weight."
            : "Classic 2026 distribution across all 10 PDF subjects (Problem Solving 20%, 7 core subjects 10% each, OS 5%, Cyber Security 5%)."}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-sm" id="btn-compare-tracks" type="button">All 6 degrees</button>
          <button class="btn btn-sm" id="btn-export-progress" type="button">${icon("download")} Export</button>
          <button class="btn btn-sm" id="btn-import-progress" type="button">${icon("upload")} Import</button>
          <button class="btn btn-ghost btn-sm" id="btn-reset-progress" type="button">${icon("rotate")} Reset</button>
        </div>
      </div>

      ${sMode === "2027" ? `
        <section class="subjects-grid">
          ${HEC_2027_CORE_COURSES.map((c) => {
            const qs = QUESTIONS_BY_CORE2027[c.id] || [];
            const st = computePoolStats(qs);
            return `
              <article class="subject-card">
                <div class="subject-card-head">
                  <span class="meta-chip accent mono">Core ${c.num}</span>
                  <span class="meta-chip tabular">10% Sec I · ${c.mockCount} mock Qs</span>
                </div>
                <h3>${escapeHtml(c.name)}</h3>
                <div class="subject-meta tabular">
                  <span>${qs.length} MCQs</span>
                  <span>${st.mastered}/${st.total} mastered (${st.pct}%)</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${st.pct}%"></div></div>
                <div class="subject-actions">
                  <button class="btn btn-primary btn-sm" data-core-practice="${c.id}" type="button">Practice</button>
                  <button class="btn btn-sm" data-core-exam="${c.id}" type="button">Timed exam</button>
                  <button class="btn btn-ghost btn-sm" data-subj-browse="${c.sourceFile}" type="button">Notes &amp; subtopics</button>
                </div>
              </article>
            `;
          }).join("")}
        </section>

        <div class="section-header" style="margin-top:28px;">
          <div>
            <h2>Bonus Skill Drills (2026 Bank · Extra Practice)</h2>
            <p>Preserved from the 2026 bank for extra analytical reasoning and web development practice outside the 2027 10×10% mock core.</p>
          </div>
        </div>

        <section class="subjects-grid">
          ${BONUS_DRILL_SUBJECT_IDS.map((sid) => {
            const s = SUBJECT_MAP[sid];
            if (!s) return "";
            const st = computePoolStats(QUESTIONS_BY_SUBJECT[s.id] || []);
            return `
              <article class="subject-card">
                <div class="subject-card-head">
                  <span class="meta-chip mono">File ${s.num}</span>
                  <span class="meta-chip">Bonus drill</span>
                </div>
                <h3>${escapeHtml(s.name)}</h3>
                <div class="subject-meta tabular">
                  <span>${s.questionCount} MCQs</span>
                  <span>${s.subtopicCount} subtopics</span>
                  <span>${st.mastered}/${st.total} mastered</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${st.pct}%"></div></div>
                <div class="subject-actions">
                  <button class="btn btn-primary btn-sm" data-subj-practice="${s.id}" type="button">Practice</button>
                  <button class="btn btn-sm" data-subj-exam="${s.id}" type="button">Timed exam</button>
                  <button class="btn btn-ghost btn-sm" data-subj-browse="${s.id}" type="button">Notes &amp; subtopics</button>
                </div>
              </article>
            `;
          }).join("")}
        </section>
      ` : `
        <section class="subjects-grid">
          ${COMMON_BANK.subjects.map((s) => {
            const st = computePoolStats(QUESTIONS_BY_SUBJECT[s.id] || []);
            return `
              <article class="subject-card">
                <div class="subject-card-head">
                  <span class="meta-chip mono">File ${s.num}</span>
                  <span class="meta-chip tabular">${s.weight}% weight · ${HEC_2026_COMMON_75_WEIGHTS[s.id]} mock Qs</span>
                </div>
                <h3>${escapeHtml(s.name)}</h3>
                <div class="subject-meta tabular">
                  <span>${s.questionCount} MCQs</span>
                  <span>${s.subtopicCount} subtopics</span>
                  <span>${st.mastered}/${st.total} mastered</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${st.pct}%"></div></div>
                <div class="subject-actions">
                  <button class="btn btn-primary btn-sm" data-subj-practice="${s.id}" type="button">Practice</button>
                  <button class="btn btn-sm" data-subj-exam="${s.id}" type="button">Timed exam</button>
                  <button class="btn btn-ghost btn-sm" data-subj-browse="${s.id}" type="button">Notes &amp; subtopics</button>
                </div>
              </article>
            `;
          }).join("")}
        </section>
      `}

      ${PROGRESS.history.length > 0 ? `
        <div class="section-header" style="margin-top:32px;">
          <div>
            <h2>Recent test history</h2>
            <p>Completed exams and practice runs stored in your browser's local storage.</p>
          </div>
        </div>
        <div class="card table-scroll" style="padding:8px 16px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Test</th>
                <th>Mode</th>
                <th>Score</th>
                <th>Accuracy</th>
                <th>Duration</th>
              </tr>
            </thead>
            <tbody>
              ${PROGRESS.history.slice(0, 10).map((h) => `
                <tr>
                  <td class="tabular mono" style="font-size:12.5px;color:var(--text-muted);">${new Date(h.date).toLocaleDateString()} ${new Date(h.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                  <td><strong>${escapeHtml(h.title)}</strong></td>
                  <td><span class="meta-chip">${h.mode === "exam" ? "Exam" : "Practice"}</span></td>
                  <td class="tabular mono">${h.correct}/${h.total}</td>
                  <td><span class="meta-chip tabular ${h.pct >= 70 ? "success" : h.pct >= 50 ? "warning" : "danger"}">${h.pct}%</span></td>
                  <td class="tabular mono">${formatDuration(h.durationSec)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      ` : ""}
    `;

    const resBtn = document.getElementById("btn-resume-session");
    if (resBtn) resBtn.addEventListener("click", resumeSavedSession);
    const discBtn = document.getElementById("btn-discard-session");
    if (discBtn) discBtn.addEventListener("click", () => {
      if (confirm("Discard your saved unfinished test?")) {
        clearSavedSession();
        renderDashboard();
        showToast("Saved test discarded");
      }
    });

    $main.querySelectorAll("[data-pick-track]").forEach((btn) => {
      btn.addEventListener("click", () => { setActiveTrack(btn.dataset.pickTrack); renderDashboard(); });
    });

    $main.querySelectorAll("[data-smode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setSyllabusMode(btn.dataset.smode);
        renderDashboard();
        showToast(btn.dataset.smode === "2027"
          ? "Switched to HEC 2027 Mode (10 equal 10% core courses)"
          : "Switched to 2026 Classic Mode (20/10/5 weights)");
      });
    });

    document.getElementById("btn-start-track-mock").addEventListener("click", () => startOfficialTrackMock(track.trackId));
    document.getElementById("btn-start-domain-drill").addEventListener("click", () => startDomainTrackTest(track.trackId, "practice"));
    document.getElementById("act-marathon").addEventListener("click", () => startTrackMarathon(track.trackId));
    document.getElementById("act-partb").addEventListener("click", () => navigate("partb"));
    document.getElementById("act-wrong").addEventListener("click", startWrongRetry);
    document.getElementById("act-saved").addEventListener("click", startBookmarksQuiz);
    document.getElementById("btn-compare-tracks").addEventListener("click", () => navigate("tracks"));

    $main.querySelectorAll("[data-course-notes]").forEach((btn) => btn.addEventListener("click", () => openCourseNotesModal(btn.dataset.courseNotes)));
    $main.querySelectorAll("[data-course-quiz]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = COURSE_MAP[btn.dataset.courseQuiz];
        startQuiz({
          title: `${c.trackCode} · ${c.title}`,
          subtitle: `Section II Domain Core · ${(QUESTIONS_BY_COURSE[c.id] || []).length} MCQs`,
          questions: QUESTIONS_BY_COURSE[c.id],
          mode: "practice",
          timeLimitMin: 0,
          shuffleQuestions: false,
          shuffleOptions: true,
        });
      });
    });

    document.getElementById("btn-export-progress").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(PROGRESS, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nsct-2027-progress-${todayDateKey()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Progress exported as JSON");
    });

    document.getElementById("btn-import-progress").addEventListener("click", () => $importInput.click());

    document.getElementById("btn-reset-progress").addEventListener("click", () => {
      if (confirm("Reset all MCQ statistics, bookmarks, streak, and test history?")) {
        clearSavedSession();
        PROGRESS = {
          activeTrack: PROGRESS.activeTrack,
          syllabusMode: PROGRESS.syllabusMode || "2027",
          qStats: {},
          history: [],
          partBDrafts: PROGRESS.partBDrafts,
          partBRubric: PROGRESS.partBRubric,
          daily: { lastDate: null, todayCount: 0, streak: 0 },
        };
        saveProgress();
        renderDashboard();
        showToast("MCQ statistics cleared");
      }
    });

    $main.querySelectorAll("[data-core-practice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = HEC_2027_CORE_MAP[btn.dataset.corePractice];
        const qs = QUESTIONS_BY_CORE2027[c.id] || [];
        startQuiz({
          title: `${c.short} · HEC 2027 Core Practice`,
          subtitle: `Section I (10% weight) · ${qs.length} MCQs`,
          questions: qs,
          mode: "practice",
          timeLimitMin: 0,
          shuffleQuestions: false,
          shuffleOptions: true,
        });
      });
    });

    $main.querySelectorAll("[data-core-exam]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = HEC_2027_CORE_MAP[btn.dataset.coreExam];
        const pool = shuffleArray(QUESTIONS_BY_CORE2027[c.id] || []);
        const count = Math.min(40, pool.length);
        startQuiz({
          title: `${c.short} · Timed Core Exam`,
          subtitle: `${count} random MCQs · ${count} minutes`,
          questions: pool.slice(0, count),
          mode: "exam",
          timeLimitMin: count,
          shuffleQuestions: true,
          shuffleOptions: true,
        });
      });
    });

    $main.querySelectorAll("[data-subj-practice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = SUBJECT_MAP[btn.dataset.subjPractice];
        startQuiz({
          title: `${s.short} · Section I Practice`,
          subtitle: `File ${s.num} · ${s.questionCount} MCQs`,
          questions: QUESTIONS_BY_SUBJECT[s.id],
          mode: "practice",
          timeLimitMin: 0,
          shuffleQuestions: false,
          shuffleOptions: true,
        });
      });
    });

    $main.querySelectorAll("[data-subj-exam]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = SUBJECT_MAP[btn.dataset.subjExam];
        const pool = shuffleArray(QUESTIONS_BY_SUBJECT[s.id]);
        const count = Math.min(50, pool.length);
        startQuiz({
          title: `${s.short} · Timed Exam`,
          subtitle: `${count} random MCQs · ${count} minutes`,
          questions: pool.slice(0, count),
          mode: "exam",
          timeLimitMin: count,
          shuffleQuestions: true,
          shuffleOptions: true,
        });
      });
    });

    $main.querySelectorAll("[data-subj-browse]").forEach((btn) => {
      btn.addEventListener("click", () => {
        APP.selectedSubjectId = btn.dataset.subjBrowse;
        navigate("subjects");
      });
    });
  }

  // 2. SEPARATE HEC DEGREE TRACKS VIEW
  function renderTracksView() {
    const active = getActiveTrack();
    $main.innerHTML = `
      <div class="section-header">
        <div>
          <h1>HEC NSCT 2027 Degree Tracks · Section II Domain Core (25%)</h1>
          <p>Each BS computing degree shares the 75% Common Computing Core and is separately assessed on 3 discipline-specific Domain Core courses (${(DOMAIN_DATA.questions || []).length} total domain MCQs, including expanded 100-MCQ banks per BSCS course).</p>
        </div>
      </div>

      <div class="tracks-grid">
        ${(DOMAIN_DATA.tracks || []).map((t) => {
          const isCur = t.trackId === active.trackId;
          const dStats = computePoolStats(QUESTIONS_BY_TRACK[t.trackId] || []);
          return `
            <article class="track-card ${isCur ? "is-active" : ""}">
              <div class="track-card-head">
                <div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <span class="meta-chip accent mono">${t.code}</span>
                    ${isCur ? `<span class="meta-chip success">Active track</span>` : ""}
                  </div>
                  <h3>${escapeHtml(t.name)}</h3>
                </div>
                <span class="meta-chip tabular">${dStats.mastered}/${dStats.total} mastered</span>
              </div>

              <div class="progress-track"><div class="progress-fill" style="width:${dStats.pct}%"></div></div>

              <div class="domain-course-list">
                ${(t.courses || []).map((c) => {
                  const cs = computePoolStats(QUESTIONS_BY_COURSE[c.id] || []);
                  return `
                    <div class="domain-course-row">
                      <div>
                        <strong>${c.num}. ${escapeHtml(c.title)}</strong>
                        <div style="font-size:12px;color:var(--text-muted);" class="tabular">${cs.total} MCQs · ${cs.mastered} mastered</div>
                      </div>
                      <div class="domain-course-btns">
                        <button class="btn btn-sm" data-tc-notes="${c.id}" type="button">Notes</button>
                        <button class="btn btn-sm" data-tc-quiz="${c.id}" type="button">Practice</button>
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>

              <div class="subject-actions" style="padding-top:4px;">
                <button class="btn btn-primary btn-sm" data-t-mock="${t.trackId}" type="button">${icon("play")} 75/25 Mock Exam</button>
                <button class="btn btn-sm" data-t-domain="${t.trackId}" type="button">Domain Exam (${dStats.total})</button>
                ${!isCur ? `<button class="btn btn-ghost btn-sm" data-t-activate="${t.trackId}" type="button">Set as my degree</button>` : ""}
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `;

    $main.querySelectorAll("[data-tc-notes]").forEach((b) => b.addEventListener("click", () => openCourseNotesModal(b.dataset.tcNotes)));
    $main.querySelectorAll("[data-tc-quiz]").forEach((b) => {
      b.addEventListener("click", () => {
        const c = COURSE_MAP[b.dataset.tcQuiz];
        startQuiz({
          title: `${c.trackCode} · ${c.title}`,
          subtitle: `Section II Domain Core · ${(QUESTIONS_BY_COURSE[c.id] || []).length} MCQs`,
          questions: QUESTIONS_BY_COURSE[c.id],
          mode: "practice",
          timeLimitMin: 0,
          shuffleQuestions: false,
          shuffleOptions: true,
        });
      });
    });
    $main.querySelectorAll("[data-t-mock]").forEach((b) => {
      b.addEventListener("click", () => { setActiveTrack(b.dataset.tMock); startOfficialTrackMock(b.dataset.tMock); });
    });
    $main.querySelectorAll("[data-t-domain]").forEach((b) => {
      b.addEventListener("click", () => { setActiveTrack(b.dataset.tDomain); startDomainTrackTest(b.dataset.tDomain, "exam"); });
    });
    $main.querySelectorAll("[data-t-activate]").forEach((b) => {
      b.addEventListener("click", () => {
        setActiveTrack(b.dataset.tActivate);
        renderTracksView();
        showToast(`Active degree set to ${TRACK_MAP[b.dataset.tActivate].name}`);
      });
    });
  }

  // 3. SECTION I COMMON CORE SUBJECTS & NOTES
  function renderSubjects() {
    const subj = SUBJECT_MAP[APP.selectedSubjectId] || COMMON_BANK.subjects[0];
    const sStats = computePoolStats(QUESTIONS_BY_SUBJECT[subj.id] || []);

    $main.innerHTML = `
      <div class="section-header">
        <div>
          <h1>Section I · Common Computing Core Subjects &amp; Study Notes</h1>
          <p>Shared across BSCS, BSSE, BSIT, BSAI, BSDS, and BSCYS. Swipe tabs on mobile to switch subjects.</p>
        </div>
      </div>

      <div class="tabs">
        ${COMMON_BANK.subjects.map((s) => `
          <button class="tab-btn ${s.id === subj.id ? "active" : ""}" data-select-subj="${s.id}" type="button">
            ${s.num}. ${escapeHtml(s.short)} (${s.questionCount})
          </button>
        `).join("")}
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;">
          <div>
            <div style="display:flex;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
              <span class="meta-chip mono">File ${subj.num}</span>
              <span class="meta-chip ${BONUS_DRILL_SUBJECT_IDS.includes(subj.id) ? "" : "accent"}">${BONUS_DRILL_SUBJECT_IDS.includes(subj.id) ? "Bonus drill (2026 bank)" : "HEC 2027 Core (10% per course)"}</span>
              <span class="meta-chip tabular">${subj.subtopicCount} subtopics</span>
            </div>
            <h2 style="margin:0;font-size:18px;font-weight:600;">${escapeHtml(subj.name)}</h2>
            <p style="margin:4px 0 0;color:var(--text-secondary);font-size:13.5px;" class="tabular">
              Mastered ${sStats.mastered} of ${sStats.total} MCQs (${sStats.pct}%) · ${sStats.wrong} in review queue
            </p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary" id="subj-all-practice" type="button">${icon("play")} Practice all (${subj.questionCount})</button>
            <button class="btn" id="subj-all-exam" type="button">Full subject exam</button>
          </div>
        </div>
      </div>

      <div class="subtopic-list">
        ${subj.subtopics.map((st) => {
          const stStats = computePoolStats(QUESTIONS_BY_SUBTOPIC[st.id] || []);
          return `
            <div class="subtopic-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <span class="meta-chip mono">Subtopic ${String(st.num).padStart(2, "0")}</span>
                <span class="meta-chip tabular ${stStats.pct === 100 ? "success" : ""}">${stStats.mastered}/${st.questionCount} mastered</span>
              </div>
              <h4>${escapeHtml(st.title)}</h4>
              <div class="progress-track"><div class="progress-fill" style="width:${stStats.pct}%"></div></div>
              <div class="subject-actions">
                <button class="btn btn-primary btn-sm" data-sub-practice="${st.id}" type="button">Practice (${st.questionCount})</button>
                <button class="btn btn-sm" data-sub-exam="${st.id}" type="button">Exam</button>
                <button class="btn btn-ghost btn-sm" data-sub-notes="${st.id}" type="button">${icon("book")} Notes</button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    $main.querySelectorAll("[data-select-subj]").forEach((btn) => {
      btn.addEventListener("click", () => { APP.selectedSubjectId = btn.dataset.selectSubj; renderSubjects(); });
    });
    document.getElementById("subj-all-practice").addEventListener("click", () => {
      startQuiz({
        title: `${subj.short} · All Subtopics Practice`,
        subtitle: `File ${subj.num} · ${subj.questionCount} MCQs`,
        questions: QUESTIONS_BY_SUBJECT[subj.id],
        mode: "practice",
        timeLimitMin: 0,
        shuffleQuestions: false,
        shuffleOptions: true,
      });
    });
    document.getElementById("subj-all-exam").addEventListener("click", () => {
      startQuiz({
        title: `${subj.short} · Full Exam`,
        subtitle: `File ${subj.num} · ${subj.questionCount} MCQs`,
        questions: QUESTIONS_BY_SUBJECT[subj.id],
        mode: "exam",
        timeLimitMin: Math.min(180, Math.max(20, Math.round(subj.questionCount * 0.9))),
        shuffleQuestions: true,
        shuffleOptions: true,
      });
    });
    $main.querySelectorAll("[data-sub-practice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const st = SUBTOPIC_MAP[btn.dataset.subPractice];
        startQuiz({
          title: `${st.subjectShort} · Subtopic ${String(st.num).padStart(2, "0")}`,
          subtitle: st.title,
          questions: QUESTIONS_BY_SUBTOPIC[st.id],
          mode: "practice",
          timeLimitMin: 0,
          shuffleQuestions: false,
          shuffleOptions: true,
        });
      });
    });
    $main.querySelectorAll("[data-sub-exam]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const st = SUBTOPIC_MAP[btn.dataset.subExam];
        startQuiz({
          title: `${st.subjectShort} · Subtopic ${String(st.num).padStart(2, "0")} Exam`,
          subtitle: st.title,
          questions: QUESTIONS_BY_SUBTOPIC[st.id],
          mode: "exam",
          timeLimitMin: Math.max(10, st.questionCount),
          shuffleQuestions: true,
          shuffleOptions: true,
        });
      });
    });
    $main.querySelectorAll("[data-sub-notes]").forEach((btn) => {
      btn.addEventListener("click", () => openSubtopicNotesModal(btn.dataset.subNotes));
    });
  }

  // 4. CUSTOM TEST BUILDER
  function renderBuilder() {
    const active = getActiveTrack();
    $main.innerHTML = `
      <div class="section-header">
        <div>
          <h1>Custom MCQ Test Builder</h1>
          <p>Combine any Section I Common Core subjects and Section II Degree Domain courses across all ${ALL_QUESTIONS.length.toLocaleString()} MCQs.</p>
        </div>
      </div>

      <div class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <strong style="font-size:15px;">Section I · Common Computing Core (${COMMON_BANK.questions.length.toLocaleString()} MCQs)</strong>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn btn-sm" id="b-sel-all" type="button">Select all</button>
            <button class="btn btn-sm" id="b-sel-mytrack" type="button">My ${active.code} syllabus</button>
            <button class="btn btn-sm" id="b-sel-none" type="button">Clear all</button>
          </div>
        </div>

        <div class="subject-check-grid" id="builder-common">
          ${COMMON_BANK.subjects.map((s) => `
            <label class="check-chip">
              <input type="checkbox" data-b-common="${s.id}" checked />
              <span><strong>${s.num}. ${escapeHtml(s.short)}</strong> <small style="color:var(--text-muted)" class="tabular">(${s.questionCount})</small></span>
            </label>
          `).join("")}
        </div>

        <div style="margin:20px 0 12px;">
          <strong style="font-size:15px;">Section II · Degree Domain Core Tracks (${(DOMAIN_DATA.questions || []).length} MCQs)</strong>
        </div>

        <div class="subject-check-grid" id="builder-domain">
          ${(DOMAIN_DATA.tracks || []).map((t) => `
            <label class="check-chip">
              <input type="checkbox" data-b-track="${t.trackId}" ${t.trackId === active.trackId ? "checked" : ""} />
              <span><strong>${t.code} · ${escapeHtml(t.short)}</strong> <small style="color:var(--text-muted)" class="tabular">(${(QUESTIONS_BY_TRACK[t.trackId] || []).length})</small></span>
            </label>
          `).join("")}
        </div>

        <hr style="border:none;border-top:1px solid var(--border);margin:20px 0;" />

        <div class="form-grid">
          <div class="form-group">
            <label for="b-mode">Test mode</label>
            <select id="b-mode" class="select">
              <option value="practice">Practice (instant answer &amp; explanation)</option>
              <option value="exam">Exam (grade on submit)</option>
            </select>
          </div>
          <div class="form-group">
            <label for="b-count">Question count</label>
            <select id="b-count" class="select">
              <option value="15">15 questions</option>
              <option value="30">30 questions</option>
              <option value="50" selected>50 questions</option>
              <option value="100">100 questions</option>
              <option value="200">200 questions</option>
              <option value="all">All matching</option>
            </select>
          </div>
          <div class="form-group">
            <label for="b-timer">Countdown timer</label>
            <select id="b-timer" class="select">
              <option value="0">Untimed (stopwatch)</option>
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">60 minutes</option>
              <option value="90">90 minutes</option>
              <option value="120">120 minutes</option>
            </select>
          </div>
          <div class="form-group">
            <label for="b-status">Status filter</label>
            <select id="b-status" class="select">
              <option value="all">All questions</option>
              <option value="unanswered">Unanswered only</option>
              <option value="wrong">Previously missed</option>
              <option value="bookmarked">Saved bookmarks</option>
            </select>
          </div>
          <div class="form-group">
            <label for="b-qtype">Question type</label>
            <select id="b-qtype" class="select">
              <option value="all">All types</option>
              <option value="conceptual">Conceptual</option>
              <option value="scenario">Scenario-Based</option>
              <option value="code">Code / Logic / Tracing</option>
              <option value="calculation">Calculation</option>
              <option value="comparison">Comparison</option>
            </select>
          </div>
          <div class="form-group">
            <label>Randomization</label>
            <div style="display:flex;flex-direction:column;gap:8px;padding-top:4px;font-size:13.5px;">
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                <input type="checkbox" id="b-shuf-q" checked /> Shuffle questions
              </label>
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                <input type="checkbox" id="b-shuf-opt" checked /> Smart-shuffle A–D options
              </label>
            </div>
          </div>
        </div>

        <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
          <div id="builder-match-count" style="font-size:14px;color:var(--text-secondary);" class="tabular"></div>
          <button class="btn btn-primary btn-lg" id="btn-launch-custom" type="button">${icon("play")} Start custom test</button>
        </div>
      </div>
    `;

    function getFilteredPool() {
      const commonIds = new Set(Array.from(document.querySelectorAll("[data-b-common]:checked")).map((i) => i.dataset.bCommon));
      const trackIds = new Set(Array.from(document.querySelectorAll("[data-b-track]:checked")).map((i) => i.dataset.bTrack));
      const status = document.getElementById("b-status").value;
      const qtype = document.getElementById("b-qtype").value;

      return ALL_QUESTIONS.filter((q) => {
        if (q.section === "common" && !commonIds.has(q.subjectId)) return false;
        if (q.section === "domain" && !trackIds.has(q.trackId)) return false;
        const st = getQStat(q.id);
        if (status === "unanswered" && st.attempts > 0) return false;
        if (status === "wrong" && st.lastCorrect !== false) return false;
        if (status === "bookmarked" && !st.bookmarked) return false;
        if (qtype !== "all") {
          const t = (q.type || "").toLowerCase();
          if (qtype === "code") {
            if (!t.includes("code") && !t.includes("logic") && !t.includes("trac") && !q.question.includes("```")) return false;
          } else if (!t.includes(qtype)) {
            return false;
          }
        }
        return true;
      });
    }

    function updateMatchSummary() {
      const pool = getFilteredPool();
      const cntVal = document.getElementById("b-count").value;
      const finalCnt = cntVal === "all" ? pool.length : Math.min(parseInt(cntVal, 10), pool.length);
      document.getElementById("builder-match-count").innerHTML =
        `Matching pool: <strong>${pool.length.toLocaleString()}</strong> MCQs · Launching <strong>${finalCnt.toLocaleString()}</strong>`;
      document.getElementById("btn-launch-custom").disabled = finalCnt === 0;
    }

    document.getElementById("b-sel-all").addEventListener("click", () => {
      document.querySelectorAll("[data-b-common], [data-b-track]").forEach((i) => (i.checked = true));
      updateMatchSummary();
    });
    document.getElementById("b-sel-none").addEventListener("click", () => {
      document.querySelectorAll("[data-b-common], [data-b-track]").forEach((i) => (i.checked = false));
      updateMatchSummary();
    });
    document.getElementById("b-sel-mytrack").addEventListener("click", () => {
      document.querySelectorAll("[data-b-common]").forEach((i) => (i.checked = true));
      document.querySelectorAll("[data-b-track]").forEach((i) => (i.checked = i.dataset.bTrack === active.trackId));
      updateMatchSummary();
    });
    ["builder-common", "builder-domain", "b-count", "b-status", "b-qtype"].forEach((id) => {
      document.getElementById(id).addEventListener("change", updateMatchSummary);
    });

    document.getElementById("btn-launch-custom").addEventListener("click", () => {
      const pool = getFilteredPool();
      const shufQ = document.getElementById("b-shuf-q").checked;
      const shufOpt = document.getElementById("b-shuf-opt").checked;
      const mode = document.getElementById("b-mode").value;
      const timer = parseInt(document.getElementById("b-timer").value, 10);
      const cntVal = document.getElementById("b-count").value;
      const ordered = shufQ ? shuffleArray(pool) : pool.slice();
      const picked = cntVal === "all" ? ordered : ordered.slice(0, parseInt(cntVal, 10));

      startQuiz({
        title: "Custom NSCT MCQ Test",
        subtitle: `${picked.length} MCQs · ${mode === "exam" ? "Exam mode" : "Practice mode"}`,
        questions: picked,
        mode,
        timeLimitMin: timer,
        shuffleQuestions: false,
        shuffleOptions: shufOpt,
      });
    });

    updateMatchSummary();
  }

  // 5. ACTIVE QUIZ ARENA (Thumb-friendly Mobile + Keyboard Desktop)
  function renderQuiz() {
    const qz = APP.quiz;
    if (!qz) return navigate("dashboard");

    const item = qz.items[qz.index];
    const q = item.q;
    const qStat = getQStat(q.id);
    const total = qz.items.length;
    const answeredCount = qz.items.filter((i) => i.selected !== null).length;
    const flaggedCount = qz.items.filter((i) => i.flagged).length;

    const PAL_SIZE = 100;
    const totalPalPages = Math.ceil(total / PAL_SIZE);
    qz.palettePage = Math.floor(qz.index / PAL_SIZE);
    const palStart = qz.palettePage * PAL_SIZE;
    const palEnd = Math.min(total, palStart + PAL_SIZE);

    const timerText = qz.timeLimitSec > 0 ? formatDuration(qz.remainingSec) : formatDuration(qz.elapsedSec);
    const timerWarn = qz.timeLimitSec > 0 && qz.remainingSec <= 300;
    const showFeedback = qz.mode === "practice" && item.selected !== null;
    const progressPct = Math.round((answeredCount / Math.max(total, 1)) * 100);
    const unansweredCount = total - answeredCount;
    const hasBothSections = qz.items.some((i) => i.q.section === "common") && qz.items.some((i) => i.q.section === "domain");
    const firstSec2Idx = hasBothSections ? qz.items.findIndex((i) => i.q.section === "domain") : -1;

    // Filtered indices for Question Navigator palette
    const palIndices = [];
    for (let i = 0; i < total; i++) {
      const it = qz.items[i];
      if (APP.paletteFilter === "unanswered" && it.selected !== null) continue;
      if (APP.paletteFilter === "flagged" && !it.flagged) continue;
      palIndices.push(i);
    }
    const visiblePalIndices = APP.paletteFilter === "all" ? palIndices.slice(palStart, palEnd) : palIndices.slice(0, 120);

    $main.innerHTML = `
      <div class="quiz-topbar">
        <div class="quiz-title-wrap">
          <strong>${escapeHtml(qz.title)}</strong>
          <span class="meta-chip ${qz.mode === "exam" ? "warning" : "accent"}">${qz.mode === "exam" ? "Exam" : "Practice"}</span>
          <span class="meta-chip tabular mono">Q ${qz.index + 1}/${total}</span>
          <span class="meta-chip tabular mono">${answeredCount} done</span>
        </div>
        <div class="quiz-top-actions">
          <span class="timer-pill ${timerWarn ? "warning" : ""}" id="quiz-timer-pill">
            ${icon("clock")} <span id="quiz-timer-text" class="tabular">${timerText}</span>
          </span>
          <button class="btn btn-sm mobile-pal-toggle" id="btn-toggle-pal" type="button">
            ${icon("grid")} ${APP.mobilePaletteOpen ? "Hide grid" : "Grid"}
          </button>
          <button class="btn btn-primary btn-sm" id="btn-submit-quiz" type="button">Finish</button>
          <button class="btn btn-ghost btn-sm" id="btn-exit-quiz" type="button">Save &amp; exit</button>
        </div>
      </div>

      <div class="quiz-layout">
        <div class="question-card">
          <div class="quiz-progress-bar" aria-label="${progressPct}% answered">
            <div class="quiz-progress-fill" style="width:${progressPct}%"></div>
          </div>
          <div class="q-meta-bar">
            <div class="q-meta-left">
              <span class="meta-chip ${q.section === "domain" ? "accent" : ""}">${escapeHtml(q.sectionLabel)}</span>
              <span class="meta-chip">${escapeHtml(q.groupTitle)}</span>
              ${q.type ? `<span class="meta-chip">${escapeHtml(q.type)}</span>` : ""}
            </div>
            <div class="q-meta-right">
              ${qz.mode === "exam" && item.selected !== null ? `<button class="btn btn-ghost btn-sm" id="btn-clear-choice" type="button">Clear choice</button>` : ""}
              ${qz.mode === "practice" ? `<button class="btn btn-ghost btn-sm" id="btn-q-notes" type="button">${icon("book")} Notes</button>` : ""}
              <button class="btn btn-sm ${item.flagged ? "warning" : ""}" id="btn-q-flag" type="button">
                ${icon("flag")} ${item.flagged ? "Flagged" : "Flag"}
              </button>
              <button class="btn btn-sm" id="btn-q-bookmark" type="button">
                ${qStat.bookmarked ? icon("bookmarkFilled") : icon("bookmark")} ${qStat.bookmarked ? "Saved" : "Save"}
              </button>
            </div>
          </div>

          <div class="q-stem">${renderRichText(q.question)}</div>

          <div class="options-list">
            ${["A", "B", "C", "D"].map((letter) => {
              let cls = "option-btn";
              if (showFeedback) {
                if (letter === item.answer) cls += " correct";
                else if (letter === item.selected) cls += " wrong";
              } else if (item.selected === letter) {
                cls += " selected";
              }
              return `
                <button class="${cls}" data-opt="${letter}" type="button" ${showFeedback ? "disabled" : ""}>
                  <span class="opt-letter">${letter}</span>
                  <span class="opt-body">${renderRichText(item.options[letter])}</span>
                </button>
              `;
            }).join("")}
          </div>

          ${showFeedback ? `
            <div class="explanation-box ${item.selected === item.answer ? "is-correct" : "is-wrong"}">
              <div class="explanation-title" style="color:${item.selected === item.answer ? "var(--success)" : "var(--danger)"}">
                ${item.selected === item.answer ? icon("check") + " Correct answer" : icon("xCircle") + ` Incorrect — correct option is ${item.answer}`}
              </div>
              <div class="explanation-text">${renderRichText(q.explanation)}</div>
            </div>
          ` : ""}

          <div class="q-footer">
            <div class="q-footer-nav">
              <button class="btn" id="btn-prev-q" type="button" ${qz.index === 0 ? "disabled" : ""}>${icon("arrowLeft")} Previous</button>
              ${qz.index < total - 1
                ? `<button class="btn btn-primary" id="btn-next-q" type="button">Next ${icon("arrowRight")}</button>`
                : `<button class="btn btn-primary" id="btn-finish-last" type="button">${icon("check")} Submit test</button>`}
            </div>
            <div class="kbd-bar">
              <span class="kbd-group"><kbd class="keycap">A</kbd>–<kbd class="keycap">D</kbd> answer</span>
              <span class="kbd-group"><kbd class="keycap">←</kbd><kbd class="keycap">→</kbd> step</span>
              <span class="kbd-group"><kbd class="keycap">F</kbd> flag</span>
              <span class="kbd-group"><kbd class="keycap">S</kbd> save</span>
            </div>
          </div>
        </div>

        <aside class="palette-card ${APP.mobilePaletteOpen ? "" : "mobile-collapsed"}">
          <div class="palette-head">
            <h4>Question navigator</h4>
            <span class="meta-chip tabular">${progressPct}% done</span>
          </div>

          ${hasBothSections && firstSec2Idx > 0 ? `
            <div class="pal-filters">
              <button class="pal-filter-btn ${qz.index < firstSec2Idx ? "active" : ""}" id="pal-jump-sec1" type="button">Sec I (1–${firstSec2Idx})</button>
              <button class="pal-filter-btn ${qz.index >= firstSec2Idx ? "active" : ""}" id="pal-jump-sec2" type="button">Sec II (${firstSec2Idx + 1}–${total})</button>
            </div>
          ` : ""}

          <div class="pal-filters">
            <button class="pal-filter-btn ${APP.paletteFilter === "all" ? "active" : ""}" data-pfilter="all" type="button">All (${total})</button>
            <button class="pal-filter-btn ${APP.paletteFilter === "unanswered" ? "active" : ""}" data-pfilter="unanswered" type="button">Unanswered (${unansweredCount})</button>
            <button class="pal-filter-btn ${APP.paletteFilter === "flagged" ? "active" : ""}" data-pfilter="flagged" type="button">Flagged (${flaggedCount})</button>
          </div>

          ${APP.paletteFilter === "all" && totalPalPages > 1 ? `
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;gap:6px;">
              <button class="btn btn-sm" id="pal-prev-page" type="button" ${qz.palettePage === 0 ? "disabled" : ""}>${icon("arrowLeft")}</button>
              <span style="font-size:12.5px;" class="tabular mono">${palStart + 1}–${palEnd} / ${total}</span>
              <button class="btn btn-sm" id="pal-next-page" type="button" ${qz.palettePage >= totalPalPages - 1 ? "disabled" : ""}>${icon("arrowRight")}</button>
            </div>
          ` : ""}

          <div class="palette-grid">
            ${visiblePalIndices.length === 0 ? `<div style="grid-column:1/-1;font-size:12.5px;color:var(--text-muted);padding:12px 0;text-align:center;">No questions in this filter.</div>` : ""}
            ${visiblePalIndices.map((i) => {
              const it = qz.items[i];
              let cls = "pal-cell";
              if (i === qz.index) cls += " current";
              if (it.flagged) cls += " flagged";
              if (it.selected !== null) {
                if (qz.mode === "practice") {
                  cls += it.selected === it.answer ? " correct" : " wrong";
                } else {
                  cls += " answered";
                }
              }
              return `<button class="${cls}" data-jump="${i}" type="button">${i + 1}</button>`;
            }).join("")}
          </div>
        </aside>
      </div>
    `;

    $main.querySelectorAll("[data-opt]").forEach((btn) => btn.addEventListener("click", () => selectOption(btn.dataset.opt)));
    document.getElementById("btn-prev-q").addEventListener("click", () => {
      if (qz.index > 0) { qz.index--; saveActiveSession(qz); renderQuiz(); window.scrollTo({ top: 0, behavior: "instant" }); }
    });
    const nextBtn = document.getElementById("btn-next-q");
    if (nextBtn) nextBtn.addEventListener("click", () => {
      qz.index++; saveActiveSession(qz); renderQuiz(); window.scrollTo({ top: 0, behavior: "instant" });
    });
    const finLast = document.getElementById("btn-finish-last");
    if (finLast) finLast.addEventListener("click", () => submitQuiz(false));
    document.getElementById("btn-submit-quiz").addEventListener("click", () => submitQuiz(false));
    document.getElementById("btn-exit-quiz").addEventListener("click", () => navigate("dashboard"));

    const clearChoiceBtn = document.getElementById("btn-clear-choice");
    if (clearChoiceBtn) clearChoiceBtn.addEventListener("click", () => {
      item.selected = null;
      saveActiveSession(qz);
      renderQuiz();
    });

    $main.querySelectorAll("[data-pfilter]").forEach((btn) => {
      btn.addEventListener("click", () => { APP.paletteFilter = btn.dataset.pfilter; renderQuiz(); });
    });
    const jumpSec1 = document.getElementById("pal-jump-sec1");
    if (jumpSec1) jumpSec1.addEventListener("click", () => { qz.index = 0; APP.paletteFilter = "all"; saveActiveSession(qz); renderQuiz(); });
    const jumpSec2 = document.getElementById("pal-jump-sec2");
    if (jumpSec2) jumpSec2.addEventListener("click", () => { qz.index = firstSec2Idx; APP.paletteFilter = "all"; saveActiveSession(qz); renderQuiz(); });

    const togglePal = document.getElementById("btn-toggle-pal");
    if (togglePal) togglePal.addEventListener("click", () => { APP.mobilePaletteOpen = !APP.mobilePaletteOpen; renderQuiz(); });

    document.getElementById("btn-q-flag").addEventListener("click", () => { item.flagged = !item.flagged; saveActiveSession(qz); renderQuiz(); });
    document.getElementById("btn-q-bookmark").addEventListener("click", () => {
      const saved = toggleBookmark(q.id);
      showToast(saved ? "Question saved to bookmarks" : "Removed from bookmarks");
      renderQuiz();
    });
    const notesBtn = document.getElementById("btn-q-notes");
    if (notesBtn) notesBtn.addEventListener("click", () => openSubtopicNotesModal(q.subtopicId));

    $main.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        qz.index = parseInt(btn.dataset.jump, 10);
        APP.mobilePaletteOpen = false;
        saveActiveSession(qz);
        renderQuiz();
        window.scrollTo({ top: 0, behavior: "instant" });
      });
    });
    const palPrev = document.getElementById("pal-prev-page");
    if (palPrev) palPrev.addEventListener("click", () => { qz.index = Math.max(0, (qz.palettePage - 1) * PAL_SIZE); saveActiveSession(qz); renderQuiz(); });
    const palNext = document.getElementById("pal-next-page");
    if (palNext) palNext.addEventListener("click", () => { qz.index = Math.min(total - 1, (qz.palettePage + 1) * PAL_SIZE); saveActiveSession(qz); renderQuiz(); });
  }

  function selectOption(letter) {
    const qz = APP.quiz;
    if (!qz || qz.submitted) return;
    const item = qz.items[qz.index];
    if (qz.mode === "practice" && item.selected !== null) return;
    item.selected = letter;
    if (qz.mode === "practice") recordAnswerStat(item.q.id, letter === item.answer);
    saveActiveSession(qz);
    renderQuiz();
  }

  // Save session if user closes/refreshes tab mid-test
  window.addEventListener("beforeunload", () => {
    if (APP.quiz && !APP.quiz.submitted) saveActiveSession(APP.quiz);
  });

  // Keyboard Shortcuts
  document.addEventListener("keydown", (e) => {
    if (APP.view !== "quiz" || !APP.quiz || APP.quiz.submitted) return;
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (!$modalBackdrop.classList.contains("hidden")) {
      if (e.key === "Escape") closeModal();
      return;
    }
    const key = e.key.toLowerCase();
    const map = { a: "A", b: "B", c: "C", d: "D", "1": "A", "2": "B", "3": "C", "4": "D" };
    if (map[key]) {
      e.preventDefault();
      selectOption(map[key]);
    } else if (e.key === "ArrowRight") {
      if (APP.quiz.index < APP.quiz.items.length - 1) { APP.quiz.index++; saveActiveSession(APP.quiz); renderQuiz(); }
    } else if (e.key === "ArrowLeft") {
      if (APP.quiz.index > 0) { APP.quiz.index--; saveActiveSession(APP.quiz); renderQuiz(); }
    } else if (key === "f") {
      APP.quiz.items[APP.quiz.index].flagged = !APP.quiz.items[APP.quiz.index].flagged;
      saveActiveSession(APP.quiz);
      renderQuiz();
    } else if (key === "s") {
      const q = APP.quiz.items[APP.quiz.index].q;
      const saved = toggleBookmark(q.id);
      showToast(saved ? "Question saved to bookmarks" : "Removed from bookmarks");
      renderQuiz();
    }
  });

  // 6. RESULTS & SECTION I / SECTION II ANALYTICS
  function renderResults() {
    const r = APP.lastResult;
    if (!r) return navigate("dashboard");

    const filteredItems = r.items.map((it, idx) => ({ it, idx })).filter(({ it }) => {
      if (APP.reviewFilter === "wrong") return it.selected !== null && it.selected !== it.answer;
      if (APP.reviewFilter === "correct") return it.selected === it.answer;
      if (APP.reviewFilter === "skipped") return it.selected === null;
      if (APP.reviewFilter === "flagged") return it.flagged;
      return true;
    });

    const cPct = r.secStats.common.total ? Math.round((r.secStats.common.correct / r.secStats.common.total) * 100) : null;
    const dPct = r.secStats.domain.total ? Math.round((r.secStats.domain.correct / r.secStats.domain.total) * 100) : null;
    const avgSec = r.total ? Math.round(r.durationSec / r.total) : 0;
    const bandLabel = r.pct >= 85 ? "Distinction · Top Talent Pool"
      : r.pct >= 70 ? "Proficient · Strong Readiness"
      : r.pct >= 55 ? "Competent · Close Weak Gaps"
      : "Below Threshold · Focused Revision Needed";
    const weakestGroup = r.groups.length > 1
      ? r.groups.slice().sort((a, b) => (a.correct / Math.max(a.total, 1)) - (b.correct / Math.max(b.total, 1)))[0]
      : null;

    $main.innerHTML = `
      <div class="section-header">
        <div>
          <h1>Test results &amp; answer review</h1>
          <p>${escapeHtml(r.title)} · ${escapeHtml(r.subtitle)}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${r.wrong > 0 ? `<button class="btn btn-primary" id="btn-retry-wrong-now" type="button">Retry ${r.wrong} missed</button>` : ""}
          ${weakestGroup && weakestGroup.correct < weakestGroup.total ? `<button class="btn" id="btn-drill-weakest" type="button">Drill weakest: ${escapeHtml(weakestGroup.label)}</button>` : ""}
          <button class="btn" id="btn-res-home" type="button">Back to overview</button>
        </div>
      </div>

      <div class="results-top">
        <div class="panel score-summary">
          <div class="score-figure ${r.pct < 55 ? "low" : ""} tabular">${r.pct}%</div>
          <div>
            <h3 style="margin:0 0 8px;font-size:17px;font-weight:600;">${bandLabel}</h3>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <span class="meta-chip success tabular">${r.correct} correct</span>
              <span class="meta-chip danger tabular">${r.wrong} incorrect</span>
              <span class="meta-chip tabular">${r.skipped} skipped</span>
              <span class="meta-chip mono tabular">${formatDuration(r.durationSec)} (~${avgSec}s/Q)</span>
            </div>
          </div>
        </div>

        <div class="panel">
          <div style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">HEC section breakdown</div>
          <div class="section-split-grid">
            <div class="section-score-tile">
              <div style="font-size:12.5px;color:var(--text-muted);">Section I · Common Core</div>
              <div style="font-size:22px;font-weight:600;margin-top:4px;" class="tabular mono">
                ${r.secStats.common.total ? `${r.secStats.common.correct}/${r.secStats.common.total} (${cPct}%)` : "—"}
              </div>
            </div>
            <div class="section-score-tile">
              <div style="font-size:12.5px;color:var(--text-muted);">Section II · Domain Core</div>
              <div style="font-size:22px;font-weight:600;margin-top:4px;color:var(--accent-ink);" class="tabular mono">
                ${r.secStats.domain.total ? `${r.secStats.domain.correct}/${r.secStats.domain.total} (${dPct}%)` : "—"}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="card" style="margin-bottom:24px;">
        <h3 style="margin:0 0 12px;font-size:15px;font-weight:600;">Subject &amp; course breakdown</h3>
        ${r.groups.map((row) => {
          const p = row.total ? Math.round((row.correct / row.total) * 100) : 0;
          return `
            <div class="breakdown-row">
              <span><strong>${escapeHtml(row.label)}</strong></span>
              <div class="progress-track"><div class="progress-fill" style="width:${p}%"></div></div>
              <span class="tabular mono" style="text-align:right;">${row.correct}/${row.total} (${p}%)</span>
            </div>
          `;
        }).join("")}
      </div>

      <div class="section-header">
        <div><h2>Question review (${filteredItems.length})</h2></div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${APP.reviewFilter === "all" ? "active" : ""}" data-rf="all" type="button">All (${r.total})</button>
        <button class="tab-btn ${APP.reviewFilter === "wrong" ? "active" : ""}" data-rf="wrong" type="button">Incorrect (${r.wrong})</button>
        <button class="tab-btn ${APP.reviewFilter === "correct" ? "active" : ""}" data-rf="correct" type="button">Correct (${r.correct})</button>
        <button class="tab-btn ${APP.reviewFilter === "skipped" ? "active" : ""}" data-rf="skipped" type="button">Skipped (${r.skipped})</button>
        <button class="tab-btn ${APP.reviewFilter === "flagged" ? "active" : ""}" data-rf="flagged" type="button">Flagged (${r.items.filter((i) => i.flagged).length})</button>
      </div>

      <div>
        ${filteredItems.length === 0 ? `<div class="card" style="text-align:center;color:var(--text-muted);">No questions in this filter.</div>` : ""}
        ${filteredItems.slice(0, 200).map(({ it, idx }) => {
          const isCorrect = it.selected === it.answer;
          const isSkipped = it.selected === null;
          const cls = isSkipped ? "rev-skipped" : isCorrect ? "rev-correct" : "rev-wrong";
          return `
            <div class="review-item ${cls}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
                <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                  <strong class="mono">#${idx + 1}</strong>
                  <span class="meta-chip ${it.q.section === "domain" ? "accent" : ""}">${escapeHtml(it.q.sectionLabel)}</span>
                  <span class="meta-chip">${escapeHtml(it.q.groupTitle)}</span>
                  ${it.flagged ? `<span class="meta-chip warning">Flagged</span>` : ""}
                </div>
                <span class="meta-chip ${isSkipped ? "" : isCorrect ? "success" : "danger"}">
                  ${isSkipped ? "Skipped" : isCorrect ? "Correct" : `Selected ${it.selected} · Answer ${it.answer}`}
                </span>
              </div>
              <div class="q-stem" style="font-size:14.5px;margin-bottom:12px;">${renderRichText(it.q.question)}</div>
              <div style="display:flex;flex-direction:column;gap:6px;font-size:14px;margin-bottom:10px;">
                ${["A", "B", "C", "D"].map((k) => {
                  const isAns = k === it.answer;
                  const isUser = k === it.selected;
                  let style = "padding:8px 12px;border-radius:6px;border:1px solid var(--border);";
                  if (isAns) style = "padding:8px 12px;border-radius:6px;border:1px solid var(--success-border);background:var(--success-soft);font-weight:500;";
                  else if (isUser) style = "padding:8px 12px;border-radius:6px;border:1px solid var(--danger-border);background:var(--danger-soft);";
                  return `<div style="${style}"><strong class="mono">${k})</strong> ${formatInline(it.options[k])}</div>`;
                }).join("")}
              </div>
              <div class="explanation-box" style="margin-top:8px;padding:12px 14px;">
                <div class="explanation-text"><strong>Explanation:</strong> ${renderRichText(it.q.explanation)}</div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    document.getElementById("btn-res-home").addEventListener("click", () => navigate("dashboard"));
    const weakBtn = document.getElementById("btn-drill-weakest");
    if (weakBtn && weakestGroup) {
      weakBtn.addEventListener("click", () => {
        const pool = weakestGroup.section === "domain"
          ? (QUESTIONS_BY_COURSE[weakestGroup.key] || [])
          : (QUESTIONS_BY_CORE2027[weakestGroup.key] || QUESTIONS_BY_SUBJECT[weakestGroup.key] || []);
        startQuiz({
          title: `Targeted Drill · ${weakestGroup.label}`,
          subtitle: `Strengthen your weakest section (${pool.length} MCQs)`,
          questions: sampleFresh(pool, Math.min(25, pool.length)),
          mode: "practice",
          timeLimitMin: 0,
          shuffleQuestions: true,
          shuffleOptions: true,
        });
      });
    }
    const retryBtn = document.getElementById("btn-retry-wrong-now");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => {
        const wrongQs = r.items.filter((i) => i.selected !== null && i.selected !== i.answer).map((i) => i.q);
        startQuiz({
          title: `${r.title} · Retry Missed`,
          subtitle: `${wrongQs.length} missed MCQs`,
          questions: wrongQs,
          mode: "practice",
          timeLimitMin: 0,
          shuffleQuestions: true,
          shuffleOptions: true,
        });
      });
    }
    $main.querySelectorAll("[data-rf]").forEach((btn) => {
      btn.addEventListener("click", () => { APP.reviewFilter = btn.dataset.rf; renderResults(); });
    });
  }

  // 7. COMPLETE MCQ BANK EXPLORER
  function renderBankExplorer() {
    const query = APP.bankSearch.trim().toLowerCase();
    const filtered = ALL_QUESTIONS.filter((q) => {
      if (APP.bankSection !== "all" && q.section !== APP.bankSection) return false;
      if (APP.bankFilterId !== "all") {
        if (q.section === "common" && q.subjectId !== APP.bankFilterId) return false;
        if (q.section === "domain" && q.trackId !== APP.bankFilterId) return false;
      }
      const st = getQStat(q.id);
      if (APP.bankStatus === "wrong" && st.lastCorrect !== false) return false;
      if (APP.bankStatus === "bookmarked" && !st.bookmarked) return false;
      if (APP.bankStatus === "mastered" && st.lastCorrect !== true) return false;
      if (APP.bankStatus === "unanswered" && st.attempts > 0) return false;
      if (query) {
        const hay = `${q.question} ${q.options.A} ${q.options.B} ${q.options.C} ${q.options.D} ${q.explanation} ${q.subtopicTitle} ${q.groupTitle}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const PAGE_SIZE = 25;
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (APP.bankPage > totalPages) APP.bankPage = 1;
    const start = (APP.bankPage - 1) * PAGE_SIZE;
    const slice = filtered.slice(start, start + PAGE_SIZE);

    $main.innerHTML = `
      <div class="section-header">
        <div>
          <h1>Complete MCQ Bank (${ALL_QUESTIONS.length.toLocaleString()} questions)</h1>
          <p>Search across all 10 Section I Common Core subjects and all 6 Section II HEC Degree Tracks.</p>
        </div>
        <button class="btn btn-primary" id="btn-quiz-filtered" type="button" ${filtered.length === 0 ? "disabled" : ""}>
          ${icon("play")} Quiz filtered (${filtered.length.toLocaleString()})
        </button>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="form-grid">
          <div class="form-group">
            <label for="exp-search">Search questions &amp; explanations</label>
            <input id="exp-search" class="input" type="text" placeholder="Search keyword" value="${escapeHtml(APP.bankSearch)}" />
          </div>
          <div class="form-group">
            <label for="exp-section">HEC section</label>
            <select id="exp-section" class="select">
              <option value="all" ${APP.bankSection === "all" ? "selected" : ""}>All sections (${ALL_QUESTIONS.length})</option>
              <option value="common" ${APP.bankSection === "common" ? "selected" : ""}>Section I · Common Core (${COMMON_BANK.questions.length})</option>
              <option value="domain" ${APP.bankSection === "domain" ? "selected" : ""}>Section II · Domain Core (${(DOMAIN_DATA.questions || []).length})</option>
            </select>
          </div>
          <div class="form-group">
            <label for="exp-filter">Subject or degree track</label>
            <select id="exp-filter" class="select">
              <option value="all">All subjects &amp; degrees</option>
              <optgroup label="Section II · Degree Tracks">
                ${(DOMAIN_DATA.tracks || []).map((t) => `<option value="${t.trackId}" ${APP.bankFilterId === t.trackId ? "selected" : ""}>${t.code} · ${escapeHtml(t.name)} (${(QUESTIONS_BY_TRACK[t.trackId] || []).length})</option>`).join("")}
              </optgroup>
              <optgroup label="Section I · Common Core">
                ${COMMON_BANK.subjects.map((s) => `<option value="${s.id}" ${APP.bankFilterId === s.id ? "selected" : ""}>${s.num}. ${escapeHtml(s.short)} (${s.questionCount})</option>`).join("")}
              </optgroup>
            </select>
          </div>
          <div class="form-group">
            <label for="exp-status">Status</label>
            <select id="exp-status" class="select">
              <option value="all" ${APP.bankStatus === "all" ? "selected" : ""}>All</option>
              <option value="unanswered" ${APP.bankStatus === "unanswered" ? "selected" : ""}>Unanswered</option>
              <option value="mastered" ${APP.bankStatus === "mastered" ? "selected" : ""}>Mastered</option>
              <option value="wrong" ${APP.bankStatus === "wrong" ? "selected" : ""}>Incorrect</option>
              <option value="bookmarked" ${APP.bankStatus === "bookmarked" ? "selected" : ""}>Saved</option>
            </select>
          </div>
        </div>
        <div style="margin-top:12px;">
          <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:13.5px;">
            <input type="checkbox" id="exp-show-ans" ${APP.bankShowAnswers ? "checked" : ""} /> Show answers &amp; explanations inline
          </label>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;font-size:13.5px;color:var(--text-secondary);gap:8px;flex-wrap:wrap;">
        <span class="tabular">Showing <strong>${filtered.length ? start + 1 : 0}–${Math.min(start + PAGE_SIZE, filtered.length)}</strong> of <strong>${filtered.length.toLocaleString()}</strong></span>
        <div style="display:flex;gap:6px;align-items:center;">
          <button class="btn btn-sm" id="exp-prev" type="button" ${APP.bankPage <= 1 ? "disabled" : ""}>${icon("arrowLeft")} Prev</button>
          <span class="tabular mono">Page ${APP.bankPage}/${totalPages}</span>
          <button class="btn btn-sm" id="exp-next" type="button" ${APP.bankPage >= totalPages ? "disabled" : ""}>Next ${icon("arrowRight")}</button>
        </div>
      </div>

      ${slice.map((q) => {
        const st = getQStat(q.id);
        return `
          <div class="review-item">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <span class="meta-chip ${q.section === "domain" ? "accent" : ""}">${escapeHtml(q.sectionLabel)}</span>
                <span class="meta-chip">${escapeHtml(q.groupTitle)}</span>
                ${q.type ? `<span class="meta-chip">${escapeHtml(q.type)}</span>` : ""}
              </div>
              <button class="btn btn-sm" data-exp-bm="${q.id}" type="button">
                ${st.bookmarked ? icon("bookmarkFilled") : icon("bookmark")} ${st.bookmarked ? "Saved" : "Save"}
              </button>
            </div>
            <div class="q-stem" style="font-size:14.5px;margin-bottom:10px;">${renderRichText(q.question)}</div>
            <div style="display:grid;gap:6px;font-size:14px;">
              ${["A", "B", "C", "D"].map((k) => {
                const isAns = APP.bankShowAnswers && k === q.answer;
                const style = isAns
                  ? "padding:8px 12px;border-radius:6px;border:1px solid var(--success-border);background:var(--success-soft);font-weight:500;"
                  : "padding:8px 12px;border-radius:6px;border:1px solid var(--border);";
                return `<div style="${style}"><strong class="mono">${k})</strong> ${formatInline(q.options[k])}</div>`;
              }).join("")}
            </div>
            ${APP.bankShowAnswers ? `
              <div class="explanation-box" style="margin-top:10px;padding:12px 14px;">
                <div class="explanation-text"><strong>Answer ${q.answer}:</strong> ${renderRichText(q.explanation)}</div>
              </div>
            ` : ""}
          </div>
        `;
      }).join("")}
    `;

    const searchInput = document.getElementById("exp-search");
    let debounce = null;
    searchInput.addEventListener("input", () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => {
        APP.bankSearch = searchInput.value;
        APP.bankPage = 1;
        renderBankExplorer();
        const el = document.getElementById("exp-search");
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      }, 220);
    });
    document.getElementById("exp-section").addEventListener("change", (e) => { APP.bankSection = e.target.value; APP.bankPage = 1; renderBankExplorer(); });
    document.getElementById("exp-filter").addEventListener("change", (e) => { APP.bankFilterId = e.target.value; APP.bankPage = 1; renderBankExplorer(); });
    document.getElementById("exp-status").addEventListener("change", (e) => { APP.bankStatus = e.target.value; APP.bankPage = 1; renderBankExplorer(); });
    document.getElementById("exp-show-ans").addEventListener("change", (e) => { APP.bankShowAnswers = e.target.checked; renderBankExplorer(); });
    document.getElementById("exp-prev").addEventListener("click", () => { if (APP.bankPage > 1) { APP.bankPage--; renderBankExplorer(); window.scrollTo(0, 0); } });
    document.getElementById("exp-next").addEventListener("click", () => { if (APP.bankPage < totalPages) { APP.bankPage++; renderBankExplorer(); window.scrollTo(0, 0); } });
    document.getElementById("btn-quiz-filtered").addEventListener("click", () => {
      startQuiz({
        title: query ? `Search Quiz · "${APP.bankSearch}"` : "Filtered Bank Quiz",
        subtitle: `${filtered.length} matching MCQs`,
        questions: filtered,
        mode: "practice",
        timeLimitMin: 0,
        shuffleQuestions: true,
        shuffleOptions: true,
      });
    });
    $main.querySelectorAll("[data-exp-bm]").forEach((btn) => {
      btn.addEventListener("click", () => { toggleBookmark(btn.dataset.expBm); renderBankExplorer(); });
    });
  }

  // 8. PART B: AI PROMPT-WRITING SIMULATOR
  function countWords(str) {
    const t = (str || "").trim();
    return t ? t.split(/\s+/).length : 0;
  }

  function renderPartB() {
    const track = getActiveTrack();
    const drill = (PART_B.drills || []).find((d) => d.id === APP.partBDrillId) || PART_B.drills[0];
    const draft = PROGRESS.partBDrafts[drill.id] || "";
    const words = countWords(draft);
    const rubricState = PROGRESS.partBRubric[drill.id] || {};
    const estScore = (PART_B.rubric || []).reduce((acc, r) => acc + (rubricState[r.code] ? r.maxMarks : 0), 0);

    let wordCls = "warning";
    let wordHint = "Target 300–600 words (sweet spot 400–520)";
    if (words >= 400 && words <= 520) { wordCls = "success"; wordHint = "Within ideal 400–520 word range"; }
    else if (words >= 300 && words <= 600) { wordCls = "accent"; wordHint = "Within 300–600 word target"; }
    else if (words > 600) { wordCls = "danger"; wordHint = "Over 600-word soft target"; }

    const personalizedBlueprint = (PART_B.blueprint || "").replace(
      "[domain + systems architect]",
      `senior systems architect advising a ${track.partBPersona || track.name + " graduate"}`
    );

    $main.innerHTML = `
      <div class="section-header">
        <div>
          <h1>Part B · AI Prompt-Writing Simulator (${track.code})</h1>
          <p>30 minutes · 100 marks · Locked-down plain-text workspace with C1–C5 rubric audit and auto-saved drafts.</p>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="timer-pill ${APP.partBTimerSec <= 300 ? "warning" : ""}" id="partb-timer">
            ${icon("clock")} <span id="partb-timer-text" class="tabular">${formatDuration(APP.partBTimerSec)}</span>
          </span>
          <button class="btn btn-primary btn-sm" id="pb-timer-toggle" type="button">${APP.partBTimerRunning ? "Pause timer" : "Start 30-min timer"}</button>
          <button class="btn btn-sm" id="pb-timer-reset" type="button">Reset</button>
        </div>
      </div>

      <div class="tabs">
        ${(PART_B.drills || []).map((d) => `
          <button class="tab-btn ${d.id === drill.id ? "active" : ""}" data-pb-drill="${d.id}" type="button">
            Drill ${d.num}: ${escapeHtml(d.focus)}
          </button>
        `).join("")}
      </div>

      <div class="partb-grid">
        <div style="display:flex;flex-direction:column;gap:16px;">
          <div class="card">
            <span class="meta-chip accent" style="margin-bottom:8px;">Drill ${drill.num} · ${escapeHtml(drill.focus)} · ${track.code} Perspective</span>
            <h3 style="margin:0 0 8px;font-size:16px;font-weight:600;">${escapeHtml(drill.title)}</h3>
            <p style="margin:0;color:var(--text-secondary);font-size:14px;">${escapeHtml(drill.scenario)}</p>
          </div>

          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
              <strong style="font-size:14px;">Plain-text exam editor</strong>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn btn-sm" id="pb-insert-bp" type="button">Insert ${track.code} Blueprint</button>
                <button class="btn btn-ghost btn-sm" id="pb-clear-draft" type="button">Clear</button>
              </div>
            </div>
            <textarea id="pb-editor" class="textarea prompt-editor" placeholder="Write your structured 400–520 word AI prompt as a ${escapeHtml(track.name)} graduate">${escapeHtml(draft)}</textarea>
            <div class="word-meter">
              <span class="meta-chip ${wordCls} tabular mono" id="pb-word-badge">${words} words</span>
              <span style="color:var(--text-muted);" id="pb-word-hint">${wordHint}</span>
            </div>
          </div>

          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <strong style="font-size:14px;">C1–C5 self-check rubric</strong>
              <span class="meta-chip ${estScore >= 80 ? "success" : "accent"} tabular mono">${estScore} / 100</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${(PART_B.rubric || []).map((r) => `
                <label class="check-chip" style="align-items:flex-start;">
                  <input type="checkbox" data-pb-rubric="${r.code}" ${rubricState[r.code] ? "checked" : ""} style="margin-top:4px;" />
                  <span>
                    <strong>${r.code}: ${escapeHtml(r.name)} (${r.marks} marks)</strong><br/>
                    <small style="color:var(--text-secondary);">${escapeHtml(r.details)}</small>
                  </span>
                </label>
              `).join("")}
            </div>
          </div>
        </div>

        <div class="card">
          <div class="tabs">
            <button class="tab-btn ${APP.partBTab === "blueprint" ? "active" : ""}" data-pb-tab="blueprint" type="button">6-Block Blueprint</button>
            <button class="tab-btn ${APP.partBTab === "keypoints" ? "active" : ""}" data-pb-tab="keypoints" type="button">Drill key points</button>
            <button class="tab-btn ${APP.partBTab === "worked" ? "active" : ""}" data-pb-tab="worked" type="button">Sailaab Alert (95/100)</button>
            <button class="tab-btn ${APP.partBTab === "cheat" ? "active" : ""}" data-pb-tab="cheat" type="button">Cheat sheet</button>
          </div>

          <div>
            ${APP.partBTab === "blueprint" ? `
              <p style="margin-top:0;font-size:13.5px;color:var(--text-secondary);"><strong>30-minute time allocation</strong></p>
              <ul class="notes-list" style="margin-bottom:16px;font-size:13.5px;">
                ${(PART_B.timeStrategy || []).map((t) => `<li><strong>${escapeHtml(t.range)} (${escapeHtml(t.phase)}):</strong> ${escapeHtml(t.desc)}</li>`).join("")}
              </ul>
              <pre class="code-block" style="white-space:pre-wrap;">${escapeHtml(personalizedBlueprint)}</pre>
            ` : APP.partBTab === "keypoints" ? `
              <h4 style="margin:0 0 10px;font-weight:600;">Required points for Drill ${drill.num}</h4>
              <ul class="notes-list">${drill.checklist.map((c) => `<li>${formatInline(c)}</li>`).join("")}</ul>
            ` : APP.partBTab === "worked" ? `
              <h4 style="margin:0 0 6px;font-weight:600;">${escapeHtml(PART_B.workedExample.title)}</h4>
              <p style="font-size:13.5px;color:var(--text-secondary);">${escapeHtml(PART_B.workedExample.scenario)}</p>
              <div class="explanation-box is-wrong" style="margin:12px 0;">
                <div class="explanation-title" style="color:var(--danger);">Weak prompt (~25/100)</div>
                <p style="margin:0 0 6px;font-size:13.5px;">${escapeHtml(PART_B.workedExample.weakPrompt)}</p>
                <small style="color:var(--text-secondary);">${escapeHtml(PART_B.workedExample.weakReason)}</small>
              </div>
              <div style="margin-top:12px;">
                <strong style="color:var(--success);display:block;margin-bottom:8px;font-size:13.5px;">Model high-scoring prompt (95/100 across C1–C5)</strong>
                <pre class="code-block" style="white-space:pre-wrap;font-size:12.5px;">${escapeHtml(PART_B.workedExample.strongPrompt)}</pre>
              </div>
            ` : `
              <h4 style="margin:0 0 8px;font-weight:600;">Common traps</h4>
              <ul class="notes-list" style="margin-bottom:16px;">${(PART_B.traps || []).map((t) => `<li>${formatInline(t)}</li>`).join("")}</ul>
              <h4 style="margin:0 0 8px;font-weight:600;">Revision cheat sheet</h4>
              <ul class="notes-list">${(PART_B.cheatSheet || []).map((c) => `<li>${formatInline(c)}</li>`).join("")}</ul>
            `}
          </div>
        </div>
      </div>
    `;

    $main.querySelectorAll("[data-pb-drill]").forEach((b) => b.addEventListener("click", () => { APP.partBDrillId = b.dataset.pbDrill; renderPartB(); }));
    $main.querySelectorAll("[data-pb-tab]").forEach((b) => b.addEventListener("click", () => { APP.partBTab = b.dataset.pbTab; renderPartB(); }));

    const editor = document.getElementById("pb-editor");
    editor.addEventListener("input", () => {
      PROGRESS.partBDrafts[drill.id] = editor.value;
      saveProgress();
      const w = countWords(editor.value);
      const badge = document.getElementById("pb-word-badge");
      const hint = document.getElementById("pb-word-hint");
      badge.textContent = `${w} words`;
      badge.className = "meta-chip tabular mono " + (w >= 400 && w <= 520 ? "success" : w >= 300 && w <= 600 ? "accent" : w > 600 ? "danger" : "warning");
      hint.textContent = w >= 400 && w <= 520 ? "Within ideal 400–520 word range" : w >= 300 && w <= 600 ? "Within 300–600 word target" : w > 600 ? "Over 600-word soft target" : "Target 300–600 words (sweet spot 400–520)";
    });

    document.getElementById("pb-insert-bp").addEventListener("click", () => {
      if (editor.value.trim() && !confirm("Replace current draft with the 6-Block Blueprint?")) return;
      editor.value = personalizedBlueprint;
      PROGRESS.partBDrafts[drill.id] = editor.value;
      saveProgress();
      renderPartB();
      showToast("6-Block Blueprint inserted");
    });

    document.getElementById("pb-clear-draft").addEventListener("click", () => {
      if (!confirm("Clear your draft for this drill?")) return;
      PROGRESS.partBDrafts[drill.id] = "";
      saveProgress();
      renderPartB();
    });

    $main.querySelectorAll("[data-pb-rubric]").forEach((cb) => {
      cb.addEventListener("change", () => {
        if (!PROGRESS.partBRubric[drill.id]) PROGRESS.partBRubric[drill.id] = {};
        PROGRESS.partBRubric[drill.id][cb.dataset.pbRubric] = cb.checked;
        saveProgress();
        renderPartB();
      });
    });

    document.getElementById("pb-timer-toggle").addEventListener("click", () => {
      if (APP.partBTimerRunning) {
        clearInterval(APP.partBTimerHandle);
        APP.partBTimerRunning = false;
      } else {
        APP.partBTimerRunning = true;
        APP.partBTimerHandle = setInterval(() => {
          if (APP.partBTimerSec > 0) {
            APP.partBTimerSec--;
            const el = document.getElementById("partb-timer-text");
            const wrap = document.getElementById("partb-timer");
            if (el) el.textContent = formatDuration(APP.partBTimerSec);
            if (wrap) wrap.classList.toggle("warning", APP.partBTimerSec <= 300);
          } else {
            clearInterval(APP.partBTimerHandle);
            APP.partBTimerRunning = false;
            showToast("30 minutes complete — audit against C1–C5 rubric");
            if (APP.view === "partb") renderPartB();
          }
        }, 1000);
      }
      renderPartB();
    });

    document.getElementById("pb-timer-reset").addEventListener("click", () => {
      clearInterval(APP.partBTimerHandle);
      APP.partBTimerRunning = false;
      APP.partBTimerSec = 30 * 60;
      renderPartB();
    });
  }

  // 9. MASTER RESOURCES HUB
  function renderResources() {
    const totalMaster = MASTER_RESOURCES.reduce((a, g) => a + g.links.length, 0);
    const allSubLinks = [];
    COMMON_BANK.subjects.forEach((s) => {
      s.subtopics.forEach((st) => {
        st.resources.forEach((r) => {
          allSubLinks.push({ subjectId: s.id, subjectNum: s.num, subjectShort: s.short, subtopicTitle: st.title, title: r.title, url: r.url });
        });
      });
    });

    const q = APP.resSearch.trim().toLowerCase();

    $main.innerHTML = `
      <div class="section-header">
        <div>
          <h1>Master resources &amp; topic references</h1>
          <p>${totalMaster} curated playlists and practice platforms from File 00 plus ${allSubLinks.length} subtopic reference links from Files 01–10.</p>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${APP.resTab === "master" ? "active" : ""}" data-rtab="master" type="button">File 00 Master Resources (${totalMaster})</button>
        <button class="tab-btn ${APP.resTab === "subtopic" ? "active" : ""}" data-rtab="subtopic" type="button">Subtopic web links (${allSubLinks.length})</button>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="form-grid">
          <div class="form-group">
            <label for="res-search">Search resources</label>
            <input id="res-search" class="input" type="text" placeholder="Search playlist or site" value="${escapeHtml(APP.resSearch)}" />
          </div>
          <div class="form-group">
            <label for="res-subj">Subject</label>
            <select id="res-subj" class="select">
              <option value="all">All subjects</option>
              ${MASTER_RESOURCES.map((g) => `<option value="${g.subjectId}" ${APP.resSubject === g.subjectId ? "selected" : ""}>File ${g.fileNum}: ${escapeHtml(g.title)}</option>`).join("")}
            </select>
          </div>
          ${APP.resTab === "master" ? `
            <div class="form-group">
              <label for="res-cat">Category</label>
              <select id="res-cat" class="select">
                <option value="all" ${APP.resCat === "all" ? "selected" : ""}>All categories</option>
                <option value="English" ${APP.resCat === "English" ? "selected" : ""}>YouTube (English)</option>
                <option value="Hindi / Urdu" ${APP.resCat === "Hindi / Urdu" ? "selected" : ""}>YouTube (Hindi / Urdu)</option>
                <option value="Practice / Guide" ${APP.resCat === "Practice / Guide" ? "selected" : ""}>Practice sites &amp; guides</option>
              </select>
            </div>
          ` : ""}
        </div>
      </div>

      ${APP.resTab === "master" ? MASTER_RESOURCES.filter((g) => APP.resSubject === "all" || g.subjectId === APP.resSubject).map((g) => {
        const links = g.links.filter((lk) => {
          if (APP.resCat !== "all" && lk.category !== APP.resCat) return false;
          if (q && !(lk.title + " " + lk.url + " " + g.title).toLowerCase().includes(q)) return false;
          return true;
        });
        if (!links.length) return "";
        return `
          <div style="margin-bottom:24px;">
            <h3 style="margin:0 0 10px;font-size:16px;font-weight:600;">File ${g.fileNum} · ${escapeHtml(g.title)}</h3>
            <div class="resource-grid">
              ${links.map((lk) => `
                <a class="resource-link-card" href="${escapeHtml(lk.url)}" target="_blank" rel="noopener noreferrer">
                  <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
                    <span class="meta-chip">${lk.kind === "youtube" ? icon("video") + " YouTube · " + lk.category : icon("globe") + " " + lk.category}</span>
                    ${icon("external")}
                  </div>
                  <strong>${escapeHtml(lk.title)}</strong>
                  <small>${escapeHtml(lk.url)}</small>
                </a>
              `).join("")}
            </div>
          </div>
        `;
      }).join("") : `
        <div class="resource-grid">
          ${allSubLinks.filter((r) => {
            if (APP.resSubject !== "all" && r.subjectId !== APP.resSubject) return false;
            if (q && !(r.title + " " + r.subtopicTitle + " " + r.url).toLowerCase().includes(q)) return false;
            return true;
          }).map((r) => `
            <a class="resource-link-card" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">
              <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
                <span class="meta-chip">${r.subjectNum}. ${escapeHtml(r.subjectShort)}</span>
                ${icon("external")}
              </div>
              <strong>${escapeHtml(r.title)}</strong>
              <small>${escapeHtml(r.subtopicTitle)}</small>
            </a>
          `).join("")}
        </div>
      `}
    `;

    $main.querySelectorAll("[data-rtab]").forEach((b) => b.addEventListener("click", () => { APP.resTab = b.dataset.rtab; renderResources(); }));
    const rSearch = document.getElementById("res-search");
    let deb = null;
    rSearch.addEventListener("input", () => {
      clearTimeout(deb);
      deb = setTimeout(() => {
        APP.resSearch = rSearch.value;
        renderResources();
        const el = document.getElementById("res-search");
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      }, 200);
    });
    document.getElementById("res-subj").addEventListener("change", (e) => { APP.resSubject = e.target.value; renderResources(); });
    const rCat = document.getElementById("res-cat");
    if (rCat) rCat.addEventListener("change", (e) => { APP.resCat = e.target.value; renderResources(); });
  }

  // Boot with Hash Route Support
  initTrackSelectors();
  const initHash = (window.location.hash || "").replace(/^#/, "");
  const initialView = initHash === "overview" || initHash === "" ? "dashboard" : (VALID_VIEWS.includes(initHash) ? initHash : "dashboard");
  APP.view = initialView;
  setActiveNav(initialView);
  render();
})();
