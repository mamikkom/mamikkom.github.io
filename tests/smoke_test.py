#!/usr/bin/env python3
"""마미꼼 정적 앱 스모크 테스트

- app.js 문법/실행 확인 (QuickJS)
- 주수·D-day·검사일·이벤트 상태 등 핵심 계산 검증
- 데이터 무결성(중복 ID, 주차 범위, 카테고리) 검증
- 최소 DOM 스텁으로 초기 렌더 경로 실행 및 주요 출력 확인

실행: python3 tests/smoke_test.py
"""
import json
import os
import re
import sys

import quickjs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, "app.js")

STUB = r"""
var window = globalThis;
var __ls = {};
var __render = {};
function N(sel){
  this.sel = sel; this._html = ""; this._text = "";
  this.hidden = false; this.value = ""; this.checked = false;
  this.style = {}; this.dataset = {}; this._ev = {};
  this.classList = { add:function(){}, remove:function(){}, toggle:function(){}, contains:function(){return false;} };
}
Object.defineProperty(N.prototype, "innerHTML", {
  get: function(){ return this._html; },
  set: function(v){ this._html = String(v); __render[this.sel] = String(v); }
});
Object.defineProperty(N.prototype, "textContent", {
  get: function(){ return this._text; },
  set: function(v){ this._text = String(v); __render[this.sel + ".text"] = String(v); }
});
N.prototype.setAttribute = function(k, v){ this["attr_" + k] = String(v); };
N.prototype.getAttribute = function(k){ return this["attr_" + k] === undefined ? null : this["attr_" + k]; };
N.prototype.addEventListener = function(type, fn){ (this._ev[type] = this._ev[type] || []).push(fn); };
N.prototype.removeEventListener = function(){};
N.prototype.querySelector = function(s){ return new N(this.sel + " " + s); };
N.prototype.querySelectorAll = function(){ return []; };
N.prototype.closest = function(){ return null; };
N.prototype.scrollIntoView = function(){};
N.prototype.focus = function(){};
N.prototype.select = function(){};
N.prototype.setSelectionRange = function(){};
var __els = {};
function __el(sel){ if (!__els[sel]) __els[sel] = new N(sel); return __els[sel]; }
var document = {
  readyState: "complete",
  hidden: false,
  title: "",
  body: { appendChild: function(){}, removeChild: function(){} },
  querySelector: function(s){ return __el(s); },
  querySelectorAll: function(){ return []; },
  getElementById: function(id){ return __el("#" + id); },
  createElement: function(tag){ return new N(tag); },
  execCommand: function(){ return true; },
  addEventListener: function(){}
};
window.localStorage = {
  getItem: function(k){ return Object.prototype.hasOwnProperty.call(__ls, k) ? __ls[k] : null; },
  setItem: function(k, v){ __ls[k] = String(v); },
  removeItem: function(k){ delete __ls[k]; }
};
window.scrollY = 0;
window.scrollTo = function(){};
window.addEventListener = function(){};
window.confirm = function(){ return true; };
window.setTimeout = function(){ return 0; };
window.clearTimeout = function(){};
function __pad(n){ return (n < 10 ? "0" : "") + n; }
var __now = new Date();
var __due = new Date(Date.UTC(__now.getFullYear(), __now.getMonth(), __now.getDate()) + 241 * 86400000);
var __dueISO = __due.getUTCFullYear() + "-" + __pad(__due.getUTCMonth() + 1) + "-" + __pad(__due.getUTCDate());
if ({{PREFILL}}) window.localStorage.setItem("mamikkom.v1.profile", JSON.stringify({ due: __dueISO, source: "due" }));

/* URLSearchParams 최소 폴리필 (QuickJS에는 내장돼 있지 않음) */
function URLSearchParams(init){
  this._list = [];
  var s = init == null ? "" : String(init);
  if (s.charAt(0) === "?") s = s.slice(1);
  if (!s) return;
  var parts = s.split("&");
  for (var i = 0; i < parts.length; i++) {
    var part = parts[i];
    if (!part) continue;
    var eq = part.indexOf("=");
    var k = eq < 0 ? part : part.slice(0, eq);
    var v = eq < 0 ? "" : part.slice(eq + 1);
    this._list.push([decodeURIComponent(k.replace(/\+/g, " ")), decodeURIComponent(v.replace(/\+/g, " "))]);
  }
}
URLSearchParams.prototype.get = function(k){
  for (var i = 0; i < this._list.length; i++) if (this._list[i][0] === k) return this._list[i][1];
  return null;
};
URLSearchParams.prototype.has = function(k){ return this.get(k) !== null; };
URLSearchParams.prototype.set = function(k, v){
  var seen = false;
  for (var i = 0; i < this._list.length; i++) {
    if (this._list[i][0] === k) {
      if (seen) { this._list.splice(i, 1); i--; }
      else { this._list[i][1] = String(v); seen = true; }
    }
  }
  if (!seen) this._list.push([k, String(v)]);
};
URLSearchParams.prototype.delete = function(k){
  var out = [];
  for (var i = 0; i < this._list.length; i++) if (this._list[i][0] !== k) out.push(this._list[i]);
  this._list = out;
};
URLSearchParams.prototype.toString = function(){
  var out = [];
  for (var i = 0; i < this._list.length; i++) out.push(encodeURIComponent(this._list[i][0]) + "=" + encodeURIComponent(this._list[i][1]));
  return out.join("&");
};

var location = {
  hash: "{{INIT_HASH}}", search: "{{INIT_SEARCH}}", pathname: "/",
  origin: "https://mamikkom.github.io", protocol: "https:", host: "mamikkom.github.io",
  href: "{{INIT_HREF}}"
};
function __setUrl(u){
  u = String(u == null ? "" : u);
  var hi = u.indexOf("#");
  var hash = hi >= 0 ? u.slice(hi) : "";
  var wo = hi >= 0 ? u.slice(0, hi) : u;
  var qi = wo.indexOf("?");
  var search = qi >= 0 ? wo.slice(qi) : "";
  var path = qi >= 0 ? wo.slice(0, qi) : wo;
  if (hi >= 0) location.hash = hash;
  location.search = search;
  if (path) location.pathname = path;
  location.href = location.origin + location.pathname + location.search + location.hash;
}
var history = { replaceState: function(st, title, url){ __setUrl(url); } };
function fetch(){ return Promise.reject(new Error("offline")); }
"""

