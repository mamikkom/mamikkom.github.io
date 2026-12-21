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

  out.phase = {
    prep: C.phaseKeyFor(pre),
    early: C.phaseKeyFor(g("2027-07-15")),
    mid: C.phaseKeyFor(g("2027-04-26")),
    late: C.phaseKeyFor(g("2027-02-15")),
    post: C.phaseKeyFor(post)
  };

  out.tasks = {
    now: C.filterTasks("now", 5, {}).map(function(t){ return t.id; }),
    soon: C.filterTasks("soon", 5, {}).length,
    done: C.filterTasks("done", 5, { t01: 1, t04: 1 }).map(function(t){ return t.id; }),
    all: C.filterTasks("all", 5, {}).length
  };
  out.fruit = C.weekData(5).fruit;
  out.fruitClamp = C.weekData(55).fruit;

  var win = C.examWindow(C.EXAMS[0], C.parseDate("2027-08-15"));
  out.exam = { start: C.isoOf(win.start), end: C.isoOf(win.end), spanDays: (win.end - win.start) / 86400000, now: C.examState(C.EXAMS[0], 12), past: C.examState(C.EXAMS[0], 20) };

  var st = C.checkStats(C.BABY_ITEMS, { b01: 1, b02: 1 });
  out.stats = { total: st.total, done: st.done, pct: st.pct };

  out.status = {
    open: C.eventStatus({ start: "2026-12-01", end: "2026-12-30" }, T).key,
    soon: C.eventStatus({ start: "2026-12-01", end: "2026-12-20" }, T).key,
    today: C.eventStatus({ start: "2026-12-01", end: "2026-12-17" }, T).key,
    ended: C.eventStatus({ start: "2026-11-01", end: "2026-12-01" }, T).key,
    upcoming: C.eventStatus({ start: "2027-01-01", end: "2027-01-31" }, T).key,
    always: C.eventStatus({ always: true }, T).key,
    sample: C.eventStatus({ sample: true }, T).key
  };

  var ids = {}, dup = [];
  C.TASKS.concat(C.GOV_ITEMS, C.BABY_ITEMS).forEach(function(x){ if (ids[x.id]) dup.push(x.id); ids[x.id] = 1; });
  out.integrity = {
    dup: dup,
    badWeeks: C.TASKS.filter(function(t){ return t.w[0] < 4 || t.w[1] > 41 || t.w[0] > t.w[1]; }).map(function(t){ return t.id; }),
    badCat: C.BABY_ITEMS.filter(function(i){ return ["산모 용품","의류","침구","수유 용품","위생 용품","목욕","세탁·정리","외출","장난감·놀이","기타"].indexOf(i.cat) < 0; }).map(function(i){ return i.id; }),
    badStage: C.GOV_ITEMS.filter(function(i){ return ["임신 초기","임신 중기","임신 후기","출산 후"].indexOf(i.stage) < 0; }).map(function(i){ return i.id; }),
    counts: { tasks: C.TASKS.length, gov: C.GOV_ITEMS.length, baby: C.BABY_ITEMS.length, phases: C.PHASES.length, events: C.FALLBACK_EVENTS.events.length }
  };

  out.rendered = {
    taskList: (__render["#taskList"] || "").indexOf("엽산 복용") >= 0,
    examList: (__render["#examList"] || "").indexOf("기형아") >= 0,
    suppList: (__render["#suppList"] || "").indexOf("철분") >= 0,
    chkList: (__render["#chkList"] || "").indexOf("임신확인서") >= 0,
    evList: (__render["#evList"] || "").indexOf("베베숲") >= 0
  };
  out.header = __render["#hdrWeek.text"] || "";

  /* ---- 준비 스타일 tier 데이터 ---- */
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
    anyEssential: C.BABY_ITEMS.concat(C.GOV_ITEMS).filter(function(it){ return it.essential; }).length,
    anyOptionWord: C.BABY_ITEMS.filter(function(it){ return it.n.indexOf("선택") >= 0 || it.note.indexOf("선택") >= 0; }).map(function(it){ return it.id; })
  };

  /* ---- BEST 3 데이터 ---- */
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

  /* ---- TOP 1 데이터 ---- */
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

  /* ---- 준비물 체크: BEST 3 토글·고지 문구·tier 필터 렌더 ---- */
  document.querySelector("#chkTabBaby")._ev.click[0]();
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
  /* minimal 목록에도 best3 토글이 있어야 함(b50, b52 등) */
  out.tierUi.minHasAllToggles = htmlMin.indexOf('data-best3="b50"') >= 0 && htmlMin.indexOf('data-top1="b09"') >= 0;
  tierClick("maximal");
  out.tierUi.maxDoneAfter = __render["#chkDone.text"] || "";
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
      summary: __render['#profileSummary.text'] || '',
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
        expectHdr: '임신 ' + g.week + '주 ' + g.day + '일',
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
    if out["tasks"]["all"] != 36:
        fail("할 일 전체 개수: %r" % out["tasks"]["all"])
    if out["exam"]["spanDays"] != 20:
        fail("검사 기간 계산: %r" % out["exam"])
    if out["stats"]["total"] != 117 or out["stats"]["done"] != 2:
        fail("체크 집계: %r" % out["stats"])
    integrity = out["integrity"]
    for k in ("dup", "badWeeks", "badCat", "badStage"):
        if integrity[k]:
            fail("데이터 무결성 %s: %r" % (k, integrity[k]))
    for k, v in out["rendered"].items():
        if not v:
            fail("렌더 출력 누락: %s" % k)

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

    # tier 필터·BEST 3 렌더 검증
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
    if ("보통 %.0f%%" % 0) and str(tiers["counts"]["minimal"]) not in tu["minSub"]:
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

    print("OK — app.js 실행, 핵심 계산, 데이터 무결성, 초기 렌더, events.json, URL 파라미터, tier 필터, BEST 3, TOP 1 확인")
    print(json.dumps(out, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
