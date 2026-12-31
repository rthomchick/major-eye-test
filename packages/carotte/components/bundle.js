/* @ds-bundle: {"format":4,"namespace":"Carotte","components":[{"name":"Button"},{"name":"Link"},{"name":"IconButton"},{"name":"Chip"},{"name":"ChipGroup"},{"name":"SegmentedControl"},{"name":"TextField"},{"name":"Select"},{"name":"Checkbox"},{"name":"RatingScale"},{"name":"Wordmark"},{"name":"GlobalHeader"},{"name":"Breadcrumb"},{"name":"SectionNav"},{"name":"FeedbackBar"},{"name":"Toast"},{"name":"InlineMessage"},{"name":"FieldError"},{"name":"ConfirmButton"},{"name":"FeedbackSheet"},{"name":"Placeholder"},{"name":"GameHead"},{"name":"GameNote"},{"name":"Lens"},{"name":"Phoropter"},{"name":"EyeChart"},{"name":"StartCard"},{"name":"TestOptions"},{"name":"PageToc"},{"name":"Question"},{"name":"Prose"},{"name":"Screenshot"},{"name":"PickCard"},{"name":"PickTestCard"},{"name":"FieldGroup"},{"name":"JumpMenu"},{"name":"TestPromo"},{"name":"Badge"},{"name":"InfoTip"},{"name":"RxCard"},{"name":"RxSection"},{"name":"RxSummary"},{"name":"InterestCode"},{"name":"FocusMeter"},{"name":"LeanMeters"},{"name":"CodeStrip"},{"name":"PickList"},{"name":"FieldDots"},{"name":"GuideCard"},{"name":"TestCard"},{"name":"RecentTests"},{"name":"CardRow"},{"name":"ExploredMeter"},{"name":"Heatmap"},{"name":"Handout"},{"name":"UnlockPanel"},{"name":"UnlockNote"},{"name":"Cite"},{"name":"MajorBanner"},{"name":"PullQuote"},{"name":"VideoFrame"},{"name":"QuickFacts"},{"name":"TagCard"},{"name":"Spectrum"},{"name":"DayTimeline"},{"name":"FitBars"},{"name":"InterestMap"},{"name":"FitList"},{"name":"KeyFigures"},{"name":"SalaryRange"},{"name":"WhoHires"},{"name":"CareerPaths"},{"name":"AIExposureTable"},{"name":"Pathway"},{"name":"StatCallout"},{"name":"ShareBand"},{"name":"GetReadyHero"},{"name":"Checklist"},{"name":"SchoolList"},{"name":"MajorMap"},{"name":"AskPanel"},{"name":"SourceList"},{"name":"compactNumber"},{"name":"formatFact"}]} */
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // page:react
  var require_react = __commonJS({
    "page:react"(exports, module) {
      module.exports = window.React;
    }
  });

  // src/carotte.jsx
  var carotte_exports = {};
  __export(carotte_exports, {
    AIExposureTable: () => AIExposureTable,
    AskPanel: () => AskPanel,
    Badge: () => Badge,
    Breadcrumb: () => Breadcrumb,
    Button: () => Button,
    CardRow: () => CardRow,
    CareerPaths: () => CareerPaths,
    Checkbox: () => Checkbox,
    Checklist: () => Checklist,
    Chip: () => Chip,
    ChipGroup: () => ChipGroup,
    Cite: () => Cite,
    CodeStrip: () => CodeStrip,
    ConfirmButton: () => ConfirmButton,
    DayTimeline: () => DayTimeline,
    ExploredMeter: () => ExploredMeter,
    EyeChart: () => EyeChart,
    FeedbackBar: () => FeedbackBar,
    FeedbackSheet: () => FeedbackSheet,
    FieldDots: () => FieldDots,
    FieldError: () => FieldError,
    FieldGroup: () => FieldGroup,
    FitBars: () => FitBars,
    FitList: () => FitList,
    FocusMeter: () => FocusMeter,
    GUIDE_SECTIONS: () => GUIDE_SECTIONS,
    GameHead: () => GameHead,
    GameNote: () => GameNote,
    GetReadyHero: () => GetReadyHero,
    GlobalHeader: () => GlobalHeader,
    GuideCard: () => GuideCard,
    Handout: () => Handout,
    Heatmap: () => Heatmap,
    Icon: () => Icon,
    IconButton: () => IconButton,
    InfoTip: () => InfoTip,
    InlineMessage: () => InlineMessage,
    InterestCode: () => InterestCode,
    InterestMap: () => InterestMap,
    JumpMenu: () => JumpMenu,
    KeyFigures: () => KeyFigures,
    LeanMeters: () => LeanMeters,
    Lens: () => Lens,
    Link: () => Link,
    MajorBanner: () => MajorBanner,
    MajorMap: () => MajorMap,
    PageToc: () => PageToc,
    Pathway: () => Pathway,
    Phoropter: () => Phoropter,
    PickCard: () => PickCard,
    PickList: () => PickList,
    PickTestCard: () => PickTestCard,
    Placeholder: () => Placeholder,
    Prose: () => Prose,
    PullQuote: () => PullQuote,
    Question: () => Question,
    QuickFacts: () => QuickFacts,
    RatingScale: () => RatingScale,
    RecentTests: () => RecentTests,
    RxCard: () => RxCard,
    RxSection: () => RxSection,
    RxSummary: () => RxSummary,
    SalaryRange: () => SalaryRange,
    SchoolList: () => SchoolList,
    Screenshot: () => Screenshot,
    SectionNav: () => SectionNav,
    SegmentedControl: () => SegmentedControl,
    Select: () => Select,
    ShareBand: () => ShareBand,
    SourceList: () => SourceList,
    Spectrum: () => Spectrum,
    StartCard: () => StartCard,
    StatCallout: () => StatCallout,
    StateIcon: () => StateIcon,
    TEXT: () => TEXT,
    TagCard: () => TagCard,
    TestCard: () => TestCard,
    TestOptions: () => TestOptions,
    TestPromo: () => TestPromo,
    TextField: () => TextField,
    Toast: () => Toast,
    UnlockNote: () => UnlockNote,
    UnlockPanel: () => UnlockPanel,
    VideoFrame: () => VideoFrame,
    WhoHires: () => WhoHires,
    Wordmark: () => Wordmark,
    compactNumber: () => compactNumber,
    formatFact: () => formatFact,
    setText: () => setText
  });

  // src/shared.jsx
  var import_react = __toESM(require_react());
  var { useState, useEffect, useRef, useId } = import_react.default;
  var useLayoutEffect = typeof window === "undefined" ? import_react.default.useEffect : import_react.default.useLayoutEffect;
  var stillMotion = () => typeof window === "undefined" || !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function useMotion() {
    const [on, setOn] = useState(false);
    useLayoutEffect(() => {
      if (!stillMotion()) setOn(true);
    }, []);
    return on;
  }
  function useAwake() {
    const [awake, setAwake] = useState(false);
    useLayoutEffect(() => {
      setAwake(true);
    }, []);
    return awake;
  }
  var never = () => () => {
  };
  function useFromServer() {
    const waking = import_react.default.useSyncExternalStore ? import_react.default.useSyncExternalStore(never, () => false, () => true) : false;
    return useRef(waking).current;
  }
  var PHONE = "(max-width: 600px)";
  function usePhone(layout, query = PHONE) {
    const auto = isAuto(layout);
    const [narrow, setNarrow] = useState(false);
    useLayoutEffect(() => {
      if (!auto || !window.matchMedia) return void 0;
      const q = window.matchMedia(query), paper = window.matchMedia("print");
      const set = () => setNarrow(q.matches), follow = () => {
        if (!paper.matches) set();
      };
      set();
      q.addEventListener("change", follow);
      return () => q.removeEventListener("change", follow);
    }, [auto, query]);
    return auto ? narrow : layout === "phone";
  }
  var isAuto = (layout) => layout == null || layout === "auto";
  function Sparkle({ points, className }) {
    return /* @__PURE__ */ import_react.default.createElement("span", { className: cx("ct-spark", className), "aria-hidden": "true" }, points.map(([x, y, d, sz, tone], i) => /* @__PURE__ */ import_react.default.createElement(
      "svg",
      {
        key: i,
        viewBox: "0 0 16 16",
        "data-t": tone || void 0,
        style: {
          left: `${x}%`,
          top: typeof y === "number" ? `${y}px` : y,
          "--d": `${d}ms`,
          ...sz ? { width: sz, height: sz, marginLeft: -sz / 2, marginTop: -sz / 2 } : null
        }
      },
      /* @__PURE__ */ import_react.default.createElement("path", { d: "M8 0c.6 4.6 2.8 7 8 8-5.2 1-7.4 3.4-8 8-.6-4.6-2.8-7-8-8 5.2-1 7.4-3.4 8-8z" })
    )));
  }
  function whenMostlyInView(el, go) {
    let timer = null;
    const io = new IntersectionObserver((es) => {
      const e = es[es.length - 1];
      const vh = e.rootBounds && e.rootBounds.height || window.innerHeight;
      const ok = e.isIntersecting && (e.intersectionRatio >= 0.4 || e.intersectionRect.height >= vh * 0.5);
      if (ok && !timer) timer = setTimeout(() => {
        timer = null;
        io.disconnect();
        go();
      }, 150);
      else if (!ok && timer) {
        clearTimeout(timer);
        timer = null;
      }
    }, { rootMargin: "0px 0px -64px 0px", threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] });
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) clearTimeout(timer);
    };
  }
  function framedAndWhole() {
    let framed = false;
    try {
      framed = window.self !== window.top;
    } catch (e) {
      framed = true;
    }
    const d = document.documentElement;
    if (!framed || d.getAttribute("data-carotte-motion") === "always") return false;
    return d.scrollHeight <= window.innerHeight + 1;
  }
  function useDrawIn() {
    const ref = useRef(null);
    const fromServer = useFromServer();
    useLayoutEffect(() => {
      const el = ref.current;
      if (!el || typeof IntersectionObserver !== "function") return void 0;
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return void 0;
      if (el.closest("[hidden]")) return void 0;
      if (fromServer) {
        const b = el.getBoundingClientRect();
        if (b.top < window.innerHeight && b.bottom > 0) return void 0;
      }
      if (framedAndWhole()) {
        el.setAttribute("data-draw", "still");
        return void 0;
      }
      el.setAttribute("data-draw", "wait");
      let stop = null;
      const go = () => {
        el.setAttribute("data-draw", "go");
        if (stop) stop();
        window.removeEventListener("beforeprint", go);
      };
      stop = whenMostlyInView(el, go);
      window.addEventListener("beforeprint", go);
      return () => {
        stop();
        window.removeEventListener("beforeprint", go);
      };
    }, []);
    return ref;
  }
  var cx = (...parts) => parts.filter(Boolean).join(" ");
  var PATHS = {
    menu: /* @__PURE__ */ import_react.default.createElement("path", { d: "M4 7h16M4 12h16M4 17h16" }),
    close: /* @__PURE__ */ import_react.default.createElement("path", { d: "M6 6l12 12M18 6L6 18" }),
    "chevron-down": /* @__PURE__ */ import_react.default.createElement("path", { d: "M6 9l6 6 6-6" }),
    "chevron-left": /* @__PURE__ */ import_react.default.createElement("path", { d: "M15 6l-6 6 6 6" }),
    "chevron-right": /* @__PURE__ */ import_react.default.createElement("path", { d: "M9 6l6 6-6 6" }),
    info: /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("circle", { cx: "12", cy: "12", r: "9" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M12 11v6" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "12", cy: "7.6", r: "0.6", fill: "currentColor" })),
    print: /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("path", { d: "M7 9V4h10v5" }), /* @__PURE__ */ import_react.default.createElement("rect", { x: "4", y: "9", width: "16", height: "7", rx: "2" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M7 14h10v6H7z" })),
    "chevron-up": /* @__PURE__ */ import_react.default.createElement("path", { d: "M6 15l6-6 6 6" }),
    "arrow-right": /* @__PURE__ */ import_react.default.createElement("path", { d: "M5 12h14M13 6l6 6-6 6" }),
    eye: /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("path", { d: "M1.5 12s3.8-7 10.5-7 10.5 7 10.5 7-3.8 7-10.5 7S1.5 12 1.5 12z" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "12", cy: "12", r: "3.2", fill: "currentColor" })),
    play: /* @__PURE__ */ import_react.default.createElement("path", { d: "M8 5.5v13l10.5-6.5z", fill: "currentColor", stroke: "none" }),
    expand: /* @__PURE__ */ import_react.default.createElement("path", { d: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" }),
    reset: /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("path", { d: "M4.5 12a7.5 7.5 0 1 0 2.2-5.3" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M4 4v4.5h4.5" })),
    pin: /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("path", { d: "M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "12", cy: "10", r: "2.3" })),
    filters: /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("path", { d: "M4 7h10M18 7h2M4 17h4M12 17h8" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "16", cy: "7", r: "2" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "10", cy: "17", r: "2" })),
    check: /* @__PURE__ */ import_react.default.createElement("path", { d: "M5 12.5l4.2 4.2L19 7" })
  };
  function Icon({ name, size = 20, strokeWidth = 2, title }) {
    return /* @__PURE__ */ import_react.default.createElement(
      "svg",
      {
        className: "ct-icon",
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": title ? void 0 : "true",
        role: title ? "img" : void 0
      },
      title ? /* @__PURE__ */ import_react.default.createElement("title", null, title) : null,
      PATHS[name]
    );
  }
  function StateIcon({ kind, size = 20 }) {
    if (kind === "warning") {
      return /* @__PURE__ */ import_react.default.createElement("svg", { className: "ct-state-icon ct-state-icon--warning", width: size, height: size, viewBox: "0 0 20 20", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { className: "ct-warn-fill", d: "M10 1.6L19.2 17.6H0.8z", strokeLinejoin: "round" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M10 7.4v4.8", stroke: "var(--feedback-warning-mark)", strokeWidth: "2", strokeLinecap: "round" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "10", cy: "14.7", r: "1.15", fill: "var(--feedback-warning-mark)" }));
    }
    if (kind === "info") {
      return /* @__PURE__ */ import_react.default.createElement("svg", { className: "ct-state-icon", width: size, height: size, viewBox: "0 0 20 20", "aria-hidden": "true", fill: "none", stroke: "currentColor" }, /* @__PURE__ */ import_react.default.createElement("circle", { cx: "10", cy: "10", r: "8.2", strokeWidth: "1.8" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "10", cy: "6.2", r: "1.25", fill: "currentColor", stroke: "none" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M10 9v5.4", strokeWidth: "2", strokeLinecap: "round" }));
    }
    const mark = kind === "success" ? /* @__PURE__ */ import_react.default.createElement("path", { d: "M5.8 10.4l2.8 2.8 5.6-6", fill: "none", stroke: "var(--ct-icon-knockout, #fff)", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round" }) : /* @__PURE__ */ import_react.default.createElement("path", { d: "M6.6 6.6l6.8 6.8M13.4 6.6l-6.8 6.8", stroke: "var(--ct-icon-knockout, #fff)", strokeWidth: "2", strokeLinecap: "round" });
    return /* @__PURE__ */ import_react.default.createElement("svg", { className: "ct-state-icon", width: size, height: size, viewBox: "0 0 20 20", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("circle", { cx: "10", cy: "10", r: "9", fill: "currentColor" }), mark);
  }
  function compactNumber(n) {
    const a = Math.abs(Number(n)), sign = Number(n) < 0 ? "−" : "";
    if (!isFinite(a)) return "";
    if (a < 1e3) return sign + String(Math.round(a));
    const units = [[1e3, "k"], [1e6, "M"], [1e9, "B"]];
    for (let i = units.length - 1; i >= 0; i--) {
      const [d, u] = units[i];
      if (a < d) continue;
      const tenths = Math.ceil(a / (d / 10) - 1e-9);
      if (tenths >= 1e4 && units[i + 1]) return sign + compactNumber(units[i + 1][0]).replace(/^\u2212/, "");
      const x = tenths / 10;
      return sign + (Number.isInteger(x) ? String(x) : x.toFixed(1)) + u;
    }
    return sign + String(a);
  }
  function formatFact(v) {
    if (v === null || v === void 0 || v === "") return null;
    if (typeof v === "number") return compactNumber(v);
    const t = String(v).trim();
    if (/^-?[\d,]+(\.\d+)?$/.test(t) && Math.abs(Number(t.replace(/,/g, ""))) >= 1e3) return compactNumber(Number(t.replace(/,/g, "")));
    return t.replace(/^-(?=\d)/, "−");
  }

  // src/text.jsx
  var TEXT = {
    "browse.testNumber": "Test {number}",
    "common.viewResults": "View results",
    "browse.viewTestResults": "View results for Test {number}",
    "browse.underConstruction": "Under construction",
    "banner.photo": "Photo:",
    "banner.onUnsplash": "on Unsplash",
    "cite.source": "Source {number}",
    "video.play": "Play video",
    "spectrum.far": "Far toward {side}",
    "spectrum.some": "Somewhat toward {side}",
    "spectrum.middle": "In the middle, between {left} and {right}",
    "fit.outOf": "{value} out of 5",
    "fit.you": "you",
    "fit.loveTitle": "You’ll probably love it if",
    "fit.twiceTitle": "Think twice if",
    "interestMap.you": "You",
    "interestMap.label": "Shape of {major} across the six interest types.",
    "interestMap.labelWithYou": "Shape of {major} across the six interest types, with yours over it.",
    "figures.label": "At a glance",
    "salary.median": "typical yearly pay",
    "salary.range": "Most earn {low} to {high}",
    "salary.noRange": "Range not published for this job",
    "salary.keyMedian": "Typical pay",
    "salary.keyRange": "Middle 80% of earners",
    "salary.keyAll": "All U.S. jobs, {all}",
    "salary.readMedian": "Typical pay {median}.",
    "salary.readRange": "Most earn {low} to {high}.",
    "salary.readNoRange": "Range not published.",
    "salary.readAll": "All U.S. jobs {all}.",
    "careers.whoHires": "Who hires",
    "careers.tabs": "Career paths",
    "careers.gettingStarted": "Getting started and outlook",
    "ai.career": "Career",
    "ai.growth": "Job growth by {year}",
    "ai.growthNoYear": "Job growth",
    "ai.exposure": "How much AI can do",
    "ai.level1": "Low",
    "ai.level2": "Moderate",
    "ai.level3": "High",
    "ai.level4": "Very high",
    "ai.readLevel": "{level}, {number} of 4",
    "share.copy": "Copy link",
    "share.print": "Print a summary",
    "ready.label": "Get ready overview",
    "ready.title": "Get ready for {major}",
    "ready.varies": "Varies by college.",
    "ready.lookFor": "What colleges look for",
    "checklist.done": "{done} of {total} done",
    "checklist.saved": "Checkmarks are saved on this device.",
    "schools.sortBy": "Sort by",
    "schools.state": "State",
    "schools.nearMe": "Near me",
    "schools.moreFilters": "More filters",
    "schools.graduates": { text: "graduates in this major", one: "graduate in this major" },
    "schools.admitted": "{rate} of first-year applicants admitted",
    "map.title": "Map of majors related to {major}",
    "map.label": "Majors related to {major}",
    "map.hasGuide": "{major}, has a guide",
    "map.hasGuideFit": "{major}, has a guide, strong fit for your interest code",
    "map.isFit": "{major}, strong fit for your interest code",
    "map.backTo": "{major}: back to this major",
    "map.reset": "Reset",
    "map.resetTo": "Reset: {label}",
    "map.legend": "Legend",
    "map.legendLabel": "Map legend",
    "map.legendSize": "Bigger = closer match",
    "map.legendGuide": "Has a guide",
    "map.legendOuter": "Outer ring: less closely related",
    "map.legendFit": "Dashed ring: strong fit for your interest code ({code})",
    "map.close": "Close, back to {major}",
    "map.centeredOn": "Centered on",
    "map.thisMajor": "This major",
    "map.relatedTo": "Related to {major}",
    "map.howRelates": "How it relates to {major}",
    "map.through": "One step further out, through {major}.",
    "map.code": "Interest types",
    "map.math": "Math",
    "map.hint": "Select a major on the map to see how it relates to {major}.",
    "map.center": "Center the map here",
    "map.read": "Read the guide",
    "map.see": "See this major",
    "ask.title": "Ask about {major}",
    "ask.sub": "Claude answers from this guide’s sourced content first, and says when it’s going beyond it.",
    "ask.placeholder": "Ask anything about {major}…",
    "ask.question": "Your question",
    "ask.send": "Ask",
    "sources.title": "Sources",
    "code.title": "Your interest code",
    "code.what": "What is an interest code?",
    "code.tossUp": "(toss-up)",
    "code.stable": "Stable",
    "focus.level1": "1 test",
    "focus.level2": "2–3 tests",
    "focus.level3": "4+ tests",
    "lean.more": "{type}: {value}%, more than neutral",
    "lean.less": "{type}: {value}%, less than neutral",
    "lean.about": "{type}: {value}%, about neutral",
    "lean.top": "{reading}, one of your top types",
    "lean.axisLess": "Less",
    "lean.axisMore": "More",
    "codeStrip.earlier": "+{number} earlier",
    "fields.count": "{picked} of {shown}",
    "fields.unpicked": "Seen but not picked: {fields}",
    "testCard.number": "Test {number}",
    "testCard.label": "Test {number}, {date}",
    "testCard.latest": "Latest",
    "testCard.pickedMost": "Picked most:",
    "testCard.code": "Interest code",
    "testCard.tossUp": "({letter} is a toss-up)",
    "guideCard.label": "Read the {major} guide",
    "common.takeAnother": "Take another test",
    "history.newer": "Newer tests",
    "history.older": "Older tests",
    "explored.seen": "{seen} of {total} majors seen ({percent}%)",
    "explored.label": "{percent}% of majors seen",
    "heat.less": "Picked less",
    "heat.more": "Picked more",
    "heat.empty": "Didn’t come up",
    "heat.emptyLong": "Didn’t come up in this test",
    "heat.test": "Test",
    "heat.all": "All",
    "heat.cell": "Test {test}: picked {picked} of {shown}",
    "heat.picked": "Picked {picked} of {shown}",
    "heat.showAll": "Show all fields",
    "handout.reviewedWith": "Reviewed with",
    "handout.date": "Date",
    "unlock.label": "Combined results",
    "unlock.one": "Take one more test to unlock your combined results.",
    "unlock.many": "Take {number} more tests to unlock your combined results.",
    "unlock.number0": "zero",
    "unlock.number2": "two",
    "unlock.number3": "three",
    "unlock.number4": "four",
    "unlock.text": "With three or more tests, you’ll see which interests hold steady and which majors you keep picking.",
    "header.menu": "Menu",
    "header.close": "Close",
    "header.closeMenu": "Close menu",
    "header.label": "Main",
    "breadcrumb.label": "Breadcrumb",
    "sections.label": "Sections",
    "feedbackBar.label": "Feedback",
    "feedbackBar.short": "Help us improve.",
    "feedbackBar.title": "Help improve Major Eye Test.",
    "feedbackBar.text": "What’s working, and what’s confusing?",
    "feedbackBar.give": "Give feedback",
    "feedback.close": "Close feedback",
    "feedback.questions": "Feedback questions",
    "feedback.cancel": "Cancel",
    "feedback.sending": "Sending…",
    "feedback.send": "Send feedback",
    "test.roundOf": "Round {round} of {total}",
    "test.round": "Round {round}",
    "test.ofNoEnd": "of ∞",
    "test.untilDone": "of until you’re done",
    "test.rounds": "Rounds",
    "lens.beatOne": "Beat 1 major",
    "lens.beatMany": "Beat {number} majors in a row",
    "lens.inARow": "{number} in a row",
    "lens.newMajor": "Time for a new major",
    "lens.retired": "{major} beat {number} in a row. Time for a new major.",
    "start.adjust": "Adjust",
    "start.done": "Done",
    "options.rounds": "How many rounds",
    "options.fields": "Fields to include",
    "options.all": "All",
    "options.stem": "STEM",
    "options.notStem": "Non-STEM",
    "options.descriptions": "Show a short description under each major",
    // Shared by more than one page (Dec 24)
    "common.takeTest": "Take the test",
    "common.myResults": "My results",
    "common.browseMajors": "Browse majors",
    "common.howItWorks": "How it works",
    "header.resultsCount": "My results ({number})",
    "sections.whoItFits": "Who it fits",
    "sections.careers": "Careers",
    "feedback.title": "Help improve Major Eye Test",
    "feedback.intro": "Seven quick questions, about a minute. Every question is optional.",
    "feedback.sentTitle": "Thanks for the feedback!",
    "feedback.sentText": "It helps make Major Eye Test better for the next student.",
    "feedback.backToPage": "Back to the page",
    "results.leanTitle": "How your picks lean",
    "results.neutral": "The middle line is neutral: picked about as often as not.",
    "results.handout": "Bring this to a counselor, teacher or family member",
    "header.home": "Major Eye Test, home",
    "feedback.waitingTitle": "We couldn’t send your answers right now.",
    "feedback.waitingText": "They’re saved in this browser and will send the next time you open Major Eye Test.",
    "feedback.privacy": "We don’t collect your name or email. Please don’t add anything personal.",
    "feedback.alsoSent": "With your answers, we send the page you’re on, your device type, how many tests you’ve taken, your interest code and a random ID.",
    "feedback.use": "We use your answers only to make Major Eye Test better, and we delete them within 3 months.",
    "feedback.dataLink": "Your data",
    "recent.times": "{number}×",
    "picks.times": { text: "Picked {number} times", one: "Picked 1 time" },
    "results.printFoot": "From Major Eye Test: {address}",
    "salary.medianHourly": "typical hourly pay",
    "common.clearFilters": "Clear filters"
  };
  var own = {};
  function setText(words) {
    const list = Array.isArray(words);
    const pairs = list ? words.map((w) => [w.id, w]) : Object.entries(words || {});
    const unknown = [];
    pairs.forEach(([name, w]) => {
      if (name in TEXT) own[name] = w;
      else unknown.push(name);
    });
    if (typeof console === "undefined") return;
    if (!list) unknown.forEach((name) => console.warn(`Carotte.setText: there is no text named “${name}”.`));
    const missing = list ? Object.keys(TEXT).filter((name) => own[name] == null) : [];
    if (missing.length) console.warn(`Carotte.setText: the list has no words for ${missing.join(", ")}. Carotte shows its own.`);
  }
  var fill = (words, vars) => words.replace(/\{(\w+)\}/g, (all, v) => vars[v] != null ? String(vars[v]) : all);
  function say(name, vars) {
    const set = own[name] != null ? own[name] : TEXT[name];
    const words = typeof set === "string" ? set : vars && Number(vars.number) === 1 && set.one || set.text;
    return vars ? fill(words, vars) : words;
  }

  // src/actions.jsx
  var BTN_SPARKS = [[-5, -12, 0], [101, -14, 90], [20, 42, 180], [84, 44, 260], [48, -18, 340], [-3, 30, 420]];
  function Button({ variant = "primary", size = "md", block = false, href, disabled = false, sparkle = false, className, children, ...rest }) {
    const cls = cx("ct-btn", `ct-btn--${variant}`, size !== "md" && `ct-btn--${size}`, block && "ct-btn--block", sparkle && "is-sparkle", className);
    const motion = useMotion();
    const glints = sparkle && motion ? /* @__PURE__ */ import_react.default.createElement(Sparkle, { points: BTN_SPARKS, className: "ct-btn__spark" }) : null;
    if (href && !disabled) return /* @__PURE__ */ import_react.default.createElement("a", { className: cls, href, ...rest }, children, glints);
    return /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: cls, disabled, "aria-disabled": disabled || void 0, ...rest }, children, glints);
  }
  function Link({ href = "#", className, children, ...rest }) {
    return /* @__PURE__ */ import_react.default.createElement("a", { className: cx("ct-link", className), href, ...rest }, children);
  }
  function IconButton({ icon, label, variant = "plain", className, ...rest }) {
    return /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: cx("ct-iconbtn", `ct-iconbtn--${variant}`, className), "aria-label": label, ...rest }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: icon, size: variant === "round" ? 22 : 24 }));
  }
  function Chip({ selected = false, count, mode = "toggle", className, children, ...rest }) {
    const state = mode === "radio" ? { role: "radio", "aria-checked": selected } : { "aria-pressed": selected };
    return /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: cx("ct-chip", className), ...state, ...rest }, children, count != null ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-chip__count" }, count) : null);
  }
  function radioKeys(e) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step && e.key !== "Home" && e.key !== "End") return;
    const all = [...e.currentTarget.querySelectorAll('[role="radio"]:not(:disabled)')], at = all.indexOf(document.activeElement);
    if (at < 0) return;
    e.preventDefault();
    const to = all[step ? (at + step + all.length) % all.length : e.key === "Home" ? 0 : all.length - 1];
    to.focus();
    if (to.getAttribute("aria-checked") !== "true") to.click();
  }
  function ChipGroup({ label, mode = "toggle", children, className }) {
    const id = useId();
    const radio = mode === "radio", list = import_react.default.Children.toArray(children);
    const stop = Math.max(0, list.findIndex((c) => c.props && c.props.selected));
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-chipgroup", className) }, label ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-label", id }, label) : null, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-chips", role: radio ? "radiogroup" : "group", "aria-labelledby": label ? id : void 0, onKeyDown: radio ? radioKeys : void 0 }, radio ? list.map((c, i) => c.props ? import_react.default.cloneElement(c, { tabIndex: i === stop ? 0 : -1 }) : c) : children));
  }
  function SegmentedControl({ label, labelHidden = false, options, value, onChange, variant = "outline", className }) {
    const id = useId();
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-segfield", className) }, label ? /* @__PURE__ */ import_react.default.createElement("div", { className: labelHidden ? "ct-sr" : "ct-label", id }, label) : null, /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-seg", variant === "quiet" ? "ct-seg--quiet" : options.length > 4 && "ct-seg--many"), role: "group", "aria-labelledby": label ? id : void 0 }, options.map((o) => {
      const opt = typeof o === "object" ? o : { value: o, label: String(o) };
      return /* @__PURE__ */ import_react.default.createElement("button", { key: opt.value, type: "button", "aria-pressed": opt.value === value, onClick: () => onChange && onChange(opt.value) }, opt.label);
    })));
  }
  function TextField({ label, hint, error, multiline = false, strong = false, width, status, id, className, ...rest }) {
    const auto = useId();
    const fid = id || auto;
    const describedBy = [hint && `${fid}-hint`, error && `${fid}-err`].filter(Boolean).join(" ") || void 0;
    const props = { id: fid, className: cx("ct-input", strong && "ct-input--strong"), "aria-invalid": error ? true : void 0, "aria-describedby": describedBy, style: width ? { maxWidth: width } : void 0, ...rest };
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-field", error && "ct-field--error", className) }, label ? /* @__PURE__ */ import_react.default.createElement("label", { className: "ct-label", htmlFor: fid }, label) : null, multiline ? /* @__PURE__ */ import_react.default.createElement("textarea", { rows: 4, ...props }) : /* @__PURE__ */ import_react.default.createElement("input", { type: "text", ...props }), hint && !error ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-hint", id: `${fid}-hint` }, hint) : null, error ? /* @__PURE__ */ import_react.default.createElement(FieldErrorText, { id: `${fid}-err` }, error) : null, status != null ? /* @__PURE__ */ import_react.default.createElement("p", { className: status ? "ct-hint" : "ct-sr", role: "status" }, status) : null);
  }
  var ErrorMark = () => /* @__PURE__ */ import_react.default.createElement("svg", { className: "ct-state-icon", width: "18", height: "18", viewBox: "0 0 20 20", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("circle", { cx: "10", cy: "10", r: "9", fill: "currentColor" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M6.6 6.6l6.8 6.8M13.4 6.6l-6.8 6.8", stroke: "var(--surface-card)", strokeWidth: "2", strokeLinecap: "round" }));
  function FieldErrorText({ id, children }) {
    return /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-fielderror", id }, /* @__PURE__ */ import_react.default.createElement(ErrorMark, null), /* @__PURE__ */ import_react.default.createElement("span", null, children));
  }
  function Select({ label, options, value, placeholder, onChange, id, className, ...rest }) {
    const auto = useId();
    const sid = id || auto;
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-field", className) }, label ? /* @__PURE__ */ import_react.default.createElement("label", { className: "ct-label", htmlFor: sid }, label) : null, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-select" }, /* @__PURE__ */ import_react.default.createElement("select", { id: sid, className: "ct-input ct-input--strong", value, onChange: (e) => onChange && onChange(e.target.value), ...rest }, placeholder ? /* @__PURE__ */ import_react.default.createElement("option", { value: "" }, placeholder) : null, options.map((o) => {
      const opt = typeof o === "object" ? o : { value: o, label: String(o) };
      return /* @__PURE__ */ import_react.default.createElement("option", { key: opt.value, value: opt.value }, opt.label);
    })), /* @__PURE__ */ import_react.default.createElement(Icon, { name: "chevron-down", size: 18 })));
  }
  function Checkbox({ label, checked, onChange, className, ...rest }) {
    return /* @__PURE__ */ import_react.default.createElement("label", { className: cx("ct-check", className) }, /* @__PURE__ */ import_react.default.createElement("input", { type: "checkbox", checked, onChange: (e) => onChange && onChange(e.target.checked), ...rest }), /* @__PURE__ */ import_react.default.createElement("span", null, label));
  }
  function RatingScale({ legend, min = 1, max = 5, value, onChange, lowLabel, highLabel, className }) {
    const steps = [];
    for (let n = min; n <= max; n++) steps.push(n);
    const wide = steps.length > 7, id = useId();
    const stop = steps.includes(value) ? value : min;
    return /* @__PURE__ */ import_react.default.createElement("fieldset", { className: cx("ct-rating", wide && "ct-rating--wide", className), role: "radiogroup", "aria-labelledby": legend ? id : void 0, onKeyDown: radioKeys }, legend ? /* @__PURE__ */ import_react.default.createElement("legend", { className: "ct-label", id }, legend) : null, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-rating__steps", style: { gridTemplateColumns: `repeat(${steps.length}, minmax(${wide ? 30 : 44}px, 1fr))` } }, steps.map((n) => /* @__PURE__ */ import_react.default.createElement(
      "button",
      {
        key: n,
        type: "button",
        role: "radio",
        "aria-checked": value === n,
        tabIndex: n === stop ? 0 : -1,
        "aria-label": n === min && lowLabel ? `${n}, ${lowLabel}` : n === max && highLabel ? `${n}, ${highLabel}` : String(n),
        onClick: () => onChange && onChange(n === value ? null : n)
      },
      n
    ))), lowLabel || highLabel ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-rating__ends", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("span", null, lowLabel), /* @__PURE__ */ import_react.default.createElement("span", null, highLabel)) : null);
  }

  // src/navigation.jsx
  function Wordmark({ size = "header", href, className }) {
    const inner = /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, "MAJOR ", /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-wordmark__small" }, "EYE TEST"));
    const cls = cx("ct-wordmark", `ct-wordmark--${size}`, className);
    return href ? /* @__PURE__ */ import_react.default.createElement("a", { className: cls, href, "aria-label": say("header.home") }, inner) : /* @__PURE__ */ import_react.default.createElement("span", { className: cls }, inner);
  }
  var NAV = [
    { id: "test", href: "#" },
    { id: "results", href: "#" },
    { id: "browse", href: "#" },
    { id: "help", href: "#" }
  ];
  var NAV_TEXT = { test: "common.takeTest", results: "common.myResults", browse: "common.browseMajors", help: "common.howItWorks" };
  function GlobalHeader({ layout, current, testsCount = 0, menuOpen, onMenuToggle, homeHref = "#", links = NAV, className }) {
    const [openState, setOpen] = useState(false);
    const open = menuOpen != null ? menuOpen : openState;
    const toggle = () => onMenuToggle ? onMenuToggle(!open) : setOpen(!open);
    const wrap = useRef(null), btn = useRef(null);
    useEffect(() => {
      if (!open || layout === "desktop") return void 0;
      const onKey = (e) => {
        if (e.key === "Escape") {
          toggle();
          if (btn.current) btn.current.focus({ preventScroll: true });
        }
      };
      const onPress = (e) => {
        if (wrap.current && !wrap.current.contains(e.target)) toggle();
      };
      document.addEventListener("keydown", onKey);
      document.addEventListener("pointerdown", onPress);
      return () => {
        document.removeEventListener("keydown", onKey);
        document.removeEventListener("pointerdown", onPress);
      };
    });
    const items = links.filter((l) => l.id !== "results" || testsCount > 0).map((l) => ({ ...l, label: l.id === "results" ? l.label ? `${l.label} (${testsCount})` : say("header.resultsCount", { number: testsCount }) : l.label || NAV_TEXT[l.id] && say(NAV_TEXT[l.id]) }));
    const link = (l, row) => /* @__PURE__ */ import_react.default.createElement("a", { key: l.id, href: l.href, onClick: row ? toggle : void 0, className: cx(row ? "ct-header__row" : "ct-header__link"), "aria-current": l.id === current ? "page" : void 0 }, l.label);
    const auto = isAuto(layout);
    if (auto || layout === "phone") {
      return /* @__PURE__ */ import_react.default.createElement("div", { ref: wrap, className: cx("ct-header-wrap", auto && "ct-header-wrap--auto", className) }, /* @__PURE__ */ import_react.default.createElement("header", { className: cx("ct-header", auto ? "ct-header--auto" : "ct-header--phone") }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-header__in ct-page" }, /* @__PURE__ */ import_react.default.createElement(Wordmark, { size: auto ? "header" : "phone", href: homeHref }), auto ? /* @__PURE__ */ import_react.default.createElement("nav", { className: "ct-header__nav", "aria-label": say("header.label") }, items.map((l) => link(l, false))) : null, /* @__PURE__ */ import_react.default.createElement("button", { ref: btn, type: "button", className: "ct-header__menu", "aria-expanded": open, "aria-controls": "ct-site-menu", "aria-label": open ? say("header.closeMenu") : say("header.menu"), onClick: toggle }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: open ? "close" : "menu", size: 22, strokeWidth: 2.25 }), open ? say("header.close") : say("header.menu")))), open ? /* @__PURE__ */ import_react.default.createElement("nav", { id: "ct-site-menu", className: "ct-header__panel", "aria-label": say("header.label") }, items.map((l) => link(l, true))) : null);
    }
    return /* @__PURE__ */ import_react.default.createElement("header", { className: cx("ct-header", className) }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-header__in ct-page" }, /* @__PURE__ */ import_react.default.createElement(Wordmark, { href: homeHref }), /* @__PURE__ */ import_react.default.createElement("nav", { className: "ct-header__nav", "aria-label": say("header.label") }, items.map((l) => link(l, false)))));
  }
  function Breadcrumb({ items, layout, pinned = false, className }) {
    const shown = layout === "phone" && items.length > 2 ? [items[0], items[items.length - 1]] : items;
    const auto = isAuto(layout);
    return /* @__PURE__ */ import_react.default.createElement("nav", { "aria-label": say("breadcrumb.label"), className: cx("ct-crumb", auto && "ct-crumb--auto", layout === "phone" && "ct-crumb--phone", pinned && "ct-crumb--pinned", className) }, /* @__PURE__ */ import_react.default.createElement("ol", null, shown.map((it, i) => {
      const last = i === shown.length - 1;
      const mid = auto && i > 0 && !last ? "ct-only-wide" : void 0;
      return /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, { key: it.label }, i > 0 ? /* @__PURE__ */ import_react.default.createElement("li", { className: cx("ct-crumb__sep", mid), "aria-hidden": "true" }, "/") : null, /* @__PURE__ */ import_react.default.createElement("li", { className: last ? "ct-crumb__current" : mid, "aria-current": last ? "page" : void 0 }, last ? it.label : /* @__PURE__ */ import_react.default.createElement("a", { href: it.href || "#" }, it.label)));
    })));
  }
  var GUIDE_SECTIONS = [
    { id: "like", label: "What it’s like" },
    { id: "fits", get label() {
      return say("sections.whoItFits");
    } },
    { id: "careers", get label() {
      return say("sections.careers");
    } },
    { id: "ready", label: "Get ready" }
  ];
  function SectionNav({ sections = GUIDE_SECTIONS, current, layout, onSelect, className }) {
    const auto = isAuto(layout), phone = layout !== "desktop";
    const strip = useRef(null);
    const [more, setMore] = useState({ left: false, right: false });
    const measure = () => {
      const el = strip.current;
      if (!el || !phone) return;
      const left = el.scrollLeft > 1, right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setMore((m) => m.left === left && m.right === right ? m : { left, right });
    };
    useEffect(() => {
      const el = strip.current;
      if (!el || !phone) return void 0;
      measure();
      const ro = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
      if (ro) ro.observe(el);
      return () => {
        if (ro) ro.disconnect();
      };
    }, [phone, sections.length]);
    useEffect(() => {
      const el = strip.current;
      if (!el || !phone || el.scrollWidth <= el.clientWidth) return;
      const i = sections.findIndex((s) => s.id === current), a = el.children[i];
      if (!a) return;
      const fade = 32, start = a.offsetLeft - el.offsetLeft, end = start + a.offsetWidth;
      let to = null;
      if (start < el.scrollLeft + (el.scrollLeft > 0 ? fade : 0)) to = Math.max(0, start - fade);
      else if (end > el.scrollLeft + el.clientWidth - fade) to = Math.min(end + fade - el.clientWidth, el.scrollWidth - el.clientWidth);
      if (to !== null && Math.abs(to - el.scrollLeft) > 1) {
        const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollTo({ left: to, behavior: still ? "auto" : "smooth" });
      }
    }, [current, phone]);
    return /* @__PURE__ */ import_react.default.createElement("nav", { "aria-label": say("sections.label"), className: cx("ct-sectionnav", auto ? "ct-sectionnav--auto" : phone && "ct-sectionnav--phone", more.left && "has-more-left", more.right && "has-more-right", className) }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-sectionnav__in", ref: strip, onScroll: phone ? measure : void 0 }, sections.map((s) => /* @__PURE__ */ import_react.default.createElement(
      "a",
      {
        key: s.id,
        href: `#${s.id}`,
        "aria-current": s.id === current ? "true" : void 0,
        onClick: onSelect ? (e) => {
          e.preventDefault();
          onSelect(s.id);
        } : void 0
      },
      s.label
    ))));
  }
  function FeedbackBar({ layout, onGiveFeedback, expanded = false, className }) {
    const auto = isAuto(layout);
    const long = /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("b", null, say("feedbackBar.title")), " ", /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-fbbar__soft" }, say("feedbackBar.text")));
    return /* @__PURE__ */ import_react.default.createElement("footer", { className: cx("ct-fbbar", className), "aria-label": say("feedbackBar.label") }, /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-fbbar__in", auto && "ct-fbbar__in--auto", layout === "phone" && "ct-fbbar__in--phone") }, /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-fbbar__msg" }, auto ? /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-only-wide" }, long), /* @__PURE__ */ import_react.default.createElement("b", { className: "ct-only-phone" }, say("feedbackBar.short"))) : layout === "phone" ? /* @__PURE__ */ import_react.default.createElement("b", null, say("feedbackBar.short")) : long), /* @__PURE__ */ import_react.default.createElement(Button, { variant: "secondary", size: "sm", "aria-expanded": expanded, onClick: onGiveFeedback }, say("feedbackBar.give"))));
  }

  // src/feedback.jsx
  function Toast({ children, visible = true, inline = false, className }) {
    const [leaving, setLeaving] = useState(false);
    const was = useRef(visible);
    useEffect(() => {
      if (was.current && !visible) {
        const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!still) {
          setLeaving(true);
          const t = setTimeout(() => setLeaving(false), 250);
          was.current = visible;
          return () => clearTimeout(t);
        }
      }
      if (visible) setLeaving(false);
      was.current = visible;
    }, [visible]);
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-toast", visible && "ct-toast--visible", inline && "ct-toast--inline", className), role: "status", "aria-live": "polite" }, visible || leaving ? /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement(StateIcon, { kind: "success", size: 20 }), /* @__PURE__ */ import_react.default.createElement("span", { "aria-hidden": visible ? void 0 : "true" }, children)) : null);
  }
  function InlineMessage({ kind = "info", title, children, action, className }) {
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-msg", `ct-msg--${kind}`, className), role: kind === "error" ? "alert" : "status" }, /* @__PURE__ */ import_react.default.createElement(StateIcon, { kind, size: 20 }), /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-msg__text" }, title ? /* @__PURE__ */ import_react.default.createElement("b", null, title) : null, title && children ? " " : null, children), action ? /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-msg__action", onClick: action.onClick }, action.label) : null);
  }
  function FieldError({ id, children }) {
    return /* @__PURE__ */ import_react.default.createElement(FieldErrorText, { id }, children);
  }
  function ConfirmButton({ label, armedLabel, onConfirm, armed: armedProp, onArmedChange, timeout = 4e3, className }) {
    const [armedState, setArmed] = useState(false);
    const armed = armedProp != null ? armedProp : armedState;
    const timer = useRef(null);
    const set = (v) => {
      onArmedChange ? onArmedChange(v) : setArmed(v);
    };
    useEffect(() => () => clearTimeout(timer.current), []);
    const press = () => {
      if (!armed) {
        set(true);
        clearTimeout(timer.current);
        if (timeout) timer.current = setTimeout(() => set(false), timeout);
      } else {
        clearTimeout(timer.current);
        set(false);
        onConfirm && onConfirm();
      }
    };
    return /* @__PURE__ */ import_react.default.createElement(
      "button",
      {
        type: "button",
        className: cx("ct-confirm", armed && "ct-confirm--armed", className),
        "data-armed": armed ? "1" : void 0,
        onClick: press,
        onBlur: () => armed && armedProp == null && set(false)
      },
      armed ? /* @__PURE__ */ import_react.default.createElement(StateIcon, { kind: "error", size: 18 }) : null,
      /* @__PURE__ */ import_react.default.createElement("span", { "aria-live": "polite" }, armed ? armedLabel : label)
    );
  }
  var SHEET_FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  function FeedbackSheet({
    open = true,
    title = say("feedback.title"),
    intro = say("feedback.intro"),
    children,
    status,
    statusKind,
    canSend = false,
    sending = false,
    sent = false,
    waiting = false,
    dataHref,
    onClose,
    onCancel,
    onSend,
    doneTitle = say(waiting ? "feedback.waitingTitle" : "feedback.sentTitle"),
    doneText = say(waiting ? "feedback.waitingText" : "feedback.sentText"),
    doneAction = say("feedback.backToPage"),
    contained = false,
    height,
    className
  }) {
    const [leaving, setLeaving] = useState(false);
    const was = useRef(open);
    useEffect(() => {
      if (was.current && !open) {
        was.current = open;
        const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!still) {
          setLeaving(true);
          const t = setTimeout(() => setLeaving(false), 250);
          return () => clearTimeout(t);
        }
      }
      if (open) setLeaving(false);
      was.current = open;
    }, [open]);
    const sheet = useRef(null), opener = useRef(null), mounted = useRef(false), close = useRef(onClose);
    close.current = onClose;
    useEffect(() => {
      if (!mounted.current) {
        mounted.current = true;
        return;
      }
      if (open) {
        opener.current = document.activeElement;
        if (sheet.current) sheet.current.focus({ preventScroll: true });
      } else if (opener.current) {
        const el = opener.current;
        opener.current = null;
        if (el.focus && document.contains(el)) el.focus({ preventScroll: true });
      }
    }, [open]);
    const done = sent || waiting, doneHead = useRef(null), wasDone = useRef(done);
    useEffect(() => {
      if (done && !wasDone.current && open && doneHead.current) doneHead.current.focus({ preventScroll: true });
      wasDone.current = done;
    }, [done]);
    useEffect(() => {
      if (!open || contained) return void 0;
      const onKey = (e) => {
        if (e.key === "Escape" && close.current) close.current();
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }, [open, contained]);
    const trap = (e) => {
      if (e.key !== "Tab" || e.ctrlKey || e.metaKey || !sheet.current) return;
      e.preventDefault();
      const here = document.activeElement;
      const els = [...sheet.current.querySelectorAll(SHEET_FOCUSABLE)].filter((el) => (el.tabIndex >= 0 || el === here) && !el.matches(":disabled") && el.getClientRects().length);
      if (!els.length) return;
      const at = els.indexOf(here), z = els.length - 1;
      const next = els[e.shiftKey ? at <= 0 ? z : at - 1 : at === z ? 0 : at + 1];
      next.focus({ focusVisible: true });
      if (next.matches("input")) next.select();
    };
    if (!open && !leaving) return null;
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-sheetwrap", contained && "ct-sheetwrap--contained", !open && "is-leaving", className), "aria-hidden": open ? void 0 : "true", onKeyDown: trap }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-sheet__scrim", "aria-hidden": "true", onClick: onClose }), /* @__PURE__ */ import_react.default.createElement("section", { ref: sheet, tabIndex: -1, className: cx("ct-sheet", done && "is-sent"), role: "dialog", "aria-modal": "true", "aria-labelledby": "ct-sheet-title", style: height ? { height } : void 0 }, done ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-sheet__done" }, /* @__PURE__ */ import_react.default.createElement("h2", { id: "ct-sheet-title", ref: doneHead, tabIndex: -1, "aria-describedby": "ct-sheet-done" }, doneTitle), /* @__PURE__ */ import_react.default.createElement("p", { id: "ct-sheet-done" }, doneText), /* @__PURE__ */ import_react.default.createElement("p", null, /* @__PURE__ */ import_react.default.createElement(Button, { onClick: onClose }, doneAction))) : /* @__PURE__ */ import_react.default.createElement("form", { className: "ct-sheet__form", onSubmit: (e) => {
      e.preventDefault();
      if (canSend && !sending && onSend) onSend();
    } }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-sheet__head" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-sheet__in ct-sheet__headin" }, /* @__PURE__ */ import_react.default.createElement("div", null, /* @__PURE__ */ import_react.default.createElement("h2", { id: "ct-sheet-title" }, title), intro ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-sheet__intro" }, intro) : null), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-iconbtn ct-iconbtn--plain ct-sheet__close", "aria-label": say("feedback.close"), onClick: onClose }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: "close", size: 24 })))), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-sheet__body", tabIndex: 0, "aria-label": say("feedback.questions") }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-sheet__in ct-sheet__bodyin" }, children, dataHref ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-sheet__privacy" }, /* @__PURE__ */ import_react.default.createElement("p", null, say("feedback.privacy")), /* @__PURE__ */ import_react.default.createElement("p", null, say("feedback.alsoSent")), /* @__PURE__ */ import_react.default.createElement("p", null, say("feedback.use"), " ", /* @__PURE__ */ import_react.default.createElement("a", { className: "ct-link", href: dataHref }, say("feedback.dataLink")))) : null)), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-sheet__foot" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-sheet__in ct-sheet__footin" }, /* @__PURE__ */ import_react.default.createElement("p", { className: cx("ct-sheet__status", statusKind && `ct-sheet__status--${statusKind}`), role: "status" }, status && statusKind === "error" ? /* @__PURE__ */ import_react.default.createElement(ErrorMark, null) : null, status), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-sheet__actions" }, /* @__PURE__ */ import_react.default.createElement(Button, { variant: "text", onClick: onCancel || onClose }, say("feedback.cancel")), /* @__PURE__ */ import_react.default.createElement("button", { type: "submit", className: "ct-btn ct-btn--primary ct-btn--sheet", disabled: !canSend, "aria-disabled": !canSend || sending || void 0 }, sending ? say("feedback.sending") : say("feedback.send"))))))));
  }
  var PH_W = ["100%", "94%", "72%", "86%", "60%"];
  function Placeholder({ lines = 3, height, label = "Loading", className }) {
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-ph", className), role: "status", "aria-label": label }, height ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-ph__b", style: { height } }) : Array.from({ length: lines }, (_, i) => /* @__PURE__ */ import_react.default.createElement("span", { key: i, className: "ct-ph__l", style: { width: i === lines - 1 && lines > 1 ? "58%" : PH_W[i % PH_W.length] } })));
  }

  // src/test.jsx
  function GameHead({ round, total = 25, hint, layout, className }) {
    const auto = isAuto(layout), phone = layout === "phone";
    const pct = total ? Math.min(100, Math.round(Math.max(0, round - 1) / total * 100)) : null;
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-gamehead", auto && "ct-gamehead--auto", phone && "ct-gamehead--phone", className) }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-gamehead__row" }, phone ? null : /* @__PURE__ */ import_react.default.createElement(Wordmark, { size: "test", className: auto ? "ct-only-wide" : void 0 }), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-gamehead__countwrap" }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-gamehead__count" }, total ? say("test.roundOf", { round, total }) : /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, say("test.round", { round }), phone || auto ? /* @__PURE__ */ import_react.default.createElement("span", { className: auto ? "ct-only-phone" : void 0, "aria-label": ` ${say("test.untilDone")}` }, " ", say("test.ofNoEnd")) : null)), hint ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-gamehead__hint" }, hint) : null)), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-progress", role: "progressbar", "aria-label": say("test.rounds"), "aria-valuemin": 0, "aria-valuemax": total || void 0, "aria-valuenow": round }, pct != null ? /* @__PURE__ */ import_react.default.createElement("i", { style: { width: `${pct}%` } }) : /* @__PURE__ */ import_react.default.createElement("i", { className: "ct-progress__open" })));
  }
  function GameNote({ children, className }) {
    return /* @__PURE__ */ import_react.default.createElement("p", { className: cx("ct-gamenote", className) }, children);
  }
  var SPARKS = [[-14, -10, 0], [104, -14, 70], [-8, 22, 140], [110, 18, 210]];
  var POP_SPARKS = [[-12, -14, 220], [104, -18, 280], [-16, 34, 340], [108, 30, 400], [46, -30, 460], [30, 62, 520], [72, 60, 580]];
  var Sparkle2 = ({ className }) => /* @__PURE__ */ import_react.default.createElement(Sparkle, { points: SPARKS, className: cx("ct-lens__spark", className) });
  var keptWords = (kept, short) => typeof kept === "number" && kept > 1 ? say(short ? "lens.inARow" : "lens.beatMany", { number: kept }) : say("lens.beatOne");
  function LensFace({ side, name, field, description, kept, showDescription, layout }) {
    const desc = showDescription && description;
    return /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-lens__tag" }, side), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-lens__name" }, name), field && !desc ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-lens__field" }, field) : null, desc ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-lens__desc" }, description) : null, kept ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-lens__kept" }, layout === "phone" ? keptWords(kept, true) : /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-lens__long" }, keptWords(kept, false)), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-lens__short" }, keptWords(kept, true)))) : null);
  }
  function Lens({ side = "A", name, field, description, kept = false, showDescription = true, layout, retiring = false, retiredPop, onPick, className }) {
    const label = `${side}: ${name}.${showDescription && description ? ` ${String(description).replace(/[.!?]$/, "")}.` : field ? ` ${field}.` : ""}${kept ? ` ${keptWords(kept, false)}.` : ""}`;
    const n = typeof kept === "number" ? kept : kept ? 1 : 0;
    const long = typeof name === "string" && name.length > 28;
    const last = useRef(null), mode = useRef({ m: "turn", spark: false }), seq = useRef(0);
    const prev = last.current;
    let { m, spark } = mode.current;
    if (!prev || prev.name !== name) {
      m = "turn";
      spark = false;
    } else if (n !== prev.n) {
      m = "snap";
      spark = n > prev.n && n >= 3;
    }
    const changed = !prev || prev.name !== name || n !== prev.n;
    const key = changed && prev ? seq.current + 1 : seq.current;
    const [ghost, setGhost] = useState(null);
    const timer = useRef(0);
    useLayoutEffect(() => {
      const p = last.current;
      mode.current = { m, spark };
      seq.current = key;
      last.current = { name, field, description, kept, n, showDescription };
      if (p && p.name !== name && !stillMotion()) {
        clearTimeout(timer.current);
        setGhost({ ...p, id: key, retired: retiring });
        timer.current = setTimeout(() => setGhost(null), retiring ? 1300 : 400);
      }
    }, [name, n]);
    useLayoutEffect(() => () => clearTimeout(timer.current), []);
    const sparkle = spark && !stillMotion();
    return /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: cx("ct-lens", `ct-lens--${side.toLowerCase()}`, isAuto(layout) ? "ct-lens--auto" : layout === "phone" && "ct-lens--phone", long && "is-long", className), "data-side": side, "aria-label": label, onClick: () => onPick && onPick(side) }, ghost ? /* @__PURE__ */ import_react.default.createElement("span", { key: `g${ghost.id}`, className: cx("ct-lens__ghost", ghost.retired && "is-retired"), "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-lens__content" }, /* @__PURE__ */ import_react.default.createElement(LensFace, { side, ...ghost, kept: ghost.retired ? 0 : ghost.kept, layout })), ghost.retired ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-lens__pop" }, /* @__PURE__ */ import_react.default.createElement("b", null, say("lens.inARow", { number: ghost.n + 1 })), /* @__PURE__ */ import_react.default.createElement("span", null, say("lens.newMajor")), /* @__PURE__ */ import_react.default.createElement(Sparkle, { points: POP_SPARKS, className: "ct-lens__popspark" })) : null) : null, retiredPop ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-lens__pop is-still", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("b", null, say("lens.inARow", { number: retiredPop })), /* @__PURE__ */ import_react.default.createElement("span", null, say("lens.newMajor"))) : null, /* @__PURE__ */ import_react.default.createElement("span", { key, className: cx("ct-lens__content", `is-${m}`, retiredPop && "is-behind") }, /* @__PURE__ */ import_react.default.createElement(LensFace, { side, name, field, description, kept, showDescription, layout }), sparkle ? /* @__PURE__ */ import_react.default.createElement(Sparkle2, null) : null));
  }
  var NOTE_ROOM = { 1: "15px", 2: "27px" };
  function Phoropter({ a, b, showDescriptions = true, layout, retired, retireAt = 5, round, newMajorText, noteLines = 0, onPick, className }) {
    const prev = useRef(null);
    const p = prev.current;
    const cur = { A: a || {}, B: b || {} };
    const retiring = (S) => !!retired && !!p && p[S] === retired && cur.A.name !== retired && cur.B.name !== retired;
    const rA = retiring("A"), rB = retiring("B");
    const [msg, setMsg] = useState("");
    useLayoutEffect(() => {
      const was = prev.current;
      if (was) {
        const out = [rA || rB ? say("lens.retired", { major: retired, number: retireAt }) : null];
        if (newMajorText) ["A", "B"].forEach((S) => {
          if (was[S] !== cur[S].name) out.push(fill(newMajorText, { number: round, side: S, major: cur[S].name }));
        });
        const words = out.filter(Boolean).join(" ");
        if (words) setMsg(words);
      }
      prev.current = { A: cur.A.name, B: cur.B.name };
    }, [cur.A.name, cur.B.name]);
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-phoropter", isAuto(layout) ? "ct-phoropter--auto" : layout === "phone" && "ct-phoropter--phone", className), style: NOTE_ROOM[noteLines] ? { "--lens-note": NOTE_ROOM[noteLines] } : void 0 }, /* @__PURE__ */ import_react.default.createElement(Lens, { side: "A", ...a, showDescription: showDescriptions, layout, retiring: rA, onPick }), /* @__PURE__ */ import_react.default.createElement(Lens, { side: "B", ...b, showDescription: showDescriptions, layout, retiring: rB, onPick }), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-sr", role: "status" }, msg));
  }

  // src/results.jsx
  var Level = import_react.default.createContext({ section: 2, part: 3 });
  var Subhead = ({ children }) => {
    const Tag = `h${Math.min(6, import_react.default.useContext(Level).part)}`;
    return /* @__PURE__ */ import_react.default.createElement(Tag, { className: "ct-subhead" }, children);
  };
  function Badge({ variant = "solid", className, children }) {
    return /* @__PURE__ */ import_react.default.createElement("span", { className: cx("ct-badge", `ct-badge--${variant}`, className) }, children);
  }
  function InfoTip({ label = "More information", open: openProp, onOpenChange, children, className }) {
    const [own2, setOwn] = useState(false);
    const open = openProp != null ? openProp : own2;
    const set = (v) => {
      setOwn(v);
      onOpenChange && onOpenChange(v);
    };
    const id = useId();
    const ref = useRef(null);
    useEffect(() => {
      if (!open) return void 0;
      const key = (e) => {
        if (e.key !== "Escape") return;
        if (ref.current && ref.current.contains(document.activeElement)) ref.current.querySelector("button").focus();
        set(false);
      };
      const click = (e) => {
        if (ref.current && !ref.current.contains(e.target)) set(false);
      };
      document.addEventListener("keydown", key);
      document.addEventListener("pointerdown", click);
      return () => {
        document.removeEventListener("keydown", key);
        document.removeEventListener("pointerdown", click);
      };
    });
    return /* @__PURE__ */ import_react.default.createElement("span", { className: cx("ct-infotip", className), ref }, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: cx("ct-infotip__btn", open && "is-open"), "aria-label": label, "aria-expanded": open, "aria-controls": id, onClick: () => set(!open) }, /* @__PURE__ */ import_react.default.createElement("svg", { width: "22", height: "22", viewBox: "0 0 22 22", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("circle", { className: "ct-infotip__disc", cx: "11", cy: "11", r: "9", strokeWidth: "1.8" }), /* @__PURE__ */ import_react.default.createElement("circle", { className: "ct-infotip__dot", cx: "11", cy: "6.9", r: "1.3" }), /* @__PURE__ */ import_react.default.createElement("path", { className: "ct-infotip__bar", d: "M11 10v6", strokeWidth: "2.1", strokeLinecap: "round" }))), open ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-infotip__pop", id, role: "note" }, children) : null);
  }
  function RxCard({ title = "Test result", level = 1, meta = [], handout, className, children }) {
    const Title = `h${level}`;
    return /* @__PURE__ */ import_react.default.createElement(Level.Provider, { value: { section: level + 1, part: level + 1 } }, /* @__PURE__ */ import_react.default.createElement("article", { className: cx("ct-rx", className), "aria-label": title }, /* @__PURE__ */ import_react.default.createElement("header", { className: "ct-rx__head" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-rx__title" }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-rx__mark", "aria-hidden": "true" }, "R", /* @__PURE__ */ import_react.default.createElement("span", null, "x")), /* @__PURE__ */ import_react.default.createElement(Title, { className: "ct-rx__h" }, title)), meta.length ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-rx__meta" }, meta.map((m, i) => /* @__PURE__ */ import_react.default.createElement("div", { key: i }, m))) : null), children, handout ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-rx__handout" }, handout) : null));
  }
  function RxSection({ title, first = false, className, children }) {
    const { section } = import_react.default.useContext(Level), Title = `h${section}`;
    return /* @__PURE__ */ import_react.default.createElement("section", { className: cx("ct-rxsec", first && "ct-rxsec--first", className) }, title ? /* @__PURE__ */ import_react.default.createElement(Title, { className: "ct-rxsec__h" }, title) : null, /* @__PURE__ */ import_react.default.createElement(Level.Provider, { value: { section: section + 1, part: section + 1 } }, children));
  }
  var RX_SPARKS = [
    [1, -4, 0, 30, 1],
    [9, -9, 150, 16],
    [24, -2, 300, 22, 2],
    [47, -8, 70, 16, 1],
    [66, -3, 400, 24],
    [84, -9, 200, 16, 2],
    [99, 0, 50, 26, 1],
    [100.5, "45%", 350, 20],
    [96, "calc(100% - 2px)", 500, 30, 1],
    [78, "calc(100% + 8px)", 600, 16],
    [55, "calc(100% + 3px)", 450, 22, 2],
    [31, "calc(100% + 9px)", 650, 16, 1],
    [12, "calc(100% + 1px)", 400, 24],
    [0, "55%", 550, 20, 2]
  ];
  function useRingAfterScroll(ref, on) {
    useEffect(() => {
      const el = ref.current;
      if (!on || !el || typeof IntersectionObserver !== "function" || stillMotion() || el.getAttribute("data-draw") === "still") return void 0;
      el.setAttribute("data-ring", "wait");
      let scrolled = false, seen = false;
      const opts = { capture: true, passive: true };
      const tryGo = () => {
        if (scrolled && seen) {
          el.setAttribute("data-ring", "go");
          stop();
        }
      };
      const onScroll = () => {
        scrolled = true;
        tryGo();
      };
      const unwatch = whenMostlyInView(el, () => {
        seen = true;
        tryGo();
      });
      const stop = () => {
        unwatch();
        document.removeEventListener("scroll", onScroll, opts);
      };
      document.addEventListener("scroll", onScroll, opts);
      return stop;
    }, [on]);
  }
  function RxSummary({ label = "Your picks point to:", headline, children, still = false, ring = "view", className }) {
    const draw = useDrawIn();
    const motion = useMotion();
    const spark = !still && motion;
    useRingAfterScroll(draw, spark && ring === "scroll");
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-rxsum", still && "ct-rxsum--still", className), ref: draw }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-rxsum__in" }, /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-rxsum__label" }, label), /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-rxsum__h" }, headline), children ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-rxsum__text" }, children) : null), spark ? /* @__PURE__ */ import_react.default.createElement(Sparkle, { className: "ct-rxsum__spark", points: RX_SPARKS }) : null);
  }
  function InterestCode({ letters = [], intro, info, infoOpen, onInfoOpenChange, className }) {
    const draw = useDrawIn();
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-icode", className), ref: draw }, /* @__PURE__ */ import_react.default.createElement(Subhead, null, say("code.title"), info ? /* @__PURE__ */ import_react.default.createElement(InfoTip, { label: say("code.what"), open: infoOpen, onOpenChange: onInfoOpenChange }, info) : null), intro ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-note ct-icode__intro" }, intro) : null, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-icode__letters" }, letters.map((l, n) => /* @__PURE__ */ import_react.default.createElement("div", { key: l.letter, className: cx("ct-icode__item", l.tossUp && "is-tossup"), style: { "--i": n } }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-icode__L", "aria-hidden": "true" }, l.letter), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-icode__n" }, l.name, l.tossUp ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-icode__tag" }, " ", /* @__PURE__ */ import_react.default.createElement("span", null, say("code.tossUp"))) : null), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-icode__g" }, l.gloss), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-icode__st" }, l.detail || null), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-icode__b" }, l.stable ? /* @__PURE__ */ import_react.default.createElement(Badge, null, say("code.stable")) : null)))));
  }
  var FOCUS = [["focus.level1", 3], ["focus.level2", 1.2], ["focus.level3", 0]];
  function FocusMeter({ level = 3, children, className }) {
    const draw = useDrawIn();
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-focus", className), ref: draw }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-focus__eyes", "aria-hidden": "true" }, FOCUS.map(([t, blur], i) => /* @__PURE__ */ import_react.default.createElement("span", { key: t, className: cx("ct-focus__e", i + 1 === level && "is-on") }, /* @__PURE__ */ import_react.default.createElement("b", { style: { filter: blur ? `blur(${blur}px)` : "none", "--blur": `${blur}px` } }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: "eye", size: 30, strokeWidth: 2.4 })), say(t)))), /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-focus__msg" }, children));
  }
  function LeanMeters({ title = say("results.leanTitle"), rows = [], note = say("results.neutral"), className }) {
    const draw = useDrawIn();
    const reading = (r) => {
      const words = say(r.value > 52 ? "lean.more" : r.value < 48 ? "lean.less" : "lean.about", { type: r.label, value: r.value });
      return r.top ? say("lean.top", { reading: words }) : words;
    };
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-lean", className), ref: draw }, title ? /* @__PURE__ */ import_react.default.createElement(Subhead, null, title) : null, rows.map((r, n) => /* @__PURE__ */ import_react.default.createElement("div", { key: r.label, className: "ct-lean__row", style: { "--i": n } }, /* @__PURE__ */ import_react.default.createElement("span", null, r.label), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-lean__bar", role: "img", "aria-label": reading(r) }, /* @__PURE__ */ import_react.default.createElement("i", { className: cx(r.top && "is-top", r.value >= 50 ? "is-more" : "is-less"), style: r.value >= 50 ? { left: "50%", width: `${r.value - 50}%` } : { left: `${r.value}%`, width: `${50 - r.value}%` } })), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-lean__v", "aria-hidden": "true" }, r.value, "%"))), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-lean__axis", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("span", null), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-lean__ends" }, /* @__PURE__ */ import_react.default.createElement("span", null, say("lean.axisLess")), /* @__PURE__ */ import_react.default.createElement("span", null, say("lean.axisMore"))), /* @__PURE__ */ import_react.default.createElement("span", null)), note ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-note" }, note) : null);
  }
  function CodeStrip({ title = "Your code, test by test", tests = [], earlier = 0, className }) {
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-codestrip", className) }, title ? /* @__PURE__ */ import_react.default.createElement(Subhead, null, title) : null, /* @__PURE__ */ import_react.default.createElement("ol", { className: "ct-codestrip__row" }, earlier ? /* @__PURE__ */ import_react.default.createElement("li", { className: "ct-codestrip__more" }, say("codeStrip.earlier", { number: earlier })) : null, tests.map((t, i) => /* @__PURE__ */ import_react.default.createElement("li", { key: i, className: cx(i === tests.length - 1 && "is-latest") }, /* @__PURE__ */ import_react.default.createElement("small", null, t.date), /* @__PURE__ */ import_react.default.createElement("b", null, t.code)))));
  }
  function PickList({ title, note, items = [], ranked = false, className }) {
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-picks", className) }, title ? /* @__PURE__ */ import_react.default.createElement(Subhead, null, title) : null, note ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-note ct-picks__note" }, note) : null, /* @__PURE__ */ import_react.default.createElement("ol", { className: cx("ct-picks__list", ranked && "is-ranked") }, items.map((it, i) => /* @__PURE__ */ import_react.default.createElement("li", { key: it.name, className: "ct-picks__row" }, ranked ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-picks__rk" }, i + 1) : null, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-picks__main" }, /* @__PURE__ */ import_react.default.createElement("a", { className: "ct-majorlink", href: it.href || "#" }, it.name), it.detail ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-picks__d" }, it.detail) : null), it.times != null ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-picks__n" }, /* @__PURE__ */ import_react.default.createElement("span", { "aria-hidden": "true" }, say("recent.times", { number: it.times })), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-sr" }, say("picks.times", { number: it.times }))) : it.count ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-picks__n" }, it.count) : null))));
  }
  function FieldDots({ title = "Fields you showed interest in", note = "Each dot is one time a field showed up. Filled means you picked it.", rows = [], unpicked, max = 12, className }) {
    const draw = useDrawIn();
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-fdots", className), ref: draw }, title ? /* @__PURE__ */ import_react.default.createElement(Subhead, null, title) : null, note ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-note ct-fdots__note" }, note) : null, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-fdots__rows" }, rows.map((r, n) => {
      var _a;
      return /* @__PURE__ */ import_react.default.createElement("div", { key: r.field, style: { "--i": n } }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-fdots__l" }, /* @__PURE__ */ import_react.default.createElement("span", null, r.field), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-fdots__c" }, (_a = r.label) != null ? _a : say("fields.count", { picked: r.picked, shown: r.shown }))), r.shown > max ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-fdots__bar", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("i", { style: { width: `${Math.round(r.picked / r.shown * 100)}%` } })) : /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-fdots__d", "aria-hidden": "true" }, Array.from({ length: r.shown }, (_, i) => /* @__PURE__ */ import_react.default.createElement("i", { key: i, className: i < r.picked ? "is-on" : void 0, style: { "--j": i } }))));
    })), unpicked ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-note ct-fdots__seen" }, say("fields.unpicked", { fields: unpicked })) : null);
  }
  function GuideCard({ name, href = "#", line = say("map.read"), className }) {
    return /* @__PURE__ */ import_react.default.createElement("a", { className: cx("ct-guidecard", className), href, "aria-label": line === say("map.read") ? say("guideCard.label", { major: name }) : `${name}. ${line}` }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-guidecard__t" }, /* @__PURE__ */ import_react.default.createElement("b", null, name), /* @__PURE__ */ import_react.default.createElement("span", null, line)), /* @__PURE__ */ import_react.default.createElement(Icon, { name: "arrow-right", size: 22 }));
  }
  function TestCard({ number, date, latest = false, headline, pickedMost, pickedHref = "#", stats, code, toss = [], href, onView, className }) {
    return /* @__PURE__ */ import_react.default.createElement("article", { className: cx("ct-testcard", className), "aria-label": say("testCard.label", { number, date }) }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-testcard__top" }, /* @__PURE__ */ import_react.default.createElement("span", null, /* @__PURE__ */ import_react.default.createElement("b", null, say("testCard.number", { number })), ", ", date), latest ? /* @__PURE__ */ import_react.default.createElement(Badge, null, say("testCard.latest")) : null), /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-testcard__h" }, headline), /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-testcard__meta" }, say("testCard.pickedMost"), " ", /* @__PURE__ */ import_react.default.createElement("a", { href: pickedHref }, pickedMost), /* @__PURE__ */ import_react.default.createElement("br", null), stats, /* @__PURE__ */ import_react.default.createElement("br", null), say("testCard.code"), " ", /* @__PURE__ */ import_react.default.createElement("b", { className: "ct-code", "aria-hidden": "true" }, String(code).split("").map((l, i) => /* @__PURE__ */ import_react.default.createElement("span", { key: i, className: toss.includes(i) ? "is-toss" : void 0 }, l))), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-sr" }, String(code).split("").join(" "), toss.map((i) => ` ${say("testCard.tossUp", { letter: String(code)[i] })}`).join(""))), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-testcard__act" }, href ? /* @__PURE__ */ import_react.default.createElement("a", { className: "ct-textbtn", href, onClick: onView }, say("common.viewResults")) : /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-textbtn", onClick: onView }, say("common.viewResults"))));
  }
  function CardRow({ label, prevLabel = "Back", nextLabel = "More", startPage = 0, children, className }) {
    const ref = useRef(null);
    const [edge, setEdge] = useState({ start: true, end: false });
    const check = () => {
      const el = ref.current;
      if (!el) return;
      setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
    };
    useLayoutEffect(() => {
      const el = ref.current;
      if (el && startPage) el.scrollLeft = startPage * (el.clientWidth - 60);
      check();
    }, []);
    useEffect(() => {
      const el = ref.current;
      if (!el || typeof ResizeObserver !== "function") return void 0;
      check();
      const ro = new ResizeObserver(check);
      ro.observe(el);
      return () => ro.disconnect();
    }, [import_react.default.Children.count(children)]);
    const go = (dir) => {
      const el = ref.current;
      if (!el) return;
      const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollBy({ left: dir * (el.clientWidth - 60), behavior: still ? "auto" : "smooth" });
    };
    const scrolls = import_react.default.Children.count(children) > 1 && !(edge.start && edge.end);
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-recent__wrap", !edge.end && "has-more", !edge.start && "has-less", className) }, scrolls ? /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-recent__arrow ct-recent__arrow--prev", "aria-label": prevLabel, disabled: edge.start, onClick: () => go(-1) }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: "chevron-left", size: 22 })) : null, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-recent__row", role: "list", "aria-label": label, tabIndex: scrolls ? 0 : void 0, ref, onScroll: check }, import_react.default.Children.map(children, (c) => /* @__PURE__ */ import_react.default.createElement("div", { role: "listitem" }, c))), scrolls ? /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-recent__arrow ct-recent__arrow--next", "aria-label": nextLabel, disabled: edge.end, onClick: () => go(1) }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: "chevron-right", size: 22 })) : null);
  }
  function RecentTests({ title = "Test history", count, takeHref, onTakeAnother, startPage = 0, children, className }) {
    const n = import_react.default.Children.count(children);
    return /* @__PURE__ */ import_react.default.createElement("section", { className: cx("ct-recent", className), "aria-label": title }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-recent__head" }, /* @__PURE__ */ import_react.default.createElement("h2", null, title, " ", /* @__PURE__ */ import_react.default.createElement("span", null, "(", count != null ? count : n, ")")), takeHref ? /* @__PURE__ */ import_react.default.createElement("a", { className: "ct-recent__new", href: takeHref, onClick: onTakeAnother }, say("common.takeAnother")) : onTakeAnother !== void 0 ? /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-recent__new", onClick: onTakeAnother }, say("common.takeAnother")) : null), /* @__PURE__ */ import_react.default.createElement(CardRow, { label: title, prevLabel: say("history.newer"), nextLabel: say("history.older"), startPage }, children));
  }
  function ExploredMeter({ title = "How much you’ve explored", seen, total, className }) {
    const pct = total ? Math.round(seen / total * 100) : 0;
    const draw = useDrawIn();
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-explored", className), ref: draw }, title ? /* @__PURE__ */ import_react.default.createElement(Subhead, null, title) : null, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-explored__row" }, /* @__PURE__ */ import_react.default.createElement("span", null, say("explored.seen", { seen, total, percent: pct })), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-progress", role: "img", "aria-label": say("explored.label", { percent: pct }) }, /* @__PURE__ */ import_react.default.createElement("i", { style: { width: `${pct}%` } }))));
  }
  function Heatmap({ title = "Your fields, test by test", note, tests = [], rows = [], onShowAll, showAllLabel, expanded = false, className }) {
    const bin = (v) => Math.max(1, Math.min(5, Math.ceil(v * 5)));
    const wrap = useRef(null);
    const [tip, setTip] = useState(null);
    const place = (el, key, text) => {
      const w = wrap.current;
      if (!w) return;
      const a = w.getBoundingClientRect(), b = el.getBoundingClientRect();
      setTip({ key, text, x: b.left - a.left + b.width / 2, y: b.top - a.top });
    };
    const hide = () => setTip(null);
    const [spot, setSpot] = useState([0, 0]);
    const at = [Math.min(spot[0], rows.length - 1), Math.min(spot[1], tests.length - 1)];
    const onKey = (e) => {
      const step = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
      const cell = e.target.getAttribute && e.target.getAttribute("data-cell");
      if (!cell || !step && e.key !== "Home" && e.key !== "End") return;
      e.preventDefault();
      const [r, c] = cell.split("|").map(Number);
      const to = step ? [Math.max(0, Math.min(rows.length - 1, r + step[0])), Math.max(0, Math.min(tests.length - 1, c + step[1]))] : [r, e.key === "Home" ? 0 : tests.length - 1];
      const next = wrap.current && wrap.current.querySelector(`[data-cell="${to.join("|")}"]`);
      if (next) next.focus();
    };
    const box = (c, i, n) => {
      const key = `${n}|${i}`, words = c ? say("heat.cell", { test: tests[i], picked: c.picked, shown: c.shown }) : say("heat.emptyLong");
      const show = (e) => place(e.currentTarget, key, words);
      return /* @__PURE__ */ import_react.default.createElement(
        "button",
        {
          type: "button",
          "data-cell": key,
          tabIndex: n === at[0] && i === at[1] ? 0 : -1,
          className: cx("ct-heat__c", c ? `ct-heat__c--${bin(c.picked / c.shown)}` : "is-empty", tip && tip.key === key && "is-tip"),
          onMouseEnter: show,
          onMouseLeave: hide,
          onClick: show,
          onBlur: hide,
          onFocus: (e) => {
            setSpot([n, i]);
            show(e);
          }
        },
        /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-sr" }, c ? say("heat.picked", { picked: c.picked, shown: c.shown }) : say("heat.empty"))
      );
    };
    const onScroll = () => {
      const el = document.activeElement;
      if (tip && el && el.getAttribute("data-cell") === tip.key) place(el, tip.key, tip.text);
      else hide();
    };
    const old = (i) => i >= 12 ? "ct-heat__old" : void 0;
    const draw = useDrawIn();
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-heat", className), ref: wrap }, title ? /* @__PURE__ */ import_react.default.createElement(Subhead, null, title) : null, note ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-note ct-heat__note" }, note) : null, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-heat__key", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("span", null, say("heat.less")), [1, 2, 3, 4, 5].map((n) => /* @__PURE__ */ import_react.default.createElement("i", { key: n, className: `ct-heat__c ct-heat__c--${n}` })), /* @__PURE__ */ import_react.default.createElement("span", null, say("heat.more")), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-heat__none" }, /* @__PURE__ */ import_react.default.createElement("i", { className: "ct-heat__c is-empty" }), say("heat.empty"))), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-heat__scroll", role: "region", "aria-label": title, onScroll, onKeyDown: onKey, ref: draw }, /* @__PURE__ */ import_react.default.createElement("table", { className: "ct-heat__grid", style: { "--heat-tests": tests.length } }, /* @__PURE__ */ import_react.default.createElement("colgroup", null, /* @__PURE__ */ import_react.default.createElement("col", { className: "ct-heat__lc" }), tests.map((t, i) => /* @__PURE__ */ import_react.default.createElement("col", { key: t, className: old(i) })), /* @__PURE__ */ import_react.default.createElement("col", { className: "ct-heat__ac" })), /* @__PURE__ */ import_react.default.createElement("thead", null, /* @__PURE__ */ import_react.default.createElement("tr", null, /* @__PURE__ */ import_react.default.createElement("th", { scope: "col", className: "ct-heat__lh" }, say("heat.test")), tests.map((t, i) => /* @__PURE__ */ import_react.default.createElement("th", { key: t, scope: "col", className: old(i) }, t)), /* @__PURE__ */ import_react.default.createElement("th", { scope: "col", className: "ct-heat__all" }, say("heat.all")))), /* @__PURE__ */ import_react.default.createElement("tbody", null, rows.map((r, n) => /* @__PURE__ */ import_react.default.createElement("tr", { key: r.field }, /* @__PURE__ */ import_react.default.createElement("th", { scope: "row", className: "ct-heat__lh" }, r.field), r.cells.map((c, i) => /* @__PURE__ */ import_react.default.createElement("td", { key: i, className: old(i), style: { "--i": i } }, box(c, i, n))), /* @__PURE__ */ import_react.default.createElement("td", { className: "ct-heat__all" }, r.total)))))), tip ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-heat__tip", "aria-hidden": "true", style: { left: tip.x, top: tip.y } }, tip.text) : null, onShowAll ? /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-linkbtn", "aria-expanded": expanded, onClick: onShowAll }, showAllLabel || say("heat.showAll")) : null);
  }
  function Handout({ title = say("results.handout"), printLabel = "Print test result", onPrint, address, className }) {
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-handout", className) }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-handout__top" }, /* @__PURE__ */ import_react.default.createElement("b", null, title), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-printlink", onClick: onPrint }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: "print", size: 18 }), printLabel)), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-handout__sign", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("div", null, /* @__PURE__ */ import_react.default.createElement("span", null), /* @__PURE__ */ import_react.default.createElement("small", null, say("handout.reviewedWith"))), /* @__PURE__ */ import_react.default.createElement("div", null, /* @__PURE__ */ import_react.default.createElement("span", null), /* @__PURE__ */ import_react.default.createElement("small", null, say("handout.date")))), address ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-handout__foot ct-only-print" }, say("results.printFoot", { address })) : null);
  }
  function UnlockNote({ title = "Combined results unlocked", children = "3 tests in. See what holds steady.", action = "See combined results", href, onAction, celebrate = true, className }) {
    return /* @__PURE__ */ import_react.default.createElement("section", { className: cx("ct-unlocknote", className), "aria-label": title }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-unlocknote__txt" }, /* @__PURE__ */ import_react.default.createElement("h2", { className: "ct-unlocknote__h" }, /* @__PURE__ */ import_react.default.createElement("svg", { className: "ct-unlocknote__mark", viewBox: "0 0 16 16", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M8 0c.6 4.6 2.8 7 8 8-5.2 1-7.4 3.4-8 8-.6-4.6-2.8-7-8-8 5.2-1 7.4-3.4 8-8z" })), title), children ? /* @__PURE__ */ import_react.default.createElement("p", null, children) : null), /* @__PURE__ */ import_react.default.createElement(Button, { className: "ct-unlocknote__btn", href, onClick: onAction, sparkle: celebrate }, action));
  }
  function UnlockPanel({ testsTaken = 1, needed = 3, href, onTakeAnother, className }) {
    const left = Math.max(0, needed - testsTaken);
    const head = left === 1 ? say("unlock.one") : say("unlock.many", { number: left <= 4 ? say(`unlock.number${left}`) : left });
    return /* @__PURE__ */ import_react.default.createElement("section", { className: cx("ct-unlock", className), "aria-label": say("unlock.label") }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-unlock__in" }, /* @__PURE__ */ import_react.default.createElement("h2", null, head), /* @__PURE__ */ import_react.default.createElement("p", null, say("unlock.text")), /* @__PURE__ */ import_react.default.createElement(Button, { className: "ct-unlock__btn", href, onClick: onTakeAnother }, say("common.takeAnother"))));
  }

  // src/home.jsx
  var CHART_LINES = ["MAJOR", "EYE TEST", "WHICH COLLEGE MAJOR", "LOOKS MORE INTERESTING TO YOU", "A OR B"];
  function EyeChart({ lines = CHART_LINES, label = "Major Eye Test: which college major looks more interesting to you, A or B?", heading = false, className }) {
    const Tag = heading ? "h1" : "div";
    return /* @__PURE__ */ import_react.default.createElement(Tag, { className: cx("ct-eyechart", className), role: heading ? void 0 : "img", "aria-label": label }, lines.slice(0, 5).map((t, i) => /* @__PURE__ */ import_react.default.createElement("span", { key: i, className: `ct-eyechart__l${i + 1}`, "aria-hidden": "true" }, t)));
  }
  function StartCard({ label = "Your test", summary, open = false, onToggle, controls, className }) {
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-startcard", className) }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-startcard__sum" }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-startcard__label" }, label), /* @__PURE__ */ import_react.default.createElement("b", null, summary)), /* @__PURE__ */ import_react.default.createElement(Button, { variant: "secondary", "aria-expanded": open, "aria-controls": controls, onClick: () => onToggle && onToggle(!open) }, open ? say("start.done") : say("start.adjust")));
  }
  var ROUNDS = [15, 25, 40, { value: 0, label: "Until done" }];
  var PRESETS = [["all", "options.all"], ["stem", "options.stem"], ["nonstem", "options.notStem"]];
  function TestOptions({ id, rounds = 25, roundOptions = ROUNDS, onRounds, fields = [], onField, onPreset, scope, scopeNote, showDescriptions = true, onShowDescriptions, className }) {
    const fid = useId();
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-options", className), id }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-options__field" }, /* @__PURE__ */ import_react.default.createElement(SegmentedControl, { label: say("options.rounds"), options: roundOptions, value: rounds, onChange: (v) => onRounds && onRounds(v) })), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-options__field" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-options__head" }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-label", id: fid }, say("options.fields")), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-options__presets" }, PRESETS.map(([k, l]) => /* @__PURE__ */ import_react.default.createElement("button", { key: k, type: "button", onClick: () => onPreset && onPreset(k) }, say(l))))), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-chips", role: "group", "aria-labelledby": fid }, fields.map((f) => /* @__PURE__ */ import_react.default.createElement(Chip, { key: f.id, selected: !!f.on, count: f.count, onClick: () => onField && onField(f.id) }, f.label))), scope ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-options__scope", "aria-live": "polite" }, scope, scopeNote ? /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, " ", /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-options__note" }, scopeNote)) : null) : null), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-options__field" }, /* @__PURE__ */ import_react.default.createElement(Checkbox, { label: say("options.descriptions"), checked: showDescriptions, onChange: (v) => onShowDescriptions && onShowDescriptions(v) })));
  }

  // src/guide.jsx
  function PageToc({ title = "On this page", sections = [], current, onSelect, className }) {
    return /* @__PURE__ */ import_react.default.createElement("nav", { className: cx("ct-toc", className), "aria-label": title }, /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-toc__title" }, title), /* @__PURE__ */ import_react.default.createElement("ol", null, sections.map((s) => /* @__PURE__ */ import_react.default.createElement("li", { key: s.id }, /* @__PURE__ */ import_react.default.createElement(
      "a",
      {
        href: `#${s.id}`,
        className: cx(s.id === current && "is-current"),
        "aria-current": s.id === current ? "true" : void 0,
        onClick: (e) => {
          if (onSelect) {
            e.preventDefault();
            onSelect(s.id);
          }
        }
      },
      s.label
    )))));
  }
  function Question({ question, open = false, onToggle, children, className }) {
    const id = useId();
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-question", open && "is-open", className) }, /* @__PURE__ */ import_react.default.createElement("h3", { className: "ct-question__q" }, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", "aria-expanded": open, "aria-controls": id, onClick: () => onToggle && onToggle(!open) }, /* @__PURE__ */ import_react.default.createElement("span", null, question), /* @__PURE__ */ import_react.default.createElement(Icon, { name: "chevron-down", size: 20 })), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-question__still" }, question)), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-question__a", id, hidden: !open }, children));
  }
  function Prose({ as: Tag = "div", children, className, ...rest }) {
    return /* @__PURE__ */ import_react.default.createElement(Tag, { className: cx("ct-prose", className), ...rest }, children);
  }
  function Screenshot({ src, alt = "", device = "desktop", width, height, phone, caption, className }) {
    if (phone) {
      return /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement(Screenshot, { src, alt, width, height, caption, className: cx("ct-only-wide", className) }), /* @__PURE__ */ import_react.default.createElement(Screenshot, { ...phone, alt, device: "phone", caption, className: cx("ct-only-phone", className) }));
    }
    return /* @__PURE__ */ import_react.default.createElement("figure", { className: cx("ct-shot", `ct-shot--${device}`, className) }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-shot__frame" }, device === "desktop" ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-shot__bar", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("span", null), /* @__PURE__ */ import_react.default.createElement("span", null), /* @__PURE__ */ import_react.default.createElement("span", null)) : null, /* @__PURE__ */ import_react.default.createElement("img", { src, alt, width, height, loading: "lazy", decoding: "async" })), caption ? /* @__PURE__ */ import_react.default.createElement("figcaption", null, caption) : null);
  }

  // src/browse.jsx
  function PickCard({ image, alt = "", name, href = "#", stat, className }) {
    return /* @__PURE__ */ import_react.default.createElement("article", { className: cx("ct-pickcard", className) }, image ? /* @__PURE__ */ import_react.default.createElement("img", { className: "ct-pickcard__img", src: image, alt }) : null, /* @__PURE__ */ import_react.default.createElement("a", { className: "ct-pickcard__name", href }, name), stat ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-pickcard__stat" }, stat) : null);
  }
  function PickTestCard({ number, date, headline, href = "#", onView, className }) {
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-picktest", className) }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-picktest__top" }, /* @__PURE__ */ import_react.default.createElement("b", null, say("browse.testNumber", { number })), ", ", date), /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-picktest__h" }, headline), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-picktest__act" }, /* @__PURE__ */ import_react.default.createElement("a", { href, "aria-label": say("browse.viewTestResults", { number }), onClick: onView }, say("common.viewResults"))));
  }
  function FieldGroup({ id, title, countLabel, majors = [], fold, moreLabel, onMore, layout, open = false, onToggle, className }) {
    const auto = isAuto(layout), phone = layout === "phone";
    const folds = auto && fold != null && majors.length > fold;
    const name = /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, title, countLabel ? /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-sr" }, ", "), /* @__PURE__ */ import_react.default.createElement("small", null, countLabel)) : null);
    const list = /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-fieldgroup__list" }, majors.map((m, i) => /* @__PURE__ */ import_react.default.createElement("a", { key: m.id || m.name, className: cx("ct-fieldgroup__major", folds && i >= fold && "is-folded"), href: m.href || "#" }, m.guide === false ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-fieldgroup__nm" }, /* @__PURE__ */ import_react.default.createElement("b", null, m.name), "  ", /* @__PURE__ */ import_react.default.createElement(Badge, { variant: "quiet" }, say("browse.underConstruction"))) : /* @__PURE__ */ import_react.default.createElement("b", null, m.name), m.desc ? /* @__PURE__ */ import_react.default.createElement("small", null, m.desc) : null)));
    const more = moreLabel && !(folds && open) ? /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: cx("ct-textbtn", "ct-fieldgroup__more", auto && "ct-only-wide"), onClick: onMore || (onToggle ? () => onToggle(true) : void 0) }, moreLabel) : null;
    return /* @__PURE__ */ import_react.default.createElement("section", { className: cx("ct-fieldgroup", auto && "ct-fieldgroup--auto", phone && "ct-fieldgroup--phone", (auto || phone) && open && "is-open", className), id, "aria-label": title }, /* @__PURE__ */ import_react.default.createElement("h2", { className: "ct-fieldgroup__h" }, phone ? null : auto ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-fieldgroup__wide" }, name) : name, auto || phone ? /* @__PURE__ */ import_react.default.createElement("button", { type: "button", "aria-expanded": open, onClick: () => onToggle && onToggle(!open) }, /* @__PURE__ */ import_react.default.createElement("span", null, name), /* @__PURE__ */ import_react.default.createElement(Icon, { name: "chevron-down", size: 18 })) : null), phone && !open ? null : list, phone ? null : more);
  }
  function JumpMenu({ label = "Jump to a field", placeholder = "Choose a field", options = [], open: openProp, onOpenChange, highlighted: hiProp, onSelect, className }) {
    const [openState, setOpenState] = useState(false);
    const open = openProp != null ? openProp : openState;
    const setOpen = (o) => {
      if (onOpenChange) onOpenChange(o);
      if (openProp === void 0) setOpenState(o);
    };
    const [hiState, setHi] = useState(-1);
    const hi = hiState >= 0 ? hiState : hiProp != null ? options.findIndex((o) => o.value === hiProp) : -1;
    const bid = useId(), lid = useId(), ref = useRef(null);
    useEffect(() => {
      if (!open) {
        setHi(-1);
        return void 0;
      }
      const off = (e) => {
        if (ref.current && !ref.current.contains(e.target)) setOpen(false);
      };
      document.addEventListener("pointerdown", off);
      return () => document.removeEventListener("pointerdown", off);
    }, [open]);
    const byKey = useRef(false);
    useEffect(() => {
      if (!open || hi < 0 || !byKey.current) return;
      const el = document.getElementById(`${lid}-${hi}`);
      if (el) el.scrollIntoView({ block: "nearest" });
    }, [open, hi]);
    const choose = (o) => {
      setOpen(false);
      if (onSelect) onSelect(o.value);
    };
    const onKey = (e) => {
      byKey.current = true;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!open) {
          setOpen(true);
          return;
        }
        const d = e.key === "ArrowDown" ? 1 : -1;
        setHi(Math.max(0, Math.min(options.length - 1, (hi < 0 ? d > 0 ? -1 : options.length : hi) + d)));
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (open && hi >= 0) choose(options[hi]);
        else setOpen(!open);
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        setOpen(false);
      }
    };
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-jump", open && "is-open", className), ref }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-label", id: `${bid}-l` }, label), /* @__PURE__ */ import_react.default.createElement(
      "button",
      {
        type: "button",
        className: "ct-jump__btn",
        id: bid,
        role: "combobox",
        "aria-haspopup": "listbox",
        "aria-expanded": open,
        "aria-controls": lid,
        "aria-labelledby": `${bid}-l`,
        "aria-activedescendant": open && hi >= 0 ? `${lid}-${hi}` : void 0,
        onClick: () => setOpen(!open),
        onKeyDown: onKey,
        onBlur: () => {
          if (open) setOpen(false);
        }
      },
      /* @__PURE__ */ import_react.default.createElement("span", null, placeholder),
      /* @__PURE__ */ import_react.default.createElement(Icon, { name: open ? "chevron-up" : "chevron-down", size: 18 })
    ), open ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-jump__list", role: "listbox", id: lid, "aria-label": label }, options.map((o, i) => /* @__PURE__ */ import_react.default.createElement(
      "div",
      {
        key: o.value,
        id: `${lid}-${i}`,
        role: "option",
        "aria-selected": i === hi,
        className: cx(i === hi && "is-hi"),
        onMouseEnter: () => {
          byKey.current = false;
          setHi(i);
        },
        onMouseDown: (e) => e.preventDefault(),
        onClick: () => choose(o)
      },
      /* @__PURE__ */ import_react.default.createElement("span", null, o.label),
      o.count != null ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-jump__n" }, o.count) : null
    ))) : null);
  }
  function TestPromo({ title, text, actionLabel = say("common.takeTest"), href, onAction, note, bleed = true, className }) {
    const hid = useId();
    return /* @__PURE__ */ import_react.default.createElement("section", { className: cx("ct-promo", bleed && "ct-promo--bleed", className), "aria-labelledby": hid }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-promo__text" }, /* @__PURE__ */ import_react.default.createElement("h2", { className: "ct-promo__h", id: hid }, title), text ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-promo__p" }, text) : null), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-promo__act" }, /* @__PURE__ */ import_react.default.createElement(Button, { className: "ct-promo__btn", block: true, href, onClick: onAction }, actionLabel), note ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-promo__note" }, note) : null));
  }

  // src/major.jsx
  function Cite({ n, onClick, className }) {
    return /* @__PURE__ */ import_react.default.createElement("sup", { className: cx("ct-cite", className) }, /* @__PURE__ */ import_react.default.createElement("a", { href: `#source-${n}`, "aria-label": say("cite.source", { number: n }), onClick: onClick ? (e) => {
      e.preventDefault();
      onClick(n);
    } : void 0 }, /* @__PURE__ */ import_react.default.createElement("span", null, "[", n, "]")));
  }
  function PhotoCredit({ credit, creditHref, photoHref }) {
    const on = say("banner.onUnsplash"), at = on.indexOf("Unsplash");
    const site = !photoHref ? on : at < 0 ? /* @__PURE__ */ import_react.default.createElement("a", { href: photoHref }, on) : /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, on.slice(0, at), /* @__PURE__ */ import_react.default.createElement("a", { href: photoHref }, "Unsplash"), on.slice(at + 8));
    return /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, say("banner.photo"), " ", creditHref ? /* @__PURE__ */ import_react.default.createElement("a", { href: creditHref }, credit) : credit, " ", site);
  }
  function MajorBanner({ name, lede, stats = [], photo, layout, className }) {
    const facts = stats.map((s) => ({ ...s, value: formatFact(s.value) })).filter((s) => s.value);
    return /* @__PURE__ */ import_react.default.createElement("section", { className: cx("ct-banner", isAuto(layout) ? "ct-banner--auto" : layout === "phone" && "ct-banner--phone", className) }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-banner__text" }, /* @__PURE__ */ import_react.default.createElement("h1", { style: { "--word": Math.max(...String(name || " ").split(/[\s-]+/).map((w) => w.length), 1) } }, name), lede ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-banner__lede" }, lede) : null, facts.length ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-banner__stats" }, facts.map((s) => /* @__PURE__ */ import_react.default.createElement("div", { key: s.label, className: "ct-stat" }, /* @__PURE__ */ import_react.default.createElement("span", null, s.label), /* @__PURE__ */ import_react.default.createElement("b", null, s.value)))) : null), photo ? /* @__PURE__ */ import_react.default.createElement("figure", { className: "ct-banner__fig" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-banner__photo" }, photo.src ? /* @__PURE__ */ import_react.default.createElement("img", { src: photo.src, alt: photo.alt || "" }) : null, /* @__PURE__ */ import_react.default.createElement("i", null)), photo.credit ? /* @__PURE__ */ import_react.default.createElement("figcaption", null, /* @__PURE__ */ import_react.default.createElement(PhotoCredit, { ...photo })) : null) : null);
  }
  function PullQuote({ quote, children, className }) {
    return /* @__PURE__ */ import_react.default.createElement("figure", { className: cx("ct-quote", className) }, /* @__PURE__ */ import_react.default.createElement("blockquote", null, "“", quote, "”"), children ? /* @__PURE__ */ import_react.default.createElement("figcaption", null, children) : null);
  }
  function VideoFrame({ src, still, title, credit, note, className }) {
    const [on, setOn] = useState(false), player = useRef(null);
    useEffect(() => {
      if (on && player.current) player.current.focus();
    }, [on]);
    return /* @__PURE__ */ import_react.default.createElement("figure", { className: cx("ct-video", className) }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-video__frame" }, on && src ? /* @__PURE__ */ import_react.default.createElement("iframe", { ref: player, src: `${src}${src.includes("?") ? "&" : "?"}autoplay=1`, title, allow: "autoplay; fullscreen; picture-in-picture; encrypted-media", allowFullScreen: true }) : /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, still ? /* @__PURE__ */ import_react.default.createElement("img", { src: still, alt: "" }) : null, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-video__play", "aria-label": title ? `${say("video.play")}: ${title}` : say("video.play"), onClick: () => setOn(true) }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: "play", size: 28 })))), title ? /* @__PURE__ */ import_react.default.createElement("figcaption", null, /* @__PURE__ */ import_react.default.createElement("b", null, title), credit ? /* @__PURE__ */ import_react.default.createElement("span", null, credit) : null) : null, note ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-video__note" }, note) : null);
  }
  function QuickFacts({ items = [], className }) {
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-quickfacts", className) }, items.map((it) => /* @__PURE__ */ import_react.default.createElement("div", { key: it.title, className: "ct-quickfacts__card" }, /* @__PURE__ */ import_react.default.createElement("h3", null, it.title), /* @__PURE__ */ import_react.default.createElement("p", null, it.text))));
  }
  function TagCard({ title, tags = [], className }) {
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-tagcard", className) }, title ? /* @__PURE__ */ import_react.default.createElement("h4", null, title) : null, /* @__PURE__ */ import_react.default.createElement("ul", null, tags.map((t) => /* @__PURE__ */ import_react.default.createElement("li", { key: t }, t))));
  }
  var sliderWords = (step, r) => step === 3 ? say("spectrum.middle", { left: r.left, right: r.right }) : say(step === 1 || step === 5 ? "spectrum.far" : "spectrum.some", { side: step < 3 ? r.left : r.right });
  function Spectrum({ rows: list = [], note, className }) {
    const rows = list.map((r) => ({ ...r, value: r.step ? (r.step - 1) * 25 : r.value, step: r.step || Math.round(r.value / 25) + 1 }));
    const draw = useDrawIn();
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-spectrum", className), ref: draw }, rows.map((r, n) => /* @__PURE__ */ import_react.default.createElement("div", { key: r.left, className: "ct-spectrum__row", style: { "--i": n } }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-spectrum__l" }, r.left), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-spectrum__track", role: "img", "aria-label": sliderWords(r.step, r) }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-spectrum__ticks" }), /* @__PURE__ */ import_react.default.createElement("i", { style: { left: `${r.value}%` } })), /* @__PURE__ */ import_react.default.createElement("span", null, r.right), r.note ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-spectrum__note" }, r.note) : null)), note ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-note" }, note) : null);
  }
  function DayTimeline({ title, note, items = [], layout, className }) {
    const draw = useDrawIn();
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-day", isAuto(layout) ? "ct-day--auto" : (layout === "horizontal" || layout === "desktop") && "ct-day--across", className), ref: draw }, title ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-day__t" }, title) : null, note ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-day__n" }, note) : null, /* @__PURE__ */ import_react.default.createElement("ol", { style: { "--n": items.length } }, items.map((it, n) => /* @__PURE__ */ import_react.default.createElement("li", { key: it.time + it.title, style: { "--i": n } }, /* @__PURE__ */ import_react.default.createElement("time", null, it.time), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-day__dot", "aria-hidden": "true" }), /* @__PURE__ */ import_react.default.createElement("div", null, /* @__PURE__ */ import_react.default.createElement("b", null, it.title), /* @__PURE__ */ import_react.default.createElement("span", null, it.text))))));
  }
  function FitBars({ rows: list = [], className }) {
    const rows = list.map((r) => ({ ...r, value: r.step ? r.step * 20 : r.value, step: r.step || Math.max(1, Math.ceil(r.value / 20)) }));
    const draw = useDrawIn();
    return /* @__PURE__ */ import_react.default.createElement("ul", { className: cx("ct-fitbars", className), ref: draw }, rows.map((r, n) => /* @__PURE__ */ import_react.default.createElement("li", { key: r.type, style: { "--i": n } }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-fitbars__n" }, r.type, r.you ? /* @__PURE__ */ import_react.default.createElement(Badge, { variant: "you" }, say("fit.you")) : null), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-fitbars__bar", role: "img", "aria-label": say("fit.outOf", { value: r.step }) }, /* @__PURE__ */ import_react.default.createElement("i", { style: { width: `${r.value}%` } })), r.text ? /* @__PURE__ */ import_react.default.createElement("p", null, r.text) : null)));
  }
  var RIASEC = ["R", "I", "A", "S", "E", "C"];
  function InterestMap({ major = [], you, majorName = say("map.thisMajor"), majorInText, yourTypes = [], size = 380, label, className }) {
    const pid = useId().replace(/:/g, "");
    const c = 200, R = 118;
    const pt = (i, v) => {
      const a = (-90 + i * 60) * Math.PI / 180;
      return [c + R * v * Math.cos(a), c + R * v * Math.sin(a)];
    };
    const poly = (vals) => vals.map((v, i) => pt(i, v).map((n) => n.toFixed(1)).join(",")).join(" ");
    const ring = (f) => poly([f, f, f, f, f, f]);
    const draw = useDrawIn();
    return /* @__PURE__ */ import_react.default.createElement("figure", { className: cx("ct-imap", className), ref: draw }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-imap__lens", style: { width: size }, role: "img", "aria-label": label || say(you ? "interestMap.labelWithYou" : "interestMap.label", { major: majorInText || majorName }) }, /* @__PURE__ */ import_react.default.createElement("svg", { viewBox: "0 0 400 400", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("defs", null, /* @__PURE__ */ import_react.default.createElement("radialGradient", { id: `g${pid}`, cx: "35%", cy: "30%", r: "75%" }, /* @__PURE__ */ import_react.default.createElement("stop", { offset: "0", className: "ct-imap__glass1" }), /* @__PURE__ */ import_react.default.createElement("stop", { offset: "1", className: "ct-imap__glass2" }))), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "200", cy: "200", r: "199", className: "ct-imap__housing" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "200", cy: "200", r: "176", className: "ct-imap__rim" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "200", cy: "200", r: "163", fill: `url(#g${pid})` }), [1 / 3, 2 / 3, 1].map((f) => /* @__PURE__ */ import_react.default.createElement("polygon", { key: f, points: ring(f), className: "ct-imap__grid" })), RIASEC.map((_, i) => {
      const [x, y] = pt(i, 1);
      return /* @__PURE__ */ import_react.default.createElement("line", { key: i, x1: "200", y1: "200", x2: x, y2: y, className: "ct-imap__spoke" });
    }), major.length ? /* @__PURE__ */ import_react.default.createElement("polygon", { points: poly(major), className: "ct-imap__major" }) : null, major.map((v, i) => {
      const [x, y] = pt(i, v);
      return /* @__PURE__ */ import_react.default.createElement("circle", { key: i, cx: x, cy: y, r: "4.5", className: "ct-imap__pt", style: { "--i": i } });
    }), you ? /* @__PURE__ */ import_react.default.createElement("polygon", { points: poly(you), className: "ct-imap__you" }) : null, RIASEC.map((L, i) => {
      const a = (-90 + i * 60) * Math.PI / 180;
      const x = c + 142 * Math.cos(a), y = c + 142 * Math.sin(a) + 6.8;
      const mine = yourTypes.includes(L);
      return /* @__PURE__ */ import_react.default.createElement("g", { key: L }, mine ? /* @__PURE__ */ import_react.default.createElement("circle", { cx: x, cy: y - 6.8, r: "17", className: "ct-imap__disc" }) : null, /* @__PURE__ */ import_react.default.createElement("text", { x, y, textAnchor: "middle", className: mine ? "ct-imap__L is-mine" : "ct-imap__L" }, L));
    }))), /* @__PURE__ */ import_react.default.createElement("figcaption", { className: "ct-imap__key" }, /* @__PURE__ */ import_react.default.createElement("span", null, /* @__PURE__ */ import_react.default.createElement("i", { className: "ct-imap__kmajor" }), majorName), you ? /* @__PURE__ */ import_react.default.createElement("span", null, /* @__PURE__ */ import_react.default.createElement("i", { className: "ct-imap__kyou" }), say("interestMap.you")) : null));
  }
  function FitList({ variant = "love", title, items = [], className }) {
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-fitlist", `ct-fitlist--${variant}`, className) }, /* @__PURE__ */ import_react.default.createElement("h4", null, title || (variant === "love" ? say("fit.loveTitle") : say("fit.twiceTitle"))), /* @__PURE__ */ import_react.default.createElement("ul", null, items.map((t) => /* @__PURE__ */ import_react.default.createElement("li", { key: t }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-fitlist__mk", "aria-hidden": "true" }, variant === "love" ? /* @__PURE__ */ import_react.default.createElement(Icon, { name: "check", size: 15, strokeWidth: 3 }) : "!"), t))));
  }
  function KeyFigures({ figures = [], note, onCite, className }) {
    return /* @__PURE__ */ import_react.default.createElement("section", { className: cx("ct-figures", className), "aria-label": say("figures.label") }, /* @__PURE__ */ import_react.default.createElement("ul", null, figures.map((f) => /* @__PURE__ */ import_react.default.createElement("li", { key: f.label }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-figures__v" }, f.value, f.cite ? /* @__PURE__ */ import_react.default.createElement(Cite, { n: f.cite, onClick: onCite }) : null), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-figures__k" }, f.label)))), note ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-figures__note" }, note) : null);
  }
  function SalaryRange({ median, low, high, all, max, hourly = false, over, overText = "More than {pay}", cite, onCite, big = true, showKey = true, className }) {
    const hasRange = low != null && high != null;
    const top = max || (hasRange ? high : median) * 1.05;
    const pc = (v) => Math.min(100, v / top * 100);
    const p = (v) => `${pc(v).toFixed(2)}%`;
    const $ = (v) => hourly ? `$${Number(v).toFixed(2)}` : `$${Math.round(v).toLocaleString("en-US")}`;
    const more = (v) => fill(overText, { pay: $(v) }), inText2 = (s) => s.charAt(0).toLowerCase() + s.slice(1);
    const mid = over === "median" ? more(median) : $(median), upTo = hasRange && (over ? inText2(more(high)) : $(high));
    const label = [say("salary.readMedian", { median: inText2(mid) }), hasRange ? say("salary.readRange", { low: $(low), high: upTo }) : say("salary.readNoRange"), all ? say("salary.readAll", { all: $(all) }) : ""].filter(Boolean).join(" ");
    const draw = useDrawIn();
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-salary", big && "ct-salary--big", className), ref: draw }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-salary__v" }, /* @__PURE__ */ import_react.default.createElement("b", null, mid), " ", say(hourly ? "salary.medianHourly" : "salary.median"), cite ? /* @__PURE__ */ import_react.default.createElement(Cite, { n: cite, onClick: onCite }) : null), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-salary__bar", role: "img", "aria-label": label }, all ? /* @__PURE__ */ import_react.default.createElement("i", { className: "ct-salary__all", style: { left: p(all) } }) : null, hasRange ? /* @__PURE__ */ import_react.default.createElement("i", { className: "ct-salary__rng", style: { left: p(low), width: `${((over ? 100 : pc(high)) - pc(low)).toFixed(2)}%` } }) : null, /* @__PURE__ */ import_react.default.createElement("i", { className: "ct-salary__med", style: { left: p(median) } })), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-salary__s" }, hasRange ? say("salary.range", { low: $(low), high: upTo }) : say("salary.noRange")), showKey ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-salary__key" }, /* @__PURE__ */ import_react.default.createElement("span", null, /* @__PURE__ */ import_react.default.createElement("i", { className: "ct-salary__kmed" }), say("salary.keyMedian")), hasRange ? /* @__PURE__ */ import_react.default.createElement("span", null, /* @__PURE__ */ import_react.default.createElement("i", { className: "ct-salary__krng" }), say("salary.keyRange")) : null, all ? /* @__PURE__ */ import_react.default.createElement("span", null, /* @__PURE__ */ import_react.default.createElement("i", { className: "ct-salary__kall" }), say("salary.keyAll", { all: $(all) })) : null) : null);
  }
  function WhoHires({ rows = [], cite, onCite, className }) {
    const top = Math.max(...rows.map((r) => r.pct), 1);
    const draw = useDrawIn();
    return /* @__PURE__ */ import_react.default.createElement("section", { className: cx("ct-hires", className), ref: draw }, /* @__PURE__ */ import_react.default.createElement("h5", { className: "ct-h5" }, say("careers.whoHires"), cite ? /* @__PURE__ */ import_react.default.createElement(Cite, { n: cite, onClick: onCite }) : null), rows.map((r, n) => /* @__PURE__ */ import_react.default.createElement("div", { key: r.name, className: "ct-hires__row", style: { "--i": n } }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-hires__l" }, /* @__PURE__ */ import_react.default.createElement("span", null, r.name), /* @__PURE__ */ import_react.default.createElement("b", null, r.pct, "%")), /* @__PURE__ */ import_react.default.createElement("i", { style: { width: `${Math.round(r.pct / top * 54)}%` } }))));
  }
  function CareerPaths({ paths = [], selected: selProp, onSelect, onCite, className }) {
    const [own2, setOwn] = useState(0);
    const sel = selProp != null ? selProp : own2;
    const id = useId();
    const awake = useAwake();
    const mark = (n) => n ? /* @__PURE__ */ import_react.default.createElement(Cite, { n, onClick: onCite }) : null;
    const shown = paths.map((p, i) => ({ p, i })).filter((x) => !awake || x.i === sel);
    const key = (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const n = (sel + (e.key === "ArrowRight" ? 1 : paths.length - 1)) % paths.length;
      setOwn(n);
      onSelect && onSelect(n);
      const btn = document.getElementById(`${id}-t${n}`);
      if (btn) btn.focus({ preventScroll: true });
    };
    const list = useRef(null);
    const [more, setMore] = useState({ left: false, right: false });
    const measure = () => {
      const el = list.current;
      if (!el) return;
      const left = el.scrollLeft > 1, right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setMore((m) => m.left === left && m.right === right ? m : { left, right });
    };
    useEffect(() => {
      const el = list.current;
      if (!el) return void 0;
      measure();
      const ro = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
      if (ro) ro.observe(el);
      return () => {
        if (ro) ro.disconnect();
      };
    }, [paths.length]);
    useEffect(() => {
      const el = list.current, tab = el && el.children[sel];
      if (!tab) return;
      const fade = 40, start = tab.offsetLeft - el.offsetLeft, end = start + tab.offsetWidth;
      const hidden = el.scrollLeft > 0 && start < el.scrollLeft + fade || end > el.scrollLeft + el.clientWidth - fade;
      const pl = parseFloat(getComputedStyle(el).paddingLeft) || 0;
      const to = Math.min(Math.max(0, start - pl), el.scrollWidth - el.clientWidth);
      if (hidden && Math.abs(to - el.scrollLeft) > 1) {
        const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollTo({ left: to, behavior: still ? "auto" : "smooth" });
      }
    }, [sel]);
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-paths", className) }, /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-tabs-wrap", more.left && "has-more-left", more.right && "has-more-right") }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-tabs", role: "tablist", "aria-label": say("careers.tabs"), onKeyDown: key, ref: list, onScroll: measure }, paths.map((x, i) => /* @__PURE__ */ import_react.default.createElement("button", { key: x.name, type: "button", role: "tab", id: `${id}-t${i}`, "aria-selected": i === sel, "aria-controls": `${id}-p`, tabIndex: i === sel ? 0 : -1, className: cx("ct-tab", i === sel && "is-on"), onClick: () => {
      setOwn(i);
      onSelect && onSelect(i);
    } }, x.name)))), shown.map(({ p, i }) => /* @__PURE__ */ import_react.default.createElement("div", { key: i === sel ? "chosen" : p.name, className: cx("ct-paths__panel", !p.image && "is-plain"), role: "tabpanel", id: i === sel ? `${id}-p` : void 0, "aria-labelledby": `${id}-t${i}`, tabIndex: 0, hidden: i !== sel }, awake ? null : /* @__PURE__ */ import_react.default.createElement("h4", { className: "ct-paths__name" }, p.name), p.image ? /* @__PURE__ */ import_react.default.createElement("img", { className: "ct-paths__img", src: p.image, alt: p.alt || "", loading: i === sel ? void 0 : "lazy" }) : null, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-paths__main" }, p.description ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-paths__desc" }, p.description, mark(p.descriptionCite)) : null, p.line ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-paths__desc" }, p.line, mark(p.lineCite)) : null, p.salary ? /* @__PURE__ */ import_react.default.createElement(SalaryRange, { ...p.salary, onCite }) : null, p.payNote ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-paths__paynote" }, p.payNote) : null, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-paths__cols" }, /* @__PURE__ */ import_react.default.createElement("section", null, /* @__PURE__ */ import_react.default.createElement("h5", { className: "ct-h5" }, say("careers.gettingStarted")), /* @__PURE__ */ import_react.default.createElement("dl", { className: "ct-facts" }, (p.facts || []).map(([k, v, cite]) => /* @__PURE__ */ import_react.default.createElement("div", { key: k }, /* @__PURE__ */ import_react.default.createElement("dt", null, k), /* @__PURE__ */ import_react.default.createElement("dd", null, v, mark(cite)))))), p.hires ? /* @__PURE__ */ import_react.default.createElement(WhoHires, { rows: p.hires, cite: p.hiresCite, onCite }) : null)))));
  }
  var aiLevel = (n) => n >= 1 && n <= 4 ? say(`ai.level${n}`) : "";
  function AIExposureTable({ rows = [], year, cite, growthCite, onCite, notRated = "Not rated", className }) {
    const draw = useDrawIn();
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-aitable", className), ref: draw }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-aitable__head" }, /* @__PURE__ */ import_react.default.createElement("span", null, say("ai.career")), /* @__PURE__ */ import_react.default.createElement("span", null, say(year ? "ai.growth" : "ai.growthNoYear", { year }), growthCite ? /* @__PURE__ */ import_react.default.createElement(Cite, { n: growthCite, onClick: onCite }) : null), /* @__PURE__ */ import_react.default.createElement("span", null, say("ai.exposure"), cite ? /* @__PURE__ */ import_react.default.createElement(Cite, { n: cite, onClick: onCite }) : null)), /* @__PURE__ */ import_react.default.createElement("ul", null, rows.map((r, n) => /* @__PURE__ */ import_react.default.createElement("li", { key: r.career, style: { "--i": n } }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-aitable__c" }, r.career), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-aitable__g" }, /* @__PURE__ */ import_react.default.createElement("b", null, r.growth)), aiLevel(r.level) ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-aitable__x" }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-meter4", role: "img", "aria-label": say("ai.readLevel", { level: aiLevel(r.level), number: r.level }) }, [1, 2, 3, 4].map((n2) => /* @__PURE__ */ import_react.default.createElement("i", { key: n2, className: n2 <= r.level ? "is-on" : void 0, style: { "--j": n2 - 1 } }))), /* @__PURE__ */ import_react.default.createElement("span", null, /* @__PURE__ */ import_react.default.createElement("b", null, aiLevel(r.level), "."), " ", r.text)) : /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-aitable__x is-unrated" }, notRated)))));
  }
  function Pathway({ steps = [], variant = "arrow", className }) {
    return /* @__PURE__ */ import_react.default.createElement("ol", { className: cx("ct-path", `ct-path--${variant}`, className), style: { "--n": steps.length } }, steps.map((s, i) => /* @__PURE__ */ import_react.default.createElement("li", { key: s.title, className: cx("ct-path__step", s.dest && "is-dest") }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-path__dot", "aria-hidden": "true" }), s.dest && s.destLabel ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-path__starts" }, s.destLabel) : null, /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-path__when" }, s.when), /* @__PURE__ */ import_react.default.createElement("h4", { className: "ct-path__h" }, s.title), Array.isArray(s.items) ? /* @__PURE__ */ import_react.default.createElement("ul", { className: "ct-path__items" }, s.items.map((t, n) => /* @__PURE__ */ import_react.default.createElement("li", { key: n }, t))) : /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-path__body" }, s.body))));
  }
  function StatCallout({ value, cite, onCite, children, className }) {
    return /* @__PURE__ */ import_react.default.createElement("p", { className: cx("ct-callout", className) }, /* @__PURE__ */ import_react.default.createElement("b", null, value, cite ? /* @__PURE__ */ import_react.default.createElement(Cite, { n: cite, onClick: onCite }) : null), /* @__PURE__ */ import_react.default.createElement("span", null, children));
  }
  function ShareBand({ children = "Talk it over with a family member, a counselor or someone else you trust.", onCopy, onPrint, status, className }) {
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-share", className) }, /* @__PURE__ */ import_react.default.createElement("p", null, children), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-share__btns" }, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-btn ct-btn--secondary ct-btn--sm", onClick: onCopy }, say("share.copy")), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-btn ct-btn--text ct-btn--sm", onClick: onPrint }, say("share.print")), status != null ? /* @__PURE__ */ import_react.default.createElement("span", { className: status ? "ct-share__status" : "ct-sr", role: "status" }, status) : null));
  }
  function GetReadyHero({ major, answer, answerCite, summary, summaryCite, check, checkCite, traits = [], onCite, className }) {
    const mark = (n) => n ? /* @__PURE__ */ import_react.default.createElement(Cite, { n, onClick: onCite }) : null;
    return /* @__PURE__ */ import_react.default.createElement("section", { className: cx("ct-ready", className), "aria-label": say("ready.label") }, /* @__PURE__ */ import_react.default.createElement("div", null, /* @__PURE__ */ import_react.default.createElement("h2", { className: "ct-ready__h" }, say("ready.title", { major })), answer ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-ready__ans" }, answer, mark(answerCite)) : null, summary ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-ready__sum" }, summary, mark(summaryCite)) : null, check ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-ready__foot" }, /* @__PURE__ */ import_react.default.createElement("b", null, say("ready.varies")), " ", check, mark(checkCite)) : null), traits.length ? /* @__PURE__ */ import_react.default.createElement("section", { className: "ct-ready__prof", "aria-label": say("ready.lookFor") }, /* @__PURE__ */ import_react.default.createElement("h3", null, say("ready.lookFor")), /* @__PURE__ */ import_react.default.createElement("ul", null, traits.map((t) => /* @__PURE__ */ import_react.default.createElement("li", { key: t.title }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-ready__tn" }, t.title), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-ready__tl" }, t.text, t.cite ? /* @__PURE__ */ import_react.default.createElement(Cite, { n: t.cite, onClick: onCite }) : null))))) : null);
  }
  function Checklist({ title = "Checklist", groups = [], checked = {}, onToggle, foot, className }) {
    const total = groups.reduce((n, g) => n + g.items.length, 0);
    const done = Object.values(checked).filter(Boolean).length;
    return /* @__PURE__ */ import_react.default.createElement("section", { className: cx("ct-checklist", className) }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-checklist__head" }, /* @__PURE__ */ import_react.default.createElement("h3", null, title), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-checklist__count", "aria-live": "polite" }, done ? say("checklist.done", { done, total }) : "")), groups.map((g) => /* @__PURE__ */ import_react.default.createElement("div", { key: g.tier, className: "ct-checklist__group" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-checklist__tier" }, /* @__PURE__ */ import_react.default.createElement("div", null, /* @__PURE__ */ import_react.default.createElement("b", null, g.tier), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-checklist__n" }, g.items.length)), g.note ? /* @__PURE__ */ import_react.default.createElement("p", null, g.note) : null), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-checklist__items" }, g.items.map((it) => {
      const on = !!checked[it.name];
      return /* @__PURE__ */ import_react.default.createElement("button", { key: it.name, type: "button", role: "checkbox", "aria-checked": on, className: cx("ct-checklist__item", on && "is-on"), onClick: () => onToggle && onToggle(it.name, !on) }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-checklist__box", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: "check", size: 14, strokeWidth: 3 })), /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-checklist__b" }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-checklist__name" }, it.name, it.kind ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-checklist__kind" }, it.kind) : null), it.why ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-checklist__why" }, it.why) : null));
    })))), foot ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-checklist__foot" }, foot, /* @__PURE__ */ import_react.default.createElement("span", null, say("checklist.saved"))) : null);
  }
  function ToolMenu({ label, value, options = [], onChange }) {
    const cur = options.find((o) => o.value === value) || options[0] || { label: "" };
    return /* @__PURE__ */ import_react.default.createElement("label", { className: "ct-toolbtn ct-toolbtn--menu" }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-toolbtn__l" }, label), /* @__PURE__ */ import_react.default.createElement("b", { "aria-hidden": "true" }, cur.label), /* @__PURE__ */ import_react.default.createElement(Icon, { name: "chevron-down", size: 16 }), /* @__PURE__ */ import_react.default.createElement("select", { value, onChange: (e) => onChange && onChange(e.target.value) }, options.map((o) => /* @__PURE__ */ import_react.default.createElement("option", { key: o.value, value: o.value }, o.label))));
  }
  var TYPES = ["public", "nonprofit", "forprofit"];
  function CollegeMap({ schools = [], outlines, zoom, label, typeLabels = [], keyLabel, off, selected, onSelect, className }) {
    const svg = useRef(null);
    const phone = usePhone();
    const pin = phone ? 40 : 28, num = phone ? 50 : 33;
    const [over, setOver] = useState(null);
    if (!outlines) return null;
    const all = schools.map((s, i) => {
      var _a;
      return { ...s, n: i + 1, id: (_a = s.id) != null ? _a : s.name };
    }).filter((s) => s.x != null && s.y != null);
    const count = (s) => typeof s.grads === "number" ? s.grads : 0;
    const top = Math.max(1, ...all.map(count));
    const box = zoom && outlines.states[zoom];
    let view = [0, 0, 975, 610];
    if (box) {
      const w = Math.max((box[2] - box[0]) * 1.2, (box[3] - box[1]) * 1.2 * 975 / 610, 90), hgt = w * 610 / 975;
      view = [(box[0] + box[2] - w) / 2, (box[1] + box[3] - hgt) / 2, w, hgt];
    }
    const k = view[2] / 975;
    const r = (s) => (3 + 9 * Math.sqrt(count(s) / top)) * (box ? k * 1.5 : 1);
    const dots = [...all].sort((a, b) => count(b) - count(a) || a.n - b.n), pins = all.filter((s) => s.n <= 5);
    const lit = all.find((s) => s.id === (over != null ? over : selected));
    const near = (e) => {
      const el = svg.current;
      if (!el) return null;
      const b = el.getBoundingClientRect(), x = view[0] + (e.clientX - b.left) / b.width * view[2], y = view[1] + (e.clientY - b.top) / b.height * view[3];
      let best = null, d = 22 * view[2] / b.width;
      all.forEach((s) => {
        const far = Math.hypot(s.x - x, s.y - y) - r(s);
        if (far < d) {
          d = far;
          best = s;
        }
      });
      return best;
    };
    const pct = (s) => ({ left: `${(s.x - view[0]) / view[2] * 100}%`, top: `${(s.y - view[1]) / view[3] * 100}%` });
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-cmap", className) }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-cmap__box" }, /* @__PURE__ */ import_react.default.createElement(
      "svg",
      {
        ref: svg,
        viewBox: view.map((v) => +v.toFixed(1)).join(" "),
        role: "img",
        "aria-label": label,
        className: lit ? "has-lit" : void 0,
        onPointerMove: (e) => {
          if (e.pointerType === "mouse") {
            const s = near(e);
            setOver(s ? s.id : null);
          }
        },
        onPointerLeave: () => setOver(null),
        onClick: (e) => {
          const s = near(e);
          if (onSelect) onSelect(s ? s.id : null);
        }
      },
      /* @__PURE__ */ import_react.default.createElement("path", { className: "ct-cmap__land", d: outlines.nation }),
      /* @__PURE__ */ import_react.default.createElement("path", { className: "ct-cmap__lines", d: outlines.borders }),
      dots.map((s) => /* @__PURE__ */ import_react.default.createElement("circle", { key: s.id, cx: s.x, cy: s.y, r: r(s), className: cx("ct-cmap__dot", `is-${TYPES.includes(s.type) ? s.type : "public"}`), style: { strokeWidth: 1.2 * k } })),
      pins.map((s) => /* @__PURE__ */ import_react.default.createElement("g", { key: s.id, className: "ct-cmap__pin" }, /* @__PURE__ */ import_react.default.createElement("circle", { cx: s.x, cy: s.y, r: pin * k, style: { strokeWidth: 4 * k } }), /* @__PURE__ */ import_react.default.createElement("text", { x: s.x, y: s.y, dy: ".35em", textAnchor: "middle", style: { fontSize: num * k } }, s.n))),
      lit ? /* @__PURE__ */ import_react.default.createElement("circle", { cx: lit.x, cy: lit.y, r: Math.max(r(lit), lit.n <= 5 ? pin * k : 0) + 7 * k, className: "ct-cmap__ring", style: { strokeWidth: 5 * k } }) : null
    ), lit ? /* @__PURE__ */ import_react.default.createElement("span", { className: cx("ct-cmap__tip", parseFloat(pct(lit).left) > 65 ? "is-left" : parseFloat(pct(lit).left) < 35 && "is-right"), "aria-hidden": "true", style: pct(lit) }, lit.name) : null), typeLabels.length || keyLabel ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-cmap__key" }, typeLabels.map((t, i) => /* @__PURE__ */ import_react.default.createElement("span", { key: t }, /* @__PURE__ */ import_react.default.createElement("i", { className: `is-${TYPES[i]}` }), t)), keyLabel ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-cmap__size" }, keyLabel) : null) : null, off ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-cmap__off" }, off) : null);
  }
  function SchoolList({ schools = [], sort, state, near, filters = [], onClear, sortLabel = "Most graduates in this major", stateLabel = "All states", fold, open = false, moreLabel, onMore, message, note, status, map, children, className }) {
    const [more, setMore] = useState(false), [picked, setPicked] = useState(null), [over, setOver] = useState(null);
    const fid = useId(), list = useRef(null);
    const id = (s) => {
      var _a;
      return (_a = s.id) != null ? _a : s.name;
    };
    const folded = (s, i) => fold != null && !open && i >= fold && id(s) !== picked;
    useEffect(() => {
      const el = picked != null && list.current && list.current.querySelector(".is-picked");
      if (el) el.scrollIntoView({ block: "nearest", behavior: window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }, [picked]);
    const active = filters.some((f) => (f.on || []).length);
    const still = (label, value) => /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-toolbtn" }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-toolbtn__l" }, label), /* @__PURE__ */ import_react.default.createElement("b", null, value), /* @__PURE__ */ import_react.default.createElement(Icon, { name: "chevron-down", size: 16 }));
    const side = map ? /* @__PURE__ */ import_react.default.createElement(CollegeMap, { ...map, schools, selected: over != null ? over : picked, onSelect: setPicked }) : children;
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-schools", className) }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-schools__bar" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-schools__grp" }, sort ? /* @__PURE__ */ import_react.default.createElement(ToolMenu, { label: say("schools.sortBy"), ...sort }) : still(say("schools.sortBy"), sortLabel), state ? /* @__PURE__ */ import_react.default.createElement(ToolMenu, { label: say("schools.state"), ...state }) : still(say("schools.state"), stateLabel)), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-schools__grp" }, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-toolbtn", "aria-pressed": near ? !!near.on : void 0, onClick: near ? () => near.onChange && near.onChange(!near.on) : void 0 }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: "pin", size: 18 }), /* @__PURE__ */ import_react.default.createElement("b", null, say("schools.nearMe"))), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: cx("ct-toolbtn", active && "is-on"), "aria-expanded": filters.length ? more : void 0, "aria-controls": filters.length ? fid : void 0, onClick: () => setMore(!more) }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: "filters", size: 18 }), /* @__PURE__ */ import_react.default.createElement("b", null, say("schools.moreFilters")))), filters.length ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-schools__filters", id: fid, hidden: !more }, filters.map((f) => /* @__PURE__ */ import_react.default.createElement(ChipGroup, { key: f.label, label: f.label }, f.options.map((o) => /* @__PURE__ */ import_react.default.createElement(Chip, { key: o.value, selected: (f.on || []).includes(o.value), onClick: () => f.onChange && f.onChange(o.value) }, o.label.charAt(0).toUpperCase() + o.label.slice(1)))))) : null, onClear ? /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-textbtn ct-schools__clear", onClick: onClear }, say("common.clearFilters")) : null), /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-sr", role: "status" }, status), /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-schools__body", !side && "is-listonly", map && open && "is-long") }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-schools__col" }, message ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-schools__msg" }, message) : null, schools.length ? /* @__PURE__ */ import_react.default.createElement("ol", { className: "ct-schools__list", ref: list }, schools.map((s, i) => /* @__PURE__ */ import_react.default.createElement(
      "li",
      {
        key: id(s),
        className: cx(folded(s, i) && "is-folded", picked === id(s) && "is-picked") || void 0,
        ...map ? { onMouseEnter: () => setOver(id(s)), onMouseLeave: () => setOver(null), onFocus: () => setOver(id(s)), onBlur: () => setOver(null) } : null
      },
      /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-schools__num" }, i + 1),
      /* @__PURE__ */ import_react.default.createElement("div", null, s.href ? /* @__PURE__ */ import_react.default.createElement("a", { className: "ct-schools__name", href: s.href }, s.name) : /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-schools__name is-plain" }, s.name), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-schools__meta" }, s.place)),
      /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-schools__stat" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-schools__n" }, typeof s.grads === "number" ? s.grads.toLocaleString("en-US") : s.grads), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-schools__sm" }, say("schools.graduates", { number: s.grads }), s.admission || s.admitted ? /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("br", null), s.admission || say("schools.admitted", { rate: s.admitted })) : null))
    ))) : null, note ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-schools__note" }, note) : null, moreLabel ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-schools__more" }, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-btn ct-btn--secondary", "aria-expanded": fold != null ? open : void 0, onClick: onMore }, moreLabel)) : null), side ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-schools__map" }, side) : null));
  }
  function wrap2(name, max) {
    if (name.length <= max || name.indexOf(" ") < 0) return [name];
    const mid = name.length / 2;
    let best = -1;
    for (let i = 0; i < name.length; i++) if (name[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
    return [name.slice(0, best), name.slice(best + 1)];
  }
  var inText = (m) => m.inText || m.name;
  function wrapTo(name, max) {
    const lines = [];
    name.split(" ").forEach((w) => {
      const l = lines[lines.length - 1];
      if (l && (l + " " + w).length <= max) lines[lines.length - 1] = l + " " + w;
      else lines.push(w);
    });
    return lines;
  }
  function ringPlaces(r) {
    const side = [];
    for (let a = 0.26; a <= Math.PI - 0.26; a += 0.01) {
      const last = side[side.length - 1];
      if (last === void 0 || r * (Math.cos(last) - Math.cos(a)) >= 47 && 2 * r * Math.sin((a - last) / 2) >= 52) side.push(a);
    }
    return [...side, ...side.map((a) => 2 * Math.PI - a).reverse()].map((a) => a - Math.PI / 2);
  }
  function placeOnRing(list, r) {
    const places = ringPlaces(r), n = places.length, turn = 2 * Math.PI;
    const nodes = [...list].sort((a, b) => a.a - b.a);
    if (!nodes.length || nodes.length > n) return nodes;
    const at = (k) => places[(k % n + n) % n] + Math.floor(k / n) * turn;
    let best = null;
    for (let start = -n; start < n; start++) {
      let row = Array.from({ length: n }, (_, j) => ({ cost: j ? Infinity : (at(start) - nodes[0].a) ** 2, path: [start] }));
      for (let m = 1; m < nodes.length; m++) {
        let before = { cost: Infinity, path: [] };
        row = row.map((_, j) => {
          const now = before;
          if (row[j].cost < before.cost) before = row[j];
          return { cost: now.cost + (at(start + j) - nodes[m].a) ** 2, path: [...now.path, start + j] };
        });
      }
      row.forEach((x) => {
        if (!best || x.cost < best.cost) best = x;
      });
    }
    return nodes.map((o, m) => ({ ...o, a: at(best.path[m]) }));
  }
  function MajorMap({ center, level = 2, inner = [], outer = [], yourCode, selected: selProp, onSelect, onCenter, onBack, backLabel, legendOpen = false, layout, className }) {
    const phone = usePhone(layout, "(max-width: 860px)");
    const H1 = `h${level}`, H2 = `h${level + 1}`, H3 = `h${level + 2}`;
    const [own2, setOwn] = useState(null);
    useEffect(() => {
      setOwn(null);
    }, [center && center.name]);
    const [legend, setLegend] = useState(!!legendOpen);
    const sel = selProp !== void 0 ? selProp : own2;
    const pick = (n) => {
      setOwn(n);
      onSelect && onSelect(n);
    };
    const draw = useDrawIn();
    const lastCenter = useRef(center && center.name), moved = useRef(false);
    if (center && lastCenter.current !== center.name) {
      lastCenter.current = center.name;
      moved.current = true;
    }
    const W = 860, H = 620, R2 = 262;
    const cx0 = phone ? 160 : 430, cy0 = phone ? 250 : 312, R1 = 150, RX = phone ? 102 : R1, RY = phone ? 210 : R1;
    const ang = (i, n) => (-90 + 360 / n * i) * Math.PI / 180;
    const pos = (a, r) => [cx0 + r * Math.cos(a), cy0 + r * Math.sin(a)];
    const innerPts = inner.map((m, i) => {
      var _a;
      return { ...m, a: ang(i, inner.length), xy: [cx0 + RX * Math.cos(ang(i, inner.length)), cy0 + RY * Math.sin(ang(i, inner.length))], r: 11 + ((_a = m.size) != null ? _a : 0.6) * 7, i: i + 1 };
    });
    const kids = {};
    outer.forEach((o) => {
      (kids[o.parent] = kids[o.parent] || []).push(o);
    });
    const wanted = [];
    Object.keys(kids).forEach((pi) => {
      const p = innerPts[pi];
      if (p) kids[pi].forEach((o, k) => wanted.push({ ...o, a: p.a + (k - (kids[pi].length - 1) / 2) * 0.26, r: 6.5, from: p.xy, i: inner.length + 1 + Number(pi) }));
    });
    const outerPts = phone ? [] : placeOnRing(wanted, R2).map((o) => ({ ...o, xy: pos(o.a, R2) }));
    const centerR = 34;
    const all = [{ ...center, xy: [cx0, cy0], r: centerR, isCenter: true, i: 0 }, ...innerPts, ...outerPts];
    const cur = all.find((n) => n.name === sel) || all[0];
    const parentOf = (n) => n.from ? innerPts.find((p) => p.xy === n.from) : null;
    const onKey = (e) => {
      if (e.key === "Escape" && sel) {
        e.stopPropagation();
        pick(null);
      }
    };
    const C = (r, cls, dx = 0, dy = 0) => /* @__PURE__ */ import_react.default.createElement("circle", { cx: dx, cy: dy, r, className: cls, style: { r: `${r}px`, cx: `${dx}px`, cy: `${dy}px` } });
    const hit = (n) => n.from ? 26 : Math.max(n.r + 10, phone ? 22.5 : 30);
    const node = (n) => {
      const [x, y] = n.xy;
      const on = sel === n.name;
      const at = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      return (
        // The major in the middle is a button only while another major is selected: it goes back to the middle major.
        /* @__PURE__ */ import_react.default.createElement(
          "g",
          {
            key: n.name,
            className: cx("ct-mmap__node", n.isCenter && "is-center", n.isCenter && sel && "is-back", on && "is-sel"),
            transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`,
            style: { transform: at, "--i": n.i },
            tabIndex: n.isCenter && !sel ? void 0 : 0,
            role: n.isCenter && !sel ? void 0 : "button",
            "aria-label": n.isCenter ? sel ? say("map.backTo", { major: n.name }) : void 0 : n.guide || n.fit ? say(n.guide ? n.fit ? "map.hasGuideFit" : "map.hasGuide" : "map.isFit", { major: n.name }) : n.name,
            "aria-pressed": n.isCenter ? void 0 : on,
            onClick: () => pick(n.isCenter || on ? null : n.name),
            onKeyDown: (e) => {
              if ((!n.isCenter || sel) && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                pick(n.isCenter || on ? null : n.name);
              }
            }
          },
          /* @__PURE__ */ import_react.default.createElement("g", { className: "ct-mmap__pop" }, C(hit(n), "ct-mmap__hit"), n.fit ? C(n.r + 5, "ct-mmap__fit") : null, C(n.r + 4, "ct-mmap__ring"), C(n.r, "ct-mmap__dot"), n.guide ? C(3.6, "ct-mmap__gd", n.r * 0.72, -n.r * 0.72) : null)
        )
      );
    };
    const isLong = (n) => wrapTo(n.name, 14).length > 4;
    const phoneLines = (n) => wrapTo(n.name, isLong(n) ? 16 : 14);
    const isTall = (n) => n.i === 1 && phoneLines(n).length > 3;
    const lift = innerPts.some(isTall) ? 16 * phoneLines(innerPts[0]).length + 6 : 0;
    const phoneLabel = (n) => {
      const [x, y] = n.xy, lines = phoneLines(n);
      const half = Math.max(...lines.map((t) => t.length)) * (n.isCenter ? 4.4 : 4);
      const aside = isLong(n) ? 8 * Math.sign(Math.round(x - cx0)) : 0;
      const tx = Math.min(Math.max(x + aside, half + 2), 318 - half);
      const ty = isTall(n) ? y - n.r - 10 - 16 * (lines.length - 1) : y + n.r + (n.isCenter ? lines.length > 2 ? 64 : 50 : 18);
      return /* @__PURE__ */ import_react.default.createElement("text", { key: `l${center.name}|${n.name}`, x: tx, y: ty, textAnchor: "middle", className: cx("ct-mmap__lab", n.isCenter ? "is-center" : "is-inner"), style: { "--i": n.i } }, lines.map((t, i) => /* @__PURE__ */ import_react.default.createElement("tspan", { key: i, x: tx, dy: i ? 16 : 0 }, t)));
    };
    const last = innerPts.reduce((m, n) => Math.max(m, n.xy[1] + n.r + 18 + 16 * phoneLines(n).length), 0);
    const label = (n) => {
      if (phone) return phoneLabel(n);
      const [x, y] = n.xy;
      const cls = cx("ct-mmap__lab", n.isCenter && "is-center", !n.isCenter && !n.from && "is-inner", n.from && "is-outer");
      const st = { "--i": n.i };
      const k = `l${center.name}|${n.name}`;
      if (n.isCenter) return /* @__PURE__ */ import_react.default.createElement("text", { key: k, x, y: y + n.r + 50, textAnchor: "middle", className: cls, style: st }, n.name);
      if (n.from) {
        const c = Math.cos(n.a);
        const anchor = c > 0.25 ? "start" : c < -0.25 ? "end" : "middle";
        const dx = anchor === "start" ? 13 : anchor === "end" ? -13 : 0;
        const dy = anchor === "middle" ? Math.sin(n.a) > 0 ? 22 : -14 : 5;
        const two = wrap2(n.name, 16), room = (anchor === "start" ? W - x : x) - 13, lines2 = two.some((t) => t.length * 8 > room) ? wrapTo(n.name, 19) : two;
        const extra = (lines2.length - 1) * 16;
        const y0 = anchor === "middle" ? Math.sin(n.a) > 0 ? y + dy : y + dy - extra : y + dy - extra / 2;
        return /* @__PURE__ */ import_react.default.createElement("text", { key: k, x: x + dx, y: y0, textAnchor: anchor, className: cls, style: st }, lines2.map((t, i) => /* @__PURE__ */ import_react.default.createElement("tspan", { key: i, x: x + dx, dy: i ? "1.15em" : 0 }, t)));
      }
      const lines = wrap2(n.name, 16);
      return /* @__PURE__ */ import_react.default.createElement("text", { key: k, x, y: y + n.r + 18, textAnchor: "middle", className: cls, style: st }, lines.map((t, i) => /* @__PURE__ */ import_react.default.createElement("tspan", { key: i, x, dy: i ? "1.15em" : 0 }, t)));
    };
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ct-mmap", phone && "ct-mmap--phone", className), onKeyDown: onKey }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-mmap__bar" }, /* @__PURE__ */ import_react.default.createElement(H1, null, say("map.title", { major: inText(center) }))), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-mmap__box", ref: draw }, /* @__PURE__ */ import_react.default.createElement("svg", { onClick: (e) => {
      if (sel && !e.target.closest(".ct-mmap__node")) pick(null);
    }, viewBox: phone ? `0 ${10 - lift} 320 ${Math.ceil(last) + lift}` : `0 0 ${W} ${H}`, role: "group", "aria-label": say("map.label", { major: inText(center) }), "data-moved": moved.current ? "" : void 0 }, phone ? null : /* @__PURE__ */ import_react.default.createElement("circle", { cx: cx0, cy: cy0, r: R2, className: "ct-mmap__orbit" }), /* @__PURE__ */ import_react.default.createElement("ellipse", { cx: cx0, cy: cy0, rx: RX, ry: RY, className: "ct-mmap__orbit is-inner" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: cx0, cy: cy0, r: centerR + 30, className: "ct-mmap__halo" }), innerPts.map((n) => /* @__PURE__ */ import_react.default.createElement("line", { key: `e${center.name}|${n.name}`, x1: cx0, y1: cy0, x2: n.xy[0], y2: n.xy[1], pathLength: "1", style: { "--i": n.i }, className: cx("ct-mmap__edge is-inner", sel === n.name && "is-hot") })), outerPts.map((n) => /* @__PURE__ */ import_react.default.createElement("line", { key: `e${center.name}|${n.name}`, x1: n.from[0], y1: n.from[1], x2: n.xy[0], y2: n.xy[1], pathLength: "1", style: { "--i": n.i }, className: cx("ct-mmap__edge", sel === n.name && "is-hot") })), all.map(node), all.map(label)), /* @__PURE__ */ import_react.default.createElement(
      "button",
      {
        type: "button",
        className: "ct-mmap__reset",
        "aria-label": center.home === false && onBack && backLabel ? say("map.resetTo", { label: `${backLabel.charAt(0).toLowerCase()}${backLabel.slice(1)}` }) : void 0,
        onClick: () => {
          pick(null);
          if (center.home === false && onBack) onBack();
        }
      },
      /* @__PURE__ */ import_react.default.createElement(Icon, { name: "reset", size: 16 }),
      say("map.reset")
    ), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-mmap__legend" }, legend ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-mmap__legp", role: "group", "aria-label": say("map.legendLabel") }, /* @__PURE__ */ import_react.default.createElement("ul", null, /* @__PURE__ */ import_react.default.createElement("li", null, /* @__PURE__ */ import_react.default.createElement("i", { className: "ct-mmap__lk-size" }), say("map.legendSize")), /* @__PURE__ */ import_react.default.createElement("li", null, /* @__PURE__ */ import_react.default.createElement("i", { className: "ct-mmap__lk-guide" }), say("map.legendGuide")), phone ? null : /* @__PURE__ */ import_react.default.createElement("li", null, /* @__PURE__ */ import_react.default.createElement("i", { className: "ct-mmap__lk-outer" }), say("map.legendOuter")), yourCode ? /* @__PURE__ */ import_react.default.createElement("li", null, /* @__PURE__ */ import_react.default.createElement("i", { className: "ct-mmap__lk-fit" }), say("map.legendFit", { code: yourCode })) : null)) : null, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-mmap__legb", "aria-expanded": legend, onClick: () => setLegend(!legend) }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: "info", size: 16 }), say("map.legend"), /* @__PURE__ */ import_react.default.createElement(Icon, { name: legend ? "chevron-down" : "chevron-up", size: 16 })))), /* @__PURE__ */ import_react.default.createElement("aside", { className: "ct-mmap__side", "aria-live": "polite" }, cur.isCenter ? null : /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-mmap__x", "aria-label": say("map.close", { major: inText(center) }), onClick: () => pick(null) }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: "close", size: 18 })), /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-mmap__k" }, cur.isCenter ? center.home === false ? say("map.centeredOn") : say("map.thisMajor") : say("map.relatedTo", { major: inText(center) })), /* @__PURE__ */ import_react.default.createElement(H2, { className: "ct-mmap__nm" }, cur.name), cur.field ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-mmap__fld" }, cur.field) : null, cur.description ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-mmap__ds" }, cur.description) : null, !cur.isCenter && cur.why && cur.why.length ? /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement(H3, { className: "ct-mmap__rh" }, say("map.howRelates", { major: inText(center) })), /* @__PURE__ */ import_react.default.createElement("ul", { className: "ct-mmap__why" }, cur.why.map((w) => /* @__PURE__ */ import_react.default.createElement("li", { key: w }, w))), parentOf(cur) ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-mmap__via" }, say("map.through", { major: inText(parentOf(cur)) })) : null) : null, cur.code || cur.math ? /* @__PURE__ */ import_react.default.createElement("dl", { className: "ct-mmap__facts" }, cur.code ? /* @__PURE__ */ import_react.default.createElement("div", null, /* @__PURE__ */ import_react.default.createElement("dt", null, say("map.code")), /* @__PURE__ */ import_react.default.createElement("dd", null, cur.code)) : null, cur.math ? /* @__PURE__ */ import_react.default.createElement("div", null, /* @__PURE__ */ import_react.default.createElement("dt", null, say("map.math")), /* @__PURE__ */ import_react.default.createElement("dd", null, cur.math)) : null) : null, cur.isCenter && center.home !== false ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-mmap__hint" }, say("map.hint", { major: inText(center) })) : /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-mmap__acts" }, !cur.isCenter && onCenter ? /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "ct-btn ct-btn--secondary ct-btn--sm ct-btn--block", onClick: () => onCenter(cur.name) }, say("map.center")) : null, cur.href ? /* @__PURE__ */ import_react.default.createElement("a", { className: "ct-btn ct-btn--primary ct-btn--sm ct-btn--block", href: cur.href }, cur.guide ? say("map.read") : say("map.see")) : null), cur.isCenter && center.home === false ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-mmap__hint" }, say("map.hint", { major: inText(center) })) : null));
  }
  function AskPanel({ major, suggestions = [], onAsk, busy = false, busyText = "Looking through this guide…", className }) {
    const [q, setQ] = useState("");
    const send = (text) => {
      if (text.trim() && onAsk) onAsk(text.trim());
    };
    return /* @__PURE__ */ import_react.default.createElement("section", { className: cx("ct-ask", className), "aria-label": say("ask.title", { major }), "aria-busy": busy || void 0 }, /* @__PURE__ */ import_react.default.createElement("h2", null, say("ask.title", { major })), /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-ask__sub" }, say("ask.sub")), /* @__PURE__ */ import_react.default.createElement("form", { className: "ct-ask__form", onSubmit: (e) => {
      e.preventDefault();
      send(q);
    } }, /* @__PURE__ */ import_react.default.createElement("input", { type: "text", maxLength: 300, placeholder: say("ask.placeholder", { major }), "aria-label": say("ask.question"), value: q, onChange: (e) => setQ(e.target.value) }), /* @__PURE__ */ import_react.default.createElement("button", { type: "submit" }, say("ask.send"))), busy ? /* @__PURE__ */ import_react.default.createElement("p", { className: "ct-ask__busy", role: "status" }, busyText) : null, suggestions.length ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-ask__suggest" }, suggestions.map((s) => /* @__PURE__ */ import_react.default.createElement("button", { key: s, type: "button", onClick: () => {
      setQ(s);
      send(s);
    } }, s))) : null);
  }
  function SourceList({ sources = [], credits = [], open: openProp, onToggle, className }) {
    const [own2, setOwn] = useState(false);
    const open = openProp != null ? openProp : own2;
    const id = useId();
    return /* @__PURE__ */ import_react.default.createElement("section", { className: cx("ct-sources", className) }, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: cx("ct-sources__acc", open && "is-open"), "aria-expanded": open, "aria-controls": id, onClick: () => {
      setOwn(!open);
      onToggle && onToggle(!open);
    } }, /* @__PURE__ */ import_react.default.createElement("span", { className: "ct-sources__t" }, /* @__PURE__ */ import_react.default.createElement("h2", null, say("sources.title")), sources.length ? /* @__PURE__ */ import_react.default.createElement("span", null, sources.length) : null), /* @__PURE__ */ import_react.default.createElement(Icon, { name: "chevron-down", size: 22 })), /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-sources__still" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "ct-sources__t" }, /* @__PURE__ */ import_react.default.createElement("h2", null, say("sources.title")), sources.length ? /* @__PURE__ */ import_react.default.createElement("span", null, sources.length) : null)), /* @__PURE__ */ import_react.default.createElement("ol", { className: "ct-sources__list", id, hidden: !open }, sources.map((s, i) => /* @__PURE__ */ import_react.default.createElement("li", { key: i, id: `source-${i + 1}` }, /* @__PURE__ */ import_react.default.createElement("a", { href: s.href }, s.title), s.org ? ` (${s.org})` : ""))), credits.length ? /* @__PURE__ */ import_react.default.createElement("ul", { className: "ct-sources__list ct-sources__credits", hidden: !open }, credits.map((c, i) => /* @__PURE__ */ import_react.default.createElement("li", { key: i }, /* @__PURE__ */ import_react.default.createElement(PhotoCredit, { ...c })))) : null);
  }

  // src/index.jsx
  window.Carotte = { ...carotte_exports };
})();