TESTS = r"""
(function(){
  var C = MamiKkomCore;
  var T = Date.UTC(2026, 11, 17);
  var out = {};

  function g(due, t){ return C.gestation(due, t === undefined ? T : t); }

  var base = g("2027-08-15");
  out.base = { dday: base.dday, days: base.days, week: base.week, day: base.day, state: base.state, label: C.ddayLabel(base.dday), dueISO: base.dueISO };

  var dueDay = g("2026-12-17");
  out.dueDay = { dday: dueDay.dday, week: dueDay.week, day: dueDay.day, state: dueDay.state };

  var post = g("2026-11-27");
  out.post = { dday: post.dday, days: post.days, state: post.state, label: C.ddayLabel(post.dday) };

  var pre = g("2027-12-01");
  out.pre = { dday: pre.dday, days: pre.days, state: pre.state };

  /* ---- 개월차 계산: 1~4주 1개월차 … 37주~ 10개월차 (0주→1개월차) ---- */
  (function(){
    var m = {};
    for (var w = 0; w <= 42; w++) m[w] = C.monthOfWeek(w);
    var g19 = C.gestation(C.isoOf(T + 146 * 86400000), T); /* 19주 1일 */
    out.month = {
      map: m,
      word19: C.monthWord(19),
      w19: g19.week + "주 " + g19.day + "일",
      suffix19: C.monthSuffix(g19),
      suffixPre: C.monthSuffix(pre),
      suffixPost: C.monthSuffix(post)
    };
  })();

  out.phase = {
    prep: C.phaseKeyFor(pre),
    early: C.phaseKeyFor(g("2027-07-15")),
    mid: C.phaseKeyFor(g("2027-04-26")),
    late: C.phaseKeyFor(g("2027-02-15")),
    post: C.phaseKeyFor(post)
  };

  out.fruit = C.weekData(5).fruit;
  out.fruitClamp = C.weekData(55).fruit;

  /* ---- 히어로 아기 크기 SVG · 생활 사물 비교 (4~41주 전 구간) ---- */
  (function(){
    var keys = Object.keys(C.FRUIT_ART);
    var weeks = [];
    var bad = [];
    for (var w = 4; w <= 41; w++) {
      var f = C.heroFruit(w);
      var svg = C.fruitSvgHtml(f.key);
      if (!f.key || !C.FRUIT_ART[f.key] || !f.title || !f.len || !f.wt || !f.cmpText || !svg ||
          f.cmpText.indexOf("undefined") >= 0 || f.cmpText.indexOf("NaN") >= 0 ||
          f.title.indexOf("undefined") >= 0 || svg.indexOf("undefined") >= 0 ||
          f.title.slice(-6) !== "만큼 컸어요") bad.push(w);
      weeks.push({ w: w, key: f.key, title: f.title, len: f.len, wt: f.wt, cmp: f.cmpText, kind: f.cmpKind });
    }
    var seen = {};
    weeks.forEach(function(x){ seen[x.key] = 1; });
    out.heroArt = {
      artCount: keys.length,
      badWeeks: bad,
      distinctKeys: Object.keys(seen).length,
      weeks: weeks,
      f17: C.heroFruit(17),
      f32: C.heroFruit(32),
      f4: C.heroFruit(4),
      f8: C.heroFruit(8),
      f12: C.heroFruit(12),
      f24: C.heroFruit(24),
      f40: C.heroFruit(40),
      parse: [C.parseLenCm("약 14cm"), C.parseLenCm("약 9~10cm"), C.parseLenCm("0.1cm"), C.parseLenCm("약 51cm")],
      cmp: {
        tiny: C.sizeCompare(0.3).text, berry: C.sizeCompare(2).text, buds: C.sizeCompare(4.1).text,
        cardSame: C.sizeCompare(7.4).text, card14: C.sizeCompare(14).text,
        bottle: C.sizeCompare(25).text, bottleBig: C.sizeCompare(42).text
      },
      svg17: C.fruitSvgHtml("pear"),
      svg32: C.fruitSvgHtml(C.heroFruit(32).key)
    };
  })();

  /* ---- 1번 탭 단일 원천: PLAN_ITEMS ---- */
  out.plan = {
    count: C.PLAN_ITEMS.length,
    stages: C.PLAN_ITEMS.filter(function(it){ return !it.ongoing && C.PLAN_STAGES.indexOf(it.stage) < 0; }).map(function(it){ return it.id + ":" + it.stage; }),
    badCat: C.PLAN_ITEMS.filter(function(it){ return !C.PLAN_CAT_EMOJI[it.cat]; }).map(function(it){ return it.id; }),
    badWeek: C.PLAN_ITEMS.filter(function(it){ return it.w && (it.w[0] < 4 || it.w[1] > 41 || it.w[0] > it.w[1]); }).map(function(it){ return it.id; }),
    noWeekNotPost: C.PLAN_ITEMS.filter(function(it){ return !it.w && it.stage !== "출산 후"; }).map(function(it){ return it.id; }),
    ongoing: C.PLAN_ITEMS.filter(function(it){ return it.ongoing; }).map(function(it){ return it.id; }),
    postCount: C.planPostItems().length,
    postNames: C.planPostItems().map(function(it){ return it.n; }),
    week5: C.planItemsForWeek(5).map(function(it){ return it.id; }),
    week24: C.planItemsForWeek(24).map(function(it){ return it.id; }),
    week36: C.planItemsForWeek(36).map(function(it){ return it.id; }),
    nst: (function(){ var it = C.planItemById("t_nst"); return it ? { stage: it.stage, w: it.w, cat: it.cat, n: it.n, d: it.d, link: it.link } : null; })(),
    olive: (function(){ var it = C.planItemById("t_olive"); return it ? { stage: it.stage, w: it.w, cat: it.cat, n: it.n, d: it.d, link: it.link, linkLabel: it.linkLabel } : null; })(),
    oliveWeek35: C.planItemsForWeek(35).map(function(it){ return it.id; }),
    missed24: (function(){ var m = C.planMissedItems(24, {}); var d = {}; m.forEach(function(it){ d[it.id] = 1; }); out.__missed24 = m; return m.length; })(),
    missed24afterDone: (function(){ var m = out.__missed24 || []; var d = {}; m.forEach(function(it){ d[it.id] = 1; }); return C.planMissedItems(24, d).length; })(),
    weekLabel: [C.planWeekLabel(C.planItemById("e1")), C.planWeekLabel(C.planItemById("t35")), C.planWeekLabel(C.planItemById("g17"))],
    placement: ["g06", "g08", "g09", "g10", "g13", "g14", "g15", "t14", "t11"].map(function(id){ var it = C.planItemById(id); return { id: id, stage: it.stage, w: it.w || null, n: it.n, d: it.d }; }),
    week12: C.planItemsForWeek(12).map(function(it){ return it.id; }),
    week13: C.planItemsForWeek(13).map(function(it){ return it.id; }),
    week14: C.planItemsForWeek(14).map(function(it){ return it.id; }),
    week17: C.planItemsForWeek(17).map(function(it){ return it.id; }),
    stageKey: [C.currentStageKey(g("2027-07-15")), C.currentStageKey(g("2027-04-26")), C.currentStageKey(g("2027-02-15")), C.currentStageKey(g("2026-11-27"))],
    midNote: (C.PHASES.filter(function(p){ return p.key === "mid"; })[0] || {}).note || "",
    coffee: (C.INTERACTIONS.filter(function(x){ return x.t.indexOf("커피") >= 0; })[0] || {}).d || ""
  };

  /* ID 중복 / 이름 중복 / legacy 별칭 대상 존재 */
  var ids = {}, dup = [];
  C.PLAN_ITEMS.concat(C.BABY_ITEMS).forEach(function(x){ if (ids[x.id]) dup.push(x.id); ids[x.id] = 1; });
  var names = {}, dupNames = [];
  C.PLAN_ITEMS.forEach(function(it){
    var k = String(it.n).replace(/\s+/g, "").toLowerCase();
    if (names[k]) dupNames.push(it.id + ":" + it.n);
    names[k] = 1;
  });
  var aliasBad = [];
  Object.keys(C.LEGACY_PLAN_ALIAS).forEach(function(k){
    C.LEGACY_PLAN_ALIAS[k].forEach(function(t){ if (!C.planItemById(t)) aliasBad.push(k + ">" + t); });
  });
  /* 예전 주차별 할 일 36개 id가 모두 새 PLAN에서 이어지는지 */
  var legacyTaskCovered = [];
  for (var ti = 1; ti <= 36; ti++) {
    var tid = "t" + (ti < 10 ? "0" : "") + ti;
    if (!C.planItemById(tid) && !C.LEGACY_PLAN_ALIAS[tid]) legacyTaskCovered.push(tid);
  }
  var legacyGovCovered = [];
  for (var gi = 1; gi <= 20; gi++) {
    var gid = "g" + (gi < 10 ? "0" : "") + gi;
    if (!C.planItemById(gid) && !C.LEGACY_PLAN_ALIAS[gid]) legacyGovCovered.push(gid);
  }
  out.integrity = {
    dup: dup, dupNames: dupNames, aliasBad: aliasBad,
    legacyTaskCovered: legacyTaskCovered, legacyGovCovered: legacyGovCovered,
    badCat: C.BABY_ITEMS.filter(function(i){ return ["산모 용품","의류","침구","수유 용품","위생 용품","목욕","세탁·정리","외출","장난감·놀이","기타"].indexOf(i.cat) < 0; }).map(function(i){ return i.id; }),
    counts: { plan: C.PLAN_ITEMS.length, baby: C.BABY_ITEMS.length, phases: C.PHASES.length, events: C.FALLBACK_EVENTS.events.length }
  };

  /* 예전 저장 데이터 → 새 PLAN 이어받기 */
  var migrated = C.migrateLegacyPlan(
    { t01: 1, t05: 1, t07: 1, t22: 1, t25: 1, t33: 1, t20: 1, t21: 1 },
    { g03: 1, g04: 1, g18: 1, b01: 1 }
  );
  out.migrate = {
    t01: !!migrated.t01, g01: !!migrated.g01, e1: !!migrated.e1, g16: !!migrated.g16, g17: !!migrated.g17,
    e5: !!migrated.e5, g02: !!migrated.g02, g04: !!migrated.g04, g18: !!migrated.g18, g22: !!migrated.g22,
    noBaby: !migrated.b01, keys: Object.keys(migrated).length
  };

  var st = C.checkStats(C.BABY_ITEMS, { b01: 1, b02: 1 });
  out.stats = { total: st.total, done: st.done, pct: st.pct };
  var ps = C.checkStats(C.PLAN_ITEMS, { g01: 1, e1: 1 });
  out.planStats = { total: ps.total, done: ps.done, pct: ps.pct };

  out.status = {
    open: C.eventStatus({ start: "2026-12-01", end: "2026-12-30" }, T).key,
    soon: C.eventStatus({ start: "2026-12-01", end: "2026-12-20" }, T).key,
    today: C.eventStatus({ start: "2026-12-01", end: "2026-12-17" }, T).key,
    ended: C.eventStatus({ start: "2026-11-01", end: "2026-12-01" }, T).key,
    upcoming: C.eventStatus({ start: "2027-01-01", end: "2027-01-31" }, T).key,
    always: C.eventStatus({ always: true }, T).key,
    sample: C.eventStatus({ sample: true }, T).key
  };

  out.rendered = {
    nowList: (__render["#nowList"] || "").indexOf("엽산 복용") >= 0,
    nowNote: (__render["#nowNote.text"] || ""),
    planList: (__render["#planList"] || "").indexOf("임신확인서") >= 0 && (__render["#planList"] || "").indexOf("출생신고") >= 0 && (__render["#planList"] || "").indexOf("첫만남이용권") >= 0,
    planStages: ["임신 초기","임신 중기","임신 후기","출산 후"].every(function(s){ return (__render["#planList"] || "").indexOf(">" + s + "<") >= 0; }),
    suppList: (__render["#suppList"] || "").indexOf("철분") >= 0,
    chkList: (__render["#chkList"] || "").indexOf("유리 젖병") >= 0,
    evList: (__render["#evList"] || "").indexOf("베베숲") >= 0,
    missedBoxHiddenAt5: document.querySelector("#missedBox").hidden === true,
    postHint: __render["#postHint.text"] || "",
    stageBadge: __render["#nowStage.text"] || "",
    stageBadgeShown: document.querySelector("#nowStage").hidden === false,
    stageBadgeHtml: (__render["#nowStage"] || "")
  };
  out.header = __render["#hdrWeek.text"] || "";

  /* 보기 전환: 전체 단계별 */
  document.querySelector("#viewAll")._ev.click[0]();
  out.viewToggle = {
    nowPanelHidden: document.querySelector("#weekNowPanel").hidden,
    allPanelHidden: document.querySelector("#weekAllPanel").hidden
  };
  document.querySelector("#viewNow")._ev.click[0]();
  out.viewToggleBack = {
    nowPanelHidden: document.querySelector("#weekNowPanel").hidden,
    allPanelHidden: document.querySelector("#weekAllPanel").hidden
  };

  /* 전체 단계별 검색 필터 */
  document.querySelector("#planSearch")._ev.input[0]({ target: { value: "출생신고" } });
  var searchHtml = __render["#planList"] || "";
  out.search = {
    hit: searchHtml.indexOf("출생신고") >= 0,
    miss: searchHtml.indexOf("엽산 복용") < 0,
    count: (searchHtml.match(/class="plan-row/g) || []).length
  };
  document.querySelector("#planSearch")._ev.input[0]({ target: { value: "" } });

  /* 3번 탭: 준비물 단독(117종) + 3단계 필터 */
  var tierCount = { minimal: 0, standard: 0, maximal: 0 }, badTier = [];
  C.BABY_ITEMS.forEach(function(it){
    if (!it.tier || !tierCount.hasOwnProperty(it.tier)) badTier.push(it.id);
    else tierCount[it.tier]++;
  });
  out.tiers = {
    counts: tierCount,
    bad: badTier,
    cumulativeMinimal: tierCount.minimal,
    cumulativeStandard: tierCount.minimal + tierCount.standard,
    cumulativeMaximal: tierCount.minimal + tierCount.standard + tierCount.maximal,
    anyEssential: C.BABY_ITEMS.filter(function(it){ return it.essential; }).length,
    anyOptionWord: C.BABY_ITEMS.filter(function(it){ return it.n.indexOf("선택") >= 0 || it.note.indexOf("선택") >= 0; }).map(function(it){ return it.id; })
  };

  /* BEST 3 데이터 */
  var b3keys = Object.keys(C.BEST3 || {});
  var babyIds = {}; C.BABY_ITEMS.forEach(function(it){ babyIds[it.id] = it; });
  var badBest = [];
  b3keys.forEach(function(k){
    var list = C.BEST3[k];
    if (!babyIds[k]) badBest.push(k + ":unknown-item");
    if (!list || list.length !== 3) { badBest.push(k + ":len"); return; }
    list.forEach(function(p, i){
      if (!p.n || !p.why) badBest.push(k + "[" + i + "].text");
      if (typeof p.price !== "number" || p.price <= 0) badBest.push(k + "[" + i + "].price");
      if (!/^https:\/\/link\.coupang\.com\//.test(String(p.url || ""))) badBest.push(k + "[" + i + "].url");
    });
  });
  out.best3 = {
    itemCount: b3keys.length,
    productCount: b3keys.reduce(function(n, k){ return n + ((C.BEST3[k] || []).length); }, 0),
    bad: badBest,
    updatedAt: C.BEST3_META.updatedAt,
    label: C.BEST3_META.label || "",
    disclosure: C.BEST3_META.disclosure,
    b50: (C.BEST3.b50 || []).map(function(p){ return p.n; })
  };

  /* TOP 1 데이터 */
  var t1keys = Object.keys(C.TOP1 || {});
  var badTop1 = [];
  t1keys.forEach(function(k){
    var p = C.TOP1[k];
    if (!babyIds[k]) badTop1.push(k + ":unknown-item");
    if (C.BEST3[k]) badTop1.push(k + ":dup-best3");
    if (!p.n || !p.why) badTop1.push(k + ".text");
    if (typeof p.price !== "number" || p.price <= 0) badTop1.push(k + ".price");
    if (!/^https:\/\/link\.coupang\.com\/a\//.test(String(p.url || ""))) badTop1.push(k + ".url");
  });
  out.top1 = {
    itemCount: t1keys.length,
    bad: badTop1,
    updatedAt: C.TOP1_META.updatedAt,
    label: C.TOP1_META.label || "",
    disclosure: C.TOP1_META.disclosure,
    hasSamples: ["b09", "b02", "b120", "b143", "b146"].every(function(k){ return !!C.TOP1[k]; })
  };

  /* 준비물 체크: BEST 3/TOP 1 토글·고지 문구·tier 필터 렌더 */
  var htmlMax = __render["#chkList"] || "";
  var maxRows = (htmlMax.match(/data-check=/g) || []).length;
  var bestToggleHtml = __render["#chkTiers"] || "";
  var tierClick = function(t){
    document.querySelector("#chkTiers")._ev.click[0]({
      target: { closest: function(sel){ return sel === "[data-tier]" ? { getAttribute: function(){ return t; } } : null; } }
    });
  };
  tierClick("minimal");
  var htmlMin = __render["#chkList"] || "";
  out.tierUi = {
    maxRows: maxRows,
    minRows: (htmlMin.match(/data-check=/g) || []).length,
    maxDone: __render["#chkDone.text"] || "",
    minDone: __render["#chkDone.text"] || "",
    minSub: __render["#chkSub.text"] || "",
    hasBestToggle: htmlMax.indexOf('data-best3="b50"') >= 0,
    hasTop1Toggle: htmlMax.indexOf('data-top1="b09"') >= 0,
    hasTop1Label: htmlMax.indexOf('쿠팡 판매량 1위') >= 0 && htmlMax.indexOf('(2026.12.21 기준)') >= 0,
    top1Count: (htmlMax.match(/class="top1-toggle/g) || []).length,
    top1Sponsored: htmlMax.indexOf('rel="noopener noreferrer sponsored"') >= 0,
    hasBestLabel: htmlMax.indexOf('쿠팡 판매량 TOP 3') >= 0 && htmlMax.indexOf('(2026.12.18 기준)') >= 0,
    bestCount: (htmlMax.match(/class="best3-toggle/g) || []).length,
    sponsored: htmlMax.indexOf('rel="noopener noreferrer sponsored"') >= 0 && htmlMax.indexOf('target="_blank"') >= 0,
    hasCoupangLink: htmlMax.indexOf("https://link.coupang.com/") >= 0,
    hasDisclosure: (__render["#chkAffil.text"] || "") === C.BEST3_META.disclosure,
    noEssentialBadge: htmlMax.indexOf('class="essential"') < 0,
    noOptionWord: htmlMax.indexOf("(선택)") < 0,
    tierChips: ["maximal", "standard", "minimal"].every(function(t){ return bestToggleHtml.indexOf('data-tier="' + t + '"') >= 0; }),
    minHasAllToggles: false
  };
  out.tierUi.minHasAllToggles = htmlMin.indexOf('data-best3="b50"') >= 0 && htmlMin.indexOf('data-top1="b09"') >= 0;
  tierClick("maximal");
  out.tierUi.maxDoneAfter = __render["#chkDone.text"] || "";

  /* 3번 탭에 정부지원(체크박스)이 남아있지 않은지: chkList에 g 항목 없음 */
  out.cleanChecklist = {
    noGovItems: (htmlMax.indexOf('data-check="g') < 0) && (htmlMax.indexOf('data-check="t') < 0),
    hasBabyItems: htmlMax.indexOf('data-check="b50"') >= 0
  };

  /* 1번 탭 UX: 기한 문구·기한 있는 일/습관 구분·아코디언 */
  var C2 = MamiKkomCore;
  var lbl = C2.planDeadlineLabel(C2.planItemById("e1"), C2.parseDate(__dueISO));
  out.deadline = {
    label: lbl,
    isShort: /^~\d{1,2}\.\d{1,2}까지$/.test(lbl),
    nowHasDeadline: (__render["#nowList"] || "").indexOf("까지") >= 0,
    noOldPrefix: (__render["#nowList"] || "").indexOf("예정일 기준") < 0
  };
  var nowHtml = __render["#nowList"] || "";
  out.nowSplit = {
    hasDated: nowHtml.indexOf("기한 있는 일") >= 0,
    hasHabit: nowHtml.indexOf("건강·마음 습관") >= 0,
    datedFirst: nowHtml.indexOf("국민행복카드") >= 0 && nowHtml.indexOf("국민행복카드") < nowHtml.indexOf("엽산 복용"),
    habitItems: C2.planItemsForWeek(5).filter(C2.isHabitItem).length,
    datedItems: C2.planItemsForWeek(5).filter(function(it){ return !C2.isHabitItem(it); }).length
  };

  /* 전체 단계별 아코디언: 기본 진입 시 5개 단계 모두 접힘 */
  document.querySelector("#viewAll")._ev.click[0]();
  var allHtml = __render["#planList"] || "";
  function expOf(html, key){
    var i = html.indexOf('data-stage-toggle="' + key + '"');
    if (i < 0) return null;
    var seg = html.slice(i, i + 260);
    return seg.indexOf('aria-expanded="true"') >= 0 ? "open" : "closed";
  }
  out.accordion = {
    early: expOf(allHtml, "임신 초기"),
    mid: expOf(allHtml, "임신 중기"),
    late: expOf(allHtml, "임신 후기"),
    post: expOf(allHtml, "출산 후"),
    ongoing: expOf(allHtml, "ongoing"),
    hasCompletedBadge: allHtml.indexOf("완료 ") >= 0,
    hasArrow: allHtml.indexOf("plan-group-arrow") >= 0
  };
  document.querySelector("#planList")._ev.click[0]({
    target: { closest: function(sel){ return sel === "[data-stage-toggle]" ? { getAttribute: function(k){ if (k === "data-stage-toggle") return "임신 후기"; if (k === "aria-expanded") return "false"; return null; } } : null; } }
  });
  var afterToggle = __render["#planList"] || "";
  out.accordionToggle = { lateOpen: expOf(afterToggle, "임신 후기"), earlyStillClosed: expOf(afterToggle, "임신 초기") === "closed", midStillClosed: expOf(afterToggle, "임신 중기") === "closed" };

  document.querySelector("#planSearch")._ev.input[0]({ target: { value: "출생신고" } });
  var searchHtml2 = __render["#planList"] || "";
  out.accordionSearch = {
    postOpen: expOf(searchHtml2, "출산 후") === "open",
    onlyPost: expOf(searchHtml2, "임신 초기") === null,
    bodyNotHidden: searchHtml2.indexOf('id="plan-stage-post" hidden') < 0
  };
  document.querySelector("#planSearch")._ev.input[0]({ target: { value: "" } });
  document.querySelector("#viewNow")._ev.click[0]();

  return JSON.stringify(out);
})()
"""


def fail(msg):
    print("FAIL:", msg)
    sys.exit(1)


def build_stub(search="", hash="", prefill=True):
    href = "https://mamikkom.github.io/" + search + hash
    return (STUB
            .replace("{{INIT_SEARCH}}", search)
            .replace("{{INIT_HASH}}", hash)
            .replace("{{INIT_HREF}}", href)
            .replace("{{PREFILL}}", "true" if prefill else "false"))


def run_app(search="", hash="", prefill=True):
    src = open(APP, encoding="utf-8").read()
    ctx = quickjs.Context()
    ctx.eval(build_stub(search=search, hash=hash, prefill=prefill))
    try:
        ctx.eval(src)
    except Exception as exc:  # noqa: BLE001
        fail("app.js 실행 오류(%s): %s" % (search or "기본", exc))
    for _ in range(20):
        if not ctx.execute_pending_job():
            break
    return ctx


def check_url_persistence(ctx, due_iso):
    """URL 파라미터 로드·갱신 검증."""
    # 1) 순수 함수: 쿼리 읽기·쓰기
    core = json.loads(ctx.eval(r"""
    (function(){
      var C = MamiKkomCore;
      var out = {};
      var pd = C.profileFromSearch("?due=2027-08-15");
      out.due = pd ? { due: pd.due, lmp: pd.lmp, mode: pd.mode } : null;
      var pl = C.profileFromSearch("?lmp=2026-08-20");
      out.lmp = pl ? { due: pl.due, lmp: pl.lmp, mode: pl.mode } : null;
      var pm = C.profileFromSearch("?due=2027-08-15&lmp=2026-08-20&mode=lmp");
      out.modeWins = pm ? pm.due : null;
      out.bad = C.profileFromSearch("?due=2027-02-30");
      out.empty = C.profileFromSearch("?due=");
      out.keep = C.searchWithProfile("?utm_source=share&due=2027-01-01&lmp=&mode=lmp", null);
      out.setDue = C.searchWithProfile("?utm_source=share", pd);
      out.setLmp = C.searchWithProfile("?due=2027-08-15&mode=lmp&lmp=", pl);
      out.share = C.shareUrlForProfile(pd);
      return JSON.stringify(out);
    })()
    """))
    if core["due"] != {"due": "2027-08-15", "lmp": "2026-11-08", "mode": "due"}:
        fail("URL due 파싱: %r" % (core["due"],))
    if core["lmp"] != {"due": "2027-05-27", "lmp": "2026-08-20", "mode": "lmp"}:
        fail("URL lmp 파싱: %r" % (core["lmp"],))
    if core["modeWins"] != "2027-05-27":
        fail("mode=lmp 우선순위: %r" % (core["modeWins"],))
    if core["bad"] is not None or core["empty"] is not None:
        fail("잘못된 URL 날짜를 무시하지 않음: %r / %r" % (core["bad"], core["empty"]))
    if core["keep"] != "?utm_source=share":
        fail("다른 쿼리 보존 실패: %r" % (core["keep"],))
    if core["setDue"] != "?utm_source=share&due=2027-08-15":
        fail("due 파라미터 갱신: %r" % (core["setDue"],))
    if core["setLmp"] != "?lmp=2026-08-20":
        fail("lmp 파라미터 갱신·빈 값 제거: %r" % (core["setLmp"],))
    if core["share"] != "https://mamikkom.github.io/?due=2027-08-15":
        fail("공유 링크 생성: %r" % (core["share"],))

    # 2) 기본 실행(저장된 프로필) → 주소에 due가 즉시 반영
    loc = json.loads(ctx.eval("JSON.stringify({ search: location.search, hash: location.hash })"))
    if loc["search"] != "?due=" + due_iso:
        fail("저장된 예정일이 주소에 반영되지 않음: %r" % (loc,))

    # 3) URL로 열기: due + 다른 쿼리·해시 보존, localStorage 동기화
    ctx2 = run_app(search="?utm_source=share&due=2027-08-15", hash="#week", prefill=False)
    st2 = json.loads(ctx2.eval("""JSON.stringify({
      search: location.search, hash: location.hash,
      profile: JSON.parse(window.localStorage.getItem('mamikkom.v1.profile') || 'null'),
      summary: (__render['#dueText.text'] || '') + ' ' + (__render['#profileSummary.text'] || ''),
      shareHidden: document.querySelector('#copyShareLink').hidden
    })"""))
    if not st2["profile"] or st2["profile"] != {"due": "2027-08-15", "lmp": "2026-11-08", "mode": "due", "source": "due", "savedAt": st2["profile"].get("savedAt")}:
        fail("URL due → 프로필 동기화 실패: %r" % (st2["profile"],))
    if st2["search"] != "?utm_source=share&due=2027-08-15":
        fail("URL 로드 후 주소 유지 실패: %r" % (st2["search"],))
    if st2["hash"] != "#week":
        fail("해시 보존 실패: %r" % (st2["hash"],))
    if "2027. 8. 15." not in st2["summary"]:
        fail("URL 예정일이 화면에 반영되지 않음: %r" % (st2["summary"],))
    if st2["shareHidden"]:
        fail("링크 복사 버튼이 보이지 않음")

    # 4) URL로 열기: lmp → due 계산
    ctx3 = run_app(search="?lmp=2026-08-20", prefill=False)
    st3 = json.loads(ctx3.eval("""JSON.stringify({
      search: location.search,
      profile: JSON.parse(window.localStorage.getItem('mamikkom.v1.profile') || 'null')
    })"""))
    if not st3["profile"] or st3["profile"].get("due") != "2027-05-27" or st3["profile"].get("lmp") != "2026-08-20" or st3["profile"].get("mode") != "lmp":
        fail("URL lmp → 프로필 동기화 실패: %r" % (st3["profile"],))
    if st3["search"] != "?lmp=2026-08-20":
        fail("URL lmp 유지 실패: %r" % (st3["search"],))

    # 5) 예정일 저장 → 주소 즉시 갱신, 주수 입력 → lmp, 입력 지우기 → 파라미터 제거
    ctx4 = run_app(prefill=False)
    if not ctx4.eval("document.querySelector('#copyShareLink').hidden"):
        fail("프로필 없을 때 링크 복사 버튼이 보임")
    st4 = json.loads(ctx4.eval(r"""
    (function(){
      document.querySelector('#dueInput').value = '2027-05-27';
      document.querySelector('#profileForm')._ev.submit[0]({ preventDefault: function(){} });
      var g = MamiKkomCore.gestation('2027-05-27');
      var p = JSON.parse(window.localStorage.getItem('mamikkom.v1.profile') || 'null');
      return JSON.stringify({
        search: location.search,
        profile: p,
        hdr: __render['#hdrWeek.text'] || '',
        expectHdr: '임신 ' + g.week + '주 ' + g.day + '일' + MamiKkomCore.monthSuffix(g),
        shareHidden: document.querySelector('#copyShareLink').hidden,
        share: p ? MamiKkomCore.shareUrlForProfile(p) : ''
      });
    })()
    """))
    if st4["search"] != "?due=2027-05-27":
        fail("저장 후 주소 갱신 실패: %r" % (st4["search"],))
    if not st4["profile"] or st4["profile"].get("due") != "2027-05-27" or st4["profile"].get("lmp") != "2026-08-20" or st4["profile"].get("mode") != "due":
        fail("저장 프로필 내용 오류: %r" % (st4["profile"],))
    if st4["hdr"] != st4["expectHdr"]:
        fail("저장 후 주수 표시 오류: %r != %r" % (st4["hdr"], st4["expectHdr"]))
    if st4["shareHidden"]:
        fail("프로필 저장 후 링크 복사 버튼이 숨겨짐")
    if st4["share"] != "https://mamikkom.github.io/?due=2027-05-27":
        fail("공유 링크 주소 오류: %r" % (st4["share"],))

    st5 = json.loads(ctx4.eval(r"""
    (function(){
      document.querySelector('#modeWeek')._ev.click[0]();
      document.querySelector('#weekInput').value = '20';
      document.querySelector('#dayInput').value = '0';
      document.querySelector('#profileForm')._ev.submit[0]({ preventDefault: function(){} });
      var now = new Date();
      var t = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      var p = JSON.parse(window.localStorage.getItem('mamikkom.v1.profile') || 'null');
      return JSON.stringify({
        search: location.search, profile: p,
        expectDue: MamiKkomCore.isoOf(t + (280 - 140) * 86400000),
        expectLmp: MamiKkomCore.isoOf(t - 140 * 86400000)
      });
    })()
    """))
    if not st5["profile"] or st5["profile"].get("mode") != "lmp" or st5["profile"].get("due") != st5["expectDue"] or st5["profile"].get("lmp") != st5["expectLmp"]:
        fail("주수 입력 저장 오류: %r (기대 due=%s lmp=%s)" % (st5["profile"], st5["expectDue"], st5["expectLmp"]))
    if st5["search"] != "?lmp=" + st5["expectLmp"]:
        fail("주수 입력 후 주소 갱신 실패: %r" % (st5["search"],))

    st6 = json.loads(ctx4.eval(r"""
    (function(){
      document.querySelector('#resetProfile')._ev.click[0]();
      return JSON.stringify({
        search: location.search,
        profile: window.localStorage.getItem('mamikkom.v1.profile'),
        shareHidden: document.querySelector('#copyShareLink').hidden
      });
    })()
    """))
    if st6["search"] != "":
        fail("입력 지우기 후 주소 파라미터가 남음: %r" % (st6["search"],))
    if st6["profile"] is not None:
        fail("입력 지우기 후 저장소 프로필이 남음: %r" % (st6["profile"],))
    if not st6["shareHidden"]:
        fail("입력 지우기 후 링크 복사 버튼이 보임")


def main():
    ctx = run_app()
    raw = ctx.eval(TESTS)
    out = json.loads(raw)

    expect = {
        "base": {"dday": 241, "days": 39, "week": 5, "day": 4, "state": "pregnant", "label": "D-241"},
        "dueDay": {"dday": 0, "week": 40, "day": 0, "state": "pregnant"},
        "post": {"dday": -20, "days": 300, "state": "post", "label": "D+20"},
        "phase": {"prep": "prep", "early": "early", "mid": "mid", "late": "late", "post": "post"},
        "fruit": "참깨",
        "status": {"open": "open", "soon": "soon", "today": "soon", "ended": "ended", "upcoming": "upcoming", "always": "always", "sample": "sample"},
    }
    for key, want in expect.items():
        got = out.get(key)
        if isinstance(want, dict):
            for k, v in want.items():
                if got.get(k) != v:
                    fail("%s.%s: 기대 %r, 실제 %r" % (key, k, v, got.get(k)))
        elif got != want:
            fail("%s: 기대 %r, 실제 %r" % (key, want, got))

    if out["pre"]["state"] != "pre":
        fail("임신 전 상태 계산: %r" % out["pre"])

    # 개월차 계산 (1~4주 1개월차, 5~8주 2개월차 … 37주~ 10개월차, 0주→1개월차)
    mo = out["month"]
    for w in range(0, 43):
        want_m = max(1, min(10, (w - 1) // 4 + 1)) if w >= 1 else 1
        if mo["map"][str(w)] != want_m:
            fail("개월차 계산(%d주): 기대 %r, 실제 %r" % (w, want_m, mo["map"][str(w)]))
    if mo["w19"] != "19주 1일" or mo["word19"] != "5개월차" or mo["suffix19"] != " · 5개월차":
        fail("19주 1일 개월차 문구: %r" % (mo,))
    if mo["suffixPre"] != "" or mo["suffixPost"] != "":
        fail("임신 전·출산 후 개월차 접미사: %r" % (mo,))

    plan = out["plan"]
    if plan["count"] != 50:
        fail("PLAN_ITEMS 개수(50): %r" % plan["count"])
    for k in ("stages", "badCat", "badWeek", "noWeekNotPost"):
        if plan[k]:
            fail("PLAN 데이터 오류 %s: %r" % (k, plan[k]))
    if plan["ongoing"] != ["t35", "t36"]:
        fail("ongoing 항목: %r" % plan["ongoing"])
    if plan["postCount"] != 8:
        fail("출산 후 항목 수(8): %r" % plan["postCount"])
    for nm in ("출생신고", "첫만남이용권 신청", "부모급여 신청", "아동수당 신청", "출산축하금·출산장려금 신청", "다자녀·한부모 가정 지원 (해당 가정만)"):
        if nm not in plan["postNames"]:
            fail("출산 후 항목 누락: %s (%r)" % (nm, plan["postNames"]))
    for pid in ("t01", "t02", "t03", "g02", "t35", "t36"):
        if pid not in plan["week5"]:
            fail("5주차 항목 누락: %s (%r)" % (pid, plan["week5"]))

    # 시기·주차 교정 8건 + 철분 간격 2시간 통일
    expect_place = {
        "g06": ("출산 후", None),
        "g13": ("출산 후", None),
        "g08": ("임신 초기", [6, 12]),
        "g09": ("임신 초기", [8, 12]),
        "g10": ("임신 후기", [28, 36]),
        "g14": ("임신 후기", [33, 40]),
        "g15": ("임신 후기", [32, 36]),
        "t14": ("임신 중기", [16, 20]),
        "t11": ("임신 중기", [14, 16]),
    }
    placed = {p["id"]: p for p in plan["placement"]}
    for pid, want in expect_place.items():
        got = (placed[pid]["stage"], placed[pid]["w"])
        if got != want:
            fail("항목 시기·주차(%s): 기대 %r, 실제 %r" % (pid, want, got))
    desc_checks = {
        "g10": ["출산 직전~출산 후"],
        "g09": ["1차 기형아 검사", "결과가 나오기 전에 가입", "22주", "면책 기간", "선천성 질환"],
        "g08": ["12주 전", "미리 계약"],
        "g06": ["해당 가정만"],
        "g15": ["1개월 후"],
        "g14": ["출산 후"],
        "t14": ["18~20주", "28주 이후", "2시간 내 10회"],
        "t11": ["14~16주"],
    }
    if "12~16주" in (placed["t11"]["d"] or ""):
        fail("t11 설명에 옛 주차(12~16주)가 남음: %r" % placed["t11"]["d"])
    if "g09" in plan["week17"] or "t11" in plan["week17"] or "g08" in plan["week17"]:
        fail("17주차에 초기 항목이 남음: %r" % (plan["week17"],))
    if "g09" not in plan["week12"] or "g08" not in plan["week12"]:
        fail("12주차에 태아보험·산후조리원 없음: %r" % (plan["week12"],))
    if "g09" in plan["week13"] or "g08" in plan["week13"]:
        fail("13주차에 태아보험·산후조리원이 남음: %r" % (plan["week13"],))
    if "t11" in plan["week13"] or "t11" not in plan["week14"]:
        fail("t11(14~16주) 주차 경계 오류: 13주=%r 14주=%r" % ("t11" in plan["week13"], "t11" in plan["week14"]))
    if plan["stageKey"] != ["임신 초기", "임신 중기", "임신 후기", "출산 후"]:
        fail("주수별 단계 키: %r" % (plan["stageKey"],))
    for pid, words in desc_checks.items():
        hay = (placed[pid]["n"] or "") + " " + (placed[pid]["d"] or "")
        for wd in words:
            if wd not in hay:
                fail("항목 설명 보강 누락(%s·%s): %r" % (pid, wd, hay))
    if "2시간 이상 간격" not in plan["coffee"]:
        fail("INTERACTIONS 철분×커피 간격: %r" % plan["coffee"])
    if "2시간 이상" not in plan["midNote"] or "1시간 이상" in plan["midNote"]:
        fail("PHASES mid note 철분 간격: %r" % plan["midNote"])
    if "e5" not in plan["week24"] or "e4" not in plan["week24"] or "t_nst" not in plan["week24"]:
        fail("24주차 검사 항목 누락: %r" % (plan["week24"],))
    nst = plan.get("nst") or {}
    if (nst.get("stage"), nst.get("w"), nst.get("cat")) != ("임신 후기", [24, 35], "검사"):
        fail("태동검사(NST) 항목 위치·분류: %r" % (nst,))
    if nst.get("n") != "태동검사(비자극검사·NST) 건강보험 적용 확인":
        fail("태동검사(NST) 항목명: %r" % (nst.get("n"),))
    for wd in ("임신 24주 이상", "기본 1회", "만 35세 이상", "총 2회", "다태임신도 기본 1회", "별도 지원금 신청 없이", "수납 시 자동", "3회째부터는 전액 본인부담", "진료비 확인", "심평원"):
        if wd not in (nst.get("d") or ""):
            fail("태동검사(NST) 설명 누락(%s): %r" % (wd, nst.get("d"),))
    if nst.get("link") != "https://www.hira.or.kr":
        fail("태동검사(NST) 공식 링크: %r" % (nst.get("link"),))
    for private_word in ("나희", "단디", "2027-05-27", "1987"):
        if private_word in json.dumps(nst, ensure_ascii=False):
            fail("태동검사(NST) 공용 항목에 개인 정보(%s) 포함" % private_word)
    olive = plan.get("olive") or {}
    if (olive.get("stage"), olive.get("w"), olive.get("cat")) != ("임신 후기", [36, 41], "건강"):
        fail("산전 올리브 오일 유두 보습 항목 위치·분류: %r" % (olive,))
    if olive.get("n") != "산전 올리브 오일 유두 보습 (36주~ · 랩 밀봉 X)":
        fail("산전 올리브 오일 유두 보습 항목명: %r" % (olive.get("n"),))
    for wd in ("36주", "주치의", "엑스트라 버진 올리브 오일", "2~3방울", "얇게", "보조 수단", "젖량", "깊은 젖 물리기", "화장솜", "랩", "30분", "각질", "MASD", "권하지 않아요"):
        if wd not in (olive.get("d") or ""):
            fail("산전 올리브 오일 유두 보습 설명 누락(%s): %r" % (wd, olive.get("d"),))
    if olive.get("link") != "https://pmc.ncbi.nlm.nih.gov/articles/PMC13256436/" or olive.get("linkLabel") != "근거 논문 보기":
        fail("산전 올리브 오일 유두 보습 근거 링크: %r" % (olive,))
    for banned_word in ("듬뿍", "쓱쓱", "검게 묻어", "유륜", "주 1회"):
        if banned_word in json.dumps(olive, ensure_ascii=False):
            fail("산전 올리브 오일 유두 보습에 비권장 문구 잔존(%s): %r" % (banned_word, olive))
    for private_word in ("나희", "단디", "2027-05-27", "1987", "2027-04-29"):
        if private_word in json.dumps(olive, ensure_ascii=False):
            fail("산전 올리브 오일 유두 보습 공용 항목에 개인 정보(%s) 포함" % private_word)
    if "t_olive" not in plan["week36"]:
        fail("36주차 산전 올리브 오일 유두 보습 누락: %r" % (plan["week36"],))
    if "t_olive" in plan["oliveWeek35"]:
        fail("35주차에 산전 올리브 오일 유두 보습이 미리 노출: %r" % (plan["oliveWeek35"],))
    if plan["missed24"] <= 0 or plan["missed24afterDone"] != 0:
        fail("놓친 항목 계산: %r / %r" % (plan["missed24"], plan["missed24afterDone"]))
    if plan["weekLabel"] != ["11~13주", "임신 기간 내내", "출산 후"]:
        fail("주차 라벨: %r" % (plan["weekLabel"],))

    integrity = out["integrity"]
    for k in ("dup", "dupNames", "aliasBad", "legacyTaskCovered", "legacyGovCovered", "badCat"):
        if integrity[k]:
            fail("데이터 무결성 %s: %r" % (k, integrity[k]))
    if integrity["counts"]["plan"] != 50 or integrity["counts"]["baby"] != 117:
        fail("항목 수: %r" % integrity["counts"])

    mig = out["migrate"]
    for k in ("t01", "g01", "e1", "g16", "g17", "e5", "g02", "g04", "g18", "g22", "noBaby"):
        if not mig[k]:
            fail("예전 체크 이어받기 실패 %s: %r" % (k, mig))
    if mig["keys"] != 10:
        fail("예전 체크 이어받기 개수: %r" % mig["keys"])

    if out["stats"]["total"] != 117 or out["stats"]["done"] != 2:
        fail("준비물 체크 집계: %r" % out["stats"])
    if out["planStats"]["total"] != 50 or out["planStats"]["done"] != 2:
        fail("단계별 체크 집계: %r" % out["planStats"])

    for k, v in out["rendered"].items():
        if isinstance(v, bool) and not v:
            fail("렌더 출력 누락: %s" % k)
    if "출생신고" not in out["rendered"]["postHint"]:
        fail("출산 후 안내 문구: %r" % out["rendered"]["postHint"])
    if not (out["viewToggle"]["nowPanelHidden"] and not out["viewToggle"]["allPanelHidden"]):
        fail("전체 단계별 전환 실패: %r" % out["viewToggle"])
    if not (not out["viewToggleBack"]["nowPanelHidden"] and out["viewToggleBack"]["allPanelHidden"]):
        fail("지금 주수 전환 실패: %r" % out["viewToggleBack"])
    if not out["search"]["hit"] or not out["search"]["miss"] or out["search"]["count"] < 1:
        fail("전체 단계별 검색 필터: %r" % out["search"])
    if not out["cleanChecklist"]["noGovItems"] or not out["cleanChecklist"]["hasBabyItems"]:
        fail("3번 탭 정리 확인: %r" % out["cleanChecklist"])

    # 1번 탭 UX 개선(기한 문구·기한/습관 구분·아코디언)
    dl = out["deadline"]
    if not dl["isShort"] or not dl["nowHasDeadline"] or not dl["noOldPrefix"]:
        fail("기한 문구 간결화: %r" % (dl,))
    ns = out["nowSplit"]
    if not (ns["hasDated"] and ns["hasHabit"] and ns["datedFirst"]):
        fail("기한 있는 일/습관 구분: %r" % (ns,))
    if ns["datedItems"] < 1 or ns["habitItems"] < 1:
        fail("5주차 기한/습관 분류: %r" % (ns,))
    ac = out["accordion"]
    if any(ac[k] != "closed" for k in ("early", "mid", "late", "post", "ongoing")):
        fail("전체 단계별 아코디언 기본 상태(5개 단계 모두 접힘): %r" % (ac,))
    if not ac["hasCompletedBadge"] or not ac["hasArrow"]:
        fail("아코디언 헤더 배지·화살표: %r" % (ac,))
    act = out["accordionToggle"]
    if act["lateOpen"] != "open" or not act["earlyStillClosed"] or not act["midStillClosed"]:
        fail("아코디언 클릭 펼치기: %r" % (act,))
    acs = out["accordionSearch"]
    if not (acs["postOpen"] and acs["onlyPost"] and acs["bodyNotHidden"]):
        fail("검색 시 일치 단계 자동 펼침: %r" % (acs,))

    # index.html / styles.css 구조·색상 확인
    html_src = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    css_src = open(os.path.join(ROOT, "styles.css"), encoding="utf-8").read()
    html_checks = {
        "singleHeroCard": html_src.count('id="profileCard"') == 1 and html_src.count('class="card hero"') == 1 and 'class="card profile"' not in html_src,
        "heroFields": all(x in html_src for x in ['id="heroWeek"', 'id="heroDday"', 'id="heroBody"', 'id="profileToggle"', 'id="copyShareLink"', 'id="dueText"', 'id="fruitName"']),
        "heroMonth": 'id="heroMonth"' in html_src and html_src.index('id="heroDay"') < html_src.index('id="heroMonth"') < html_src.index('id="heroStage"'),
        "shareRound": ('class="share-round"' in html_src and 'aria-label="주수 링크 복사"' in html_src
                       and 'id="copyShareLink"' in html_src and "🔗 배우자와 주수 공유" not in html_src
                       and "<svg" in html_src[html_src.index('id="copyShareLink"'):html_src.index('id="copyShareLink"') + 700]),
        "noHeroWeekLabel": 'id="heroWeekLabel"' not in html_src and 'class="eyebrow"' not in html_src,
        "stagePill": 'id="heroStage"' in html_src and 'class="stage-pill"' in html_src,
        "sizeBox": all(x in html_src for x in ['id="sizeBox"', 'class="size-box"', 'class="size-bracket"', 'id="fruitIcon"', 'id="sizeCompare"', 'id="sizeCompareIcon"']),
        "ddayInProgress": (html_src.index('class="prog-top"') < html_src.index('id="heroDday"') < html_src.index('id="heroBar"')
                           and "heroDday" not in html_src[html_src.index('class="hero-side"'):html_src.index('class="hero-body"')]),
        "editInFoot": html_src.index('class="hero-foot"') < html_src.index('id="profileToggle"'),
        "noOldHeroBits": all(x not in html_src for x in ['hero-baby', 'fruitEmoji', 'profile-share', 'baby-line']),
        "noFruitTip": 'id="fruitTip"' not in html_src,
        "missedComplete": 'id="missedComplete"' in html_src,
        "searchPlaceholder": 'placeholder="지원 이름으로 찾기 (예: 출생신고)"' in html_src,
        "chkHeader": '<h2 id="tabChk">출산·신생아 준비물</h2>' in html_src,
        "nowStageBadge": 'id="nowStage"' in html_src and 'class="badge badge-sage now-stage"' in html_src,
    }
    for k, v in html_checks.items():
        if not v:
            fail("index.html 구조 확인(%s)" % k)
    css_checks = {
        "sage": ("--sage:#12947e" in css_src) and ("--sage-soft:#eaf6f3" in css_src) and ("--sage-deep:#0c6f5f" in css_src),
        "noOldEmerald": ("0d7a5f" not in css_src) and ("e6f5ef" not in css_src),
        "noOldSage": all(x not in css_src for x in ("4f6f52", "eef3ec", "f1f5ee", "3d5740", "86a888", "c8d7c4")),
        "mintLiterals": all(x in css_src for x in ("#56c6b1", "#bde0d8", "#eff8f6")),
        "tabular": "tabular-nums" in css_src and 'font-feature-settings:"tnum" 1' in css_src,
        "sansFallback": '"Noto Sans CJK KR"' in css_src,
    }
    for k, v in css_checks.items():
        if not v:
            fail("styles.css 확인(%s)" % k)

    def css_rule(sel):
        m = re.search(re.escape(sel) + r"\s*\{([^}]*)\}", css_src)
        return m.group(1) if m else ""
    dday_css = css_rule(".dday-pill")
    hero_css_checks = {
        "ddayCharcoal": ("background:var(--chip-on)" in dday_css and "color:#ffffff" in dday_css and "rose" not in dday_css),
        "sizeBoxTone": all(x in css_rule(".size-box") for x in ("#f7fcfa", "#bde0d8", "border-radius:18px")),
        "shareRound": all(x in css_rule(".share-round") for x in ("width:36px", "height:36px", "border-radius:50%", "var(--line)")),
        "bracketTone": ("border-left:2.5px solid var(--sage)" in css_rule(".size-bracket")),
        "fruitSvgBig": all(x in css_rule(".fruit-svg") for x in ("width:80px", "height:80px")),
        "stagePill": ("#bde0d8" in css_rule(".stage-pill") and "background:#ffffff" in css_rule(".stage-pill")),
        "heroMonth": all(x in css_rule(".hero-week .month") for x in ("font-size:15px", "font-weight:800", "white-space:nowrap")),
    }
    for k, v in hero_css_checks.items():
        if not v:
            fail("styles.css 히어로 확인(%s)" % k)

    # data/events.json 검증 및 app.js 미리보기 데이터와의 일치 확인
    events_path = os.path.join(ROOT, "data", "events.json")
    data = json.load(open(events_path, encoding="utf-8"))
    allowed_types = {"welcome", "tester", "event", "groupbuy"}
    seen = set()
    for ev in data.get("events", []):
        eid = ev.get("id")
        if not eid or eid in seen:
            fail("events.json id 누락/중복: %r" % eid)
        seen.add(eid)
        if ev.get("type") not in allowed_types:
            fail("events.json type 오류: %s (%r)" % (eid, ev.get("type")))
        for field in ("brand", "title", "summary"):
            if not ev.get(field):
                fail("events.json 필수 필드 누락: %s.%s" % (eid, field))
        if ev.get("link") and not ev["link"].startswith(("http://", "https://")):
            fail("events.json 링크 형식 오류: %s" % eid)
        for field in ("start", "end"):
            if ev.get(field):
                import datetime
                try:
                    datetime.date.fromisoformat(ev[field])
                except ValueError:
                    fail("events.json 날짜 형식 오류: %s.%s=%r" % (eid, field, ev[field]))
    fallback_ids = json.loads(ctx.eval("JSON.stringify(MamiKkomCore.FALLBACK_EVENTS.events.map(function(e){return e.id;}))"))
    if fallback_ids != [ev["id"] for ev in data["events"]]:
        fail("app.js FALLBACK_EVENTS가 data/events.json과 달라요. 미리보기 데이터를 함께 갱신하세요.")

    # 5주차(기본) 단계 뱃지 = 임신 초기
    if out["rendered"]["stageBadge"] != "임신 초기" or not out["rendered"]["stageBadgeShown"]:
        fail("5주차 단계 뱃지: %r / %r" % (out["rendered"]["stageBadge"], out["rendered"]["stageBadgeShown"]))

    # 22주차로 바꿔 '놓친 이전 항목' 접기 상자가 렌더되는지 확인
    ctx_m = run_app(prefill=False)
    m = json.loads(ctx_m.eval(r"""
    (function(){
      var now = new Date();
      var t = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      var due = MamiKkomCore.isoOf(t + (280 - 22 * 7 - 3) * 86400000);
      document.querySelector('#dueInput').value = due;
      document.querySelector('#profileForm')._ev.submit[0]({ preventDefault: function(){} });
      var h = __render['#missedList'] || '';
      return JSON.stringify({
        hidden: document.querySelector('#missedBox').hidden,
        summary: __render['#missedSummary.text'] || '',
        rows: (h.match(/data-plan=/g) || []).length,
        nowTitle: __render['#nowTitle.text'] || '',
        nowStage: __render['#nowStage.text'] || '',
        postHint: __render['#postHint.text'] || ''
      });
    })()
    """))
    if m["hidden"] or "지난 주수 항목" not in m["summary"] or "이미 챙기셨나요?" not in m["summary"] or m["rows"] < 1:
        fail("지난 주수 항목 접기 상자 표시(22주): %r" % (m,))
    if m["nowTitle"] != "이번 주 챙길 일" or "출생신고" not in m["postHint"]:
        fail("22주 지금 주수 화면: %r" % (m,))

    if m.get("nowStage") != "임신 중기":
        fail("22주 단계 뱃지: %r" % (m,))

    # 17주차: 이번 주 목록에 태아보험 제외, 단계 뱃지 임신 중기
    ctx_w = run_app(prefill=False)
    w17 = json.loads(ctx_w.eval(r"""
    (function(){
      var now = new Date();
      var t = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      var due = MamiKkomCore.isoOf(t + (280 - 17 * 7 - 6) * 86400000);
      document.querySelector('#dueInput').value = due;
      document.querySelector('#profileForm')._ev.submit[0]({ preventDefault: function(){} });
      var nowHtml = __render['#nowList'] || '';
      var g = MamiKkomCore.gestation(due);
      return JSON.stringify({
        week: g.week, day: g.day,
        hasTaeahNow: nowHtml.indexOf('태아보험') >= 0,
        hasTaeahMissed: (__render['#missedList'] || '').indexOf('태아보험') >= 0,
        badge: __render['#nowStage.text'] || '',
        badgeHidden: document.querySelector('#nowStage').hidden,
        nowTitle: __render['#nowTitle.text'] || '',
        heroWeek: __render['#heroWeek.text'] || '',
        heroUnit: __render['#heroWeekUnit.text'] || '',
        heroDay: __render['#heroDay.text'] || '',
        heroMonth: __render['#heroMonth.text'] || '',
        heroMonthHidden: document.querySelector('#heroMonth').hidden,
        heroStage: __render['#heroStage.text'] || '',
        heroStageHidden: document.querySelector('#heroStage').hidden,
        heroDday: __render['#heroDday.text'] || '',
        heroPct: __render['#heroPct.text'] || '',
        heroDays: __render['#heroDays.text'] || '',
        fruitName: __render['#fruitName.text'] || '',
        fruitSize: __render['#fruitSize.text'] || '',
        fruitWeight: __render['#fruitWeight.text'] || '',
        sizeCompare: __render['#sizeCompare.text'] || '',
        fruitIcon: __render['#fruitIcon'] || '',
        cmpIcon: __render['#sizeCompareIcon'] || '',
        sizeBoxHidden: document.querySelector('#sizeBox').hidden,
        dueText: __render['#dueText.text'] || '',
        shareHidden: document.querySelector('#copyShareLink').hidden
      });
    })()
    """))
    if w17["week"] != 17 or w17["day"] != 6:
        fail("17주 6일차 계산: %r" % (w17,))
    if w17["hasTaeahNow"]:
        fail("17주 이번 주 목록에 태아보험이 남음: %r" % (w17,))
    if not w17["hasTaeahMissed"]:
        fail("17주 지난 항목에 태아보험 없음: %r" % (w17,))
    if w17["badge"] != "임신 중기" or w17["badgeHidden"] or w17["nowTitle"] != "이번 주 챙길 일":
        fail("17주 단계 뱃지: %r" % (w17,))
    hero17 = {
        "heroWeek": "17", "heroUnit": "주", "heroDay": "6일차", "heroMonth": "· 5개월차",
        "heroStage": "임신 중기", "heroDday": "D-155", "heroPct": "45%", "heroDays": "125",
        "fruitName": "서양배만큼 컸어요", "fruitSize": "약 14cm", "fruitWeight": "약 180g",
        "sizeCompare": "신용카드(8.6cm)의 1.6배"
    }
    for k, want in hero17.items():
        if w17[k] != want:
            fail("17주 히어로 %s: 기대 %r, 실제 %r" % (k, want, w17[k]))
    if w17["heroStageHidden"] or w17["heroMonthHidden"] or w17["sizeBoxHidden"] or w17["shareHidden"]:
        fail("17주 히어로 숨김 상태 오류: %r" % ({k: w17[k] for k in ("heroStageHidden", "heroMonthHidden", "sizeBoxHidden", "shareHidden")},))
    if "<svg" not in w17["fruitIcon"] or "#cfe46f" not in w17["fruitIcon"] or "<ellipse cx=\"38\" cy=\"72\"" not in w17["fruitIcon"]:
        fail("17주 서양배 SVG 누락: %r" % (w17["fruitIcon"][:120],))
    if "<svg" not in w17["cmpIcon"] or "#12947e" not in w17["cmpIcon"]:
        fail("신용카드 비교 아이콘 누락: %r" % (w17["cmpIcon"][:120],))
    if not w17["dueText"].startswith("출산 예정일 ") or "D+" in w17["dueText"] or "D-" in w17["dueText"]:
        fail("예정일 줄 문구 오류: %r" % (w17["dueText"],))

    # ---- 히어로 SVG·비교 로직: 전 주수 구간 + 대표 주수 ----
    ha = out["heroArt"]
    if ha["artCount"] < 14 or ha["distinctKeys"] < 14:
        fail("과일 SVG 종류 부족: art=%r distinct=%r" % (ha["artCount"], ha["distinctKeys"]))
    if ha["badWeeks"]:
        fail("히어로 과일 전 주수 구간 오류 주수: %r" % (ha["badWeeks"],))
    if ha["parse"] != [14, 9.5, 0.1, 51]:
        fail("태아 길이 파싱: %r" % (ha["parse"],))
    f17 = ha["f17"]
    if (f17["key"], f17["title"], f17["len"], f17["wt"], f17["cmpText"]) != ("pear", "서양배만큼 컸어요", "약 14cm", "약 180g", "신용카드(8.6cm)의 1.6배"):
        fail("17주 과일 데이터: %r" % (f17,))
    f32 = ha["f32"]
    if (f32["key"], f32["title"], f32["len"], f32["wt"], f32["cmpText"]) != ("celery", "셀러리 다발만큼 컸어요", "약 42cm", "약 1.7kg", "2L 생수병(31cm)의 1.4배"):
        fail("32주 과일 데이터: %r" % (f32,))
    if ha["f4"]["key"] != "seed" or ha["f8"]["key"] != "raspberry" or ha["f12"]["key"] != "lime" or ha["f24"]["key"] != "corn" or ha["f40"]["key"] != "pumpkin":
        fail("구간별 대표 SVG 매핑 오류: %r" % ([(x["w"], x["key"]) for x in ha["weeks"] if x["w"] in (4, 8, 12, 24, 40)],))
    cmp = ha["cmp"]
    cmp_want = {
        "tiny": "쌀알·콩알만 한 크기", "berry": "블루베리 지름과 비슷해요", "buds": "에어팟 케이스(6cm)의 0.7배",
        "cardSame": "신용카드(8.6cm)와 비슷해요", "card14": "신용카드(8.6cm)의 1.6배",
        "bottle": "500ml 생수병(21cm)의 1.2배", "bottleBig": "2L 생수병(31cm)의 1.4배"
    }
    for k, want in cmp_want.items():
        if cmp.get(k) != want:
            fail("생활 사물 비교(%s): 기대 %r, 실제 %r" % (k, want, cmp.get(k)))
    if ("<svg" not in ha["svg17"] or "viewBox=\"0 0 100 100\"" not in ha["svg17"] or "#f7a8b8" not in ha["svg17"]
            or "undefined" in ha["svg17"] or ha["svg17"] == ha["svg32"] or "<svg" not in ha["svg32"]):
        fail("과일 SVG 출력 오류: %r / %r" % (ha["svg17"][:80], ha["svg32"][:80]))

    # 기본(5주 4일) 히어로: 초기 단계 pill·씨앗 SVG·작은 크기 비교
    h5 = json.loads(ctx.eval("""JSON.stringify({
      stage: __render['#heroStage.text'] || '', stageHidden: document.querySelector('#heroStage').hidden,
      month: __render['#heroMonth.text'] || '', monthHidden: document.querySelector('#heroMonth').hidden,
      name: __render['#fruitName.text'] || '', len: __render['#fruitSize.text'] || '',
      wt: __render['#fruitWeight.text'] || '', cmp: __render['#sizeCompare.text'] || '',
      icon: (__render['#fruitIcon'] || ''), due: __render['#dueText.text'] || ''
    })"""))
    if h5["stage"] != "임신 초기" or h5["stageHidden"]:
        fail("5주 단계 pill: %r" % (h5,))
    if h5["month"] != "· 2개월차" or h5["monthHidden"]:
        fail("5주 개월차 표시: %r" % (h5,))
    if (h5["name"], h5["len"], h5["wt"], h5["cmp"]) != ("참깨만큼 컸어요", "약 0.3cm", "1g 미만", "쌀알·콩알만 한 크기"):
        fail("5주 히어로 과일 표시: %r" % (h5,))
    if "<svg" not in h5["icon"] or "#efd6a6" not in h5["icon"]:
        fail("5주 씨앗 SVG 누락")

    # 32주 히어로: 셀러리 SVG + 2L 생수병 비교
    ctx_32 = run_app(prefill=False)
    h32 = json.loads(ctx_32.eval(r"""
    (function(){
      var now = new Date();
      var t = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      var due = MamiKkomCore.isoOf(t + (280 - 32 * 7) * 86400000);
      document.querySelector('#dueInput').value = due;
      document.querySelector('#profileForm')._ev.submit[0]({ preventDefault: function(){} });
      return JSON.stringify({
        week: __render['#heroWeek.text'] || '', day: __render['#heroDay.text'] || '',
        stage: __render['#heroStage.text'] || '',
        month: __render['#heroMonth.text'] || '', monthHidden: document.querySelector('#heroMonth').hidden,
        name: __render['#fruitName.text'] || '', cmp: __render['#sizeCompare.text'] || '',
        icon: (__render['#fruitIcon'] || ''), cmpIcon: (__render['#sizeCompareIcon'] || ''),
        pct: __render['#heroPct.text'] || '', days: __render['#heroDays.text'] || '',
        dday: __render['#heroDday.text'] || ''
      });
    })()
    """))
    if h32["week"] != "32" or h32["day"] != "0일차" or h32["stage"] != "임신 후기":
        fail("32주 히어로 주수·단계: %r" % (h32,))
    if h32["month"] != "· 8개월차" or h32["monthHidden"]:
        fail("32주 개월차 표시: %r" % (h32,))
    if h32["name"] != "셀러리 다발만큼 컸어요" or h32["cmp"] != "2L 생수병(31cm)의 1.4배":
        fail("32주 히어로 과일·비교: %r" % (h32,))
    if "#b9dd8a" not in h32["icon"] or "#b9dd8a" in w17["fruitIcon"]:
        fail("32주 셀러리 SVG가 17주 서양배와 구분되지 않음")
    if h32["pct"] != "80%" or h32["days"] != "224" or h32["dday"] != "D-56":
        fail("32주 진행률·D-day: %r" % (h32,))

    # 출산 후 히어로: 단계 pill·크기 박스 숨김, 일 경과 표시
    ctx_post = run_app(prefill=False)
    hp = json.loads(ctx_post.eval(r"""
    (function(){
      var now = new Date();
      var t = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      var due = MamiKkomCore.isoOf(t - 20 * 86400000);
      document.querySelector('#dueInput').value = due;
      document.querySelector('#profileForm')._ev.submit[0]({ preventDefault: function(){} });
      return JSON.stringify({
        week: __render['#heroWeek.text'] || '', unit: __render['#heroWeekUnit.text'] || '',
        day: __render['#heroDay.text'] || '', stageHidden: document.querySelector('#heroStage').hidden,
        month: __render['#heroMonth.text'] || '', monthHidden: document.querySelector('#heroMonth').hidden,
        boxHidden: document.querySelector('#sizeBox').hidden, dday: __render['#heroDday.text'] || '',
        pct: __render['#heroPct.text'] || '', shareHidden: document.querySelector('#copyShareLink').hidden,
        due: __render['#dueText.text'] || ''
      });
    })()
    """))
    if (hp["week"], hp["unit"], hp["day"]) != ("20", "일", "경과"):
        fail("출산 후 주수 표시: %r" % (hp,))
    if hp["month"] != "" or not hp["monthHidden"]:
        fail("출산 후 개월차 숨김: %r" % (hp,))
    if not hp["stageHidden"] or not hp["boxHidden"]:
        fail("출산 후 단계 pill·크기 박스가 숨겨지지 않음: %r" % (hp,))
    if hp["dday"] != "D+20" or hp["pct"] != "100%" or hp["shareHidden"]:
        fail("출산 후 D-day·진행률·공유 버튼: %r" % (hp,))
    if not hp["due"].startswith("출산 예정일 "):
        fail("출산 후 예정일 줄: %r" % (hp["due"],))

    # 미입력: 깨짐 없이 예정일 안내 + 공유·단계 pill 숨김
    ctx_empty = run_app(prefill=False)
    he = json.loads(ctx_empty.eval("""JSON.stringify({
      due: __render['#dueText.text'] || '', shareHidden: document.querySelector('#copyShareLink').hidden,
      stageHidden: document.querySelector('#heroStage').hidden, stage: __render['#heroStage.text'] || '',
      summary: __render['#profileSummary.text'] || ''
    })"""))
    if he["due"] != "출산 예정일을 입력해 주세요" or not he["shareHidden"] or not he["stageHidden"]:
        fail("미입력 히어로 상태: %r" % (he,))
    if he["summary"] != "아직 입력하지 않았어요":
        fail("미입력 요약 문구: %r" % (he["summary"],))

    # 지난 항목 한 번에 완료 + 되돌리기 토스트
    m2 = json.loads(ctx_m.eval(r"""
    (function(){
      document.querySelector('#missedComplete')._ev.click[0]();
      var plan1 = JSON.parse(window.localStorage.getItem('mamikkom.v1.plan') || '{}');
      var after = {
        hidden: document.querySelector('#missedBox').hidden,
        rows: ((__render['#missedList'] || '').match(/data-plan=/g) || []).length,
        toastHtml: __render['#toast'] || '',
        doneKeys: Object.keys(plan1).length
      };
      var undoBtns = document.querySelector('#toastUndo')._ev.click || [];
      if (undoBtns.length) undoBtns[0]();
      var plan2 = JSON.parse(window.localStorage.getItem('mamikkom.v1.plan') || '{}');
      after.undoRows = ((__render['#missedList'] || '').match(/data-plan=/g) || []).length;
      after.undoDoneKeys = Object.keys(plan2).length;
      after.undoToast = __render['#toast.text'] || '';
      return JSON.stringify(after);
    })()
    """))
    if not (m2["hidden"] and m2["rows"] == 0 and m2["doneKeys"] == m["rows"] and "되돌리기" in m2["toastHtml"]):
        fail("지난 항목 한 번에 완료: %r" % (m2,))
    if m2["undoRows"] != m["rows"] or m2["undoDoneKeys"] != 0 or "되돌렸" not in m2["undoToast"]:
        fail("일괄 완료 되돌리기: %r" % (m2,))

    # 배우자 공유 버튼 토스트 문구
    ctx.eval("document.querySelector('#copyShareLink')._ev.click[0]()")
    for _ in range(10):
        if not ctx.execute_pending_job():
            break
    share_toast = ctx.eval("__render['#toast.text'] || ''")
    if share_toast != "주수 링크를 복사했어요 (체크 기록은 각 기기에 저장돼요)":
        fail("공유 토스트 문구: %r" % (share_toast,))

    # URL 파라미터(주수 링크) 로드·갱신 검증
    check_url_persistence(ctx, ctx.eval("__dueISO"))

    # 준비 스타일 tier 데이터 검증
    tiers = out["tiers"]
    if tiers["bad"]:
        fail("tier 값 누락/오류: %r" % (tiers["bad"],))
    if not (25 <= tiers["cumulativeMinimal"] <= 30):
        fail("minimal 개수 범위(25~30): %r" % (tiers["cumulativeMinimal"],))
    if not (55 <= tiers["cumulativeStandard"] <= 65):
        fail("standard 누적 개수 범위(55~65): %r" % (tiers["cumulativeStandard"],))
    if tiers["cumulativeMaximal"] != 117:
        fail("maximal 누적 개수 117 아님: %r" % (tiers["cumulativeMaximal"],))
    if tiers["anyEssential"]:
        fail("필수(essential) 속성이 남아 있음: %r" % (tiers["anyEssential"],))
    if tiers["anyOptionWord"]:
        fail("baby 항목 이름/비고에 '선택'이 남아 있음: %r" % (tiers["anyOptionWord"],))

    # BEST 3 데이터 검증
    b3 = out["best3"]
    if b3["bad"]:
        fail("BEST 3 데이터 오류: %r" % (b3["bad"],))
    if not (15 <= b3["itemCount"] <= 20):
        fail("BEST 3 품목 수(15~20) 범위 밖: %r" % (b3["itemCount"],))
    if b3["productCount"] != b3["itemCount"] * 3:
        fail("BEST 3 상품 수가 품목×3과 다름: %r" % (b3["productCount"],))
    required_disclosure = "이 서비스의 쿠팡 상품 링크는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다."
    if b3["disclosure"] != required_disclosure:
        fail("쿠팡 파트너스 고지 문구 불일치: %r" % (b3["disclosure"],))
    if b3["label"] != "🔥 쿠팡 판매량 TOP 3 (2026.12.18 기준)":
        fail("BEST 3 토글 문구 불일치: %r" % (b3["label"],))
    b50n = b3["b50"]
    if len(b50n) != 3 or "베베그로우" not in b50n[0] or "닥터브라운" not in b50n[1] or "더블하트" not in b50n[2]:
        fail("b50 젖병 TOP 3 순서(베베그로우→닥터브라운→더블하트) 불일치: %r" % (b50n,))

    # TOP 1 데이터 검증
    t1 = out["top1"]
    if t1["bad"]:
        fail("TOP 1 데이터 오류: %r" % (t1["bad"],))
    if t1["itemCount"] != 96:
        fail("TOP 1 품목 수(96) 불일치: %r" % (t1["itemCount"],))
    if t1["disclosure"] != required_disclosure:
        fail("TOP 1 고지 문구 불일치: %r" % (t1["disclosure"],))
    if t1["updatedAt"] != "2026-12-21" or t1["label"] != "🏆 쿠팡 판매량 1위 (2026.12.21 기준)":
        fail("TOP 1 메타 불일치: %r %r" % (t1["updatedAt"], t1["label"]))
    if not t1["hasSamples"]:
        fail("TOP 1 샘플 항목 누락")

    tu = out["tierUi"]
    if tu["maxRows"] != 117:
        fail("맥시멀 목록 행 수: %r" % (tu["maxRows"],))
    if tu["minRows"] != tiers["counts"]["minimal"]:
        fail("미니멀 필터 행 수 불일치: %r vs %r" % (tu["minRows"], tiers["counts"]["minimal"]))
    if ("0 / %d" % tiers["counts"]["minimal"]) not in tu["minDone"]:
        fail("미니멀 진행률 문구 오류: %r" % (tu["minDone"],))
    if str(tiers["counts"]["minimal"]) not in tu["minSub"]:
        fail("미니멀 부제 오류: %r" % (tu["minSub"],))
    if ("0 / 117") not in tu["maxDoneAfter"]:
        fail("맥시멀 복귀 후 진행률 오류: %r" % (tu["maxDoneAfter"],))
    for k in ("hasBestToggle", "hasBestLabel", "hasTop1Toggle", "hasTop1Label", "top1Sponsored", "sponsored", "hasCoupangLink", "hasDisclosure", "noEssentialBadge", "noOptionWord", "tierChips", "minHasAllToggles"):
        if not tu[k]:
            fail("tier/BEST3 렌더 검증 실패: %s (%r)" % (k, tu))
    if tu["bestCount"] != b3["itemCount"]:
        fail("BEST 3 토글 개수 불일치: %r vs %r" % (tu["bestCount"], b3["itemCount"]))
    if tu["top1Count"] != t1["itemCount"]:
        fail("TOP 1 토글 개수 불일치: %r vs %r" % (tu["top1Count"], t1["itemCount"]))

    print("OK — app.js 실행, 핵심 계산, PLAN 단일 원천·중복 0, 데이터 무결성, 초기 렌더, events.json, URL 파라미터, tier 필터, BEST 3, TOP 1 확인")
    print(json.dumps(out, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
