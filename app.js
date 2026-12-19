const { useState, useEffect, useContext, createContext } = React;
const tables = "chiffres_cles categories_usage familles langues auteurs_top prets_mois prets_jour prets_jour_semaine durees durees_tranches exemplaires exemplaires_distribution series catalogue anomalies anomalies_par_categorie journal_nettoyage".split(
  " "
);
async function charger() {
  if (location.protocol === "file:")
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "hors-ligne.js";
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  const data = {};
  await Promise.all(
    tables.map(async (name) => {
      const rows = window.tablesCSV ? d3.csvParse(window.tablesCSV[name]) : await d3.csv("data/" + name + ".csv", { cache: "no-store" });
      data[name] = rows;
    })
  );
  for (const r of data.catalogue) {
    r.t = normaliser(r.title);
    r.a = normaliser(r.author + " " + r.auteur_reference);
  }
  return data;
}
function normaliser(s) {
  return String(s).normalize("NFKC").replace(/[\u0610-\u061A\u064B-\u065F\u0670\u0640]/gu, "").replace(/[أإآٱ]/g, "\u0627").replace(/[ىئ]/g, "\u064A").replace(/ة/g, "\u0647").replace(/ؤ/g, "\u0648").replace(/[^\p{L}\p{N}_\s]/gu, " ").trim().replace(/\s+/g, " ").toLowerCase();
}
const pages = ["\u0627\u0644\u0645\u0644\u062E\u0635", "\u0627\u0644\u0631\u0635\u064A\u062F", "\u0627\u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645", "\u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A \u0639\u0628\u0631 \u0627\u0644\u0632\u0645\u0646", "\u0627\u0644\u0631\u0641\u0648\u0641", "\u0627\u0644\u0641\u0647\u0631\u0633", "\u0627\u0644\u062C\u0648\u062F\u0629"];
const links = ["summary", "collection", "usage", "loans", "shelves", "catalogue", "quality"];
const colours = {
  \u0623\u062F\u0628: "#285e8c",
  "\u0639\u0644\u0648\u0645 \u0634\u0631\u0639\u064A\u0629": "#3a9a7e",
  "\u0639\u0644\u0648\u0645 \u0625\u0646\u0633\u0627\u0646\u064A\u0629 \u0648\u0627\u062C\u062A\u0645\u0627\u0639\u064A\u0629": "#c27c2c",
  "\u062A\u0646\u0645\u064A\u0629 \u0628\u0634\u0631\u064A\u0629": "#a63d50",
  "\u0643\u062A\u0628 \u0628\u0644\u063A\u0627\u062A \u0623\u062C\u0646\u0628\u064A\u0629": "#8e78bf",
  "\u0645\u0631\u0627\u062C\u0639 \u0648\u0645\u062A\u0646\u0648\u0639\u0627\u062A": "#8a96a3"
};
const heat = ["#eef4f7", "#bfd7e3", "#6f9bb3", "#284a5d", "#0f2a38"];
const ink = "#284a5d", sky = "#bfd7e3", alertColour = "#b91c1c";
const n = (v, d = 0) => Number(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }).replaceAll(",", "\xA0");
const pct = (x) => n(100 * x, 1) + "%";
const sum = (rows, k) => d3.sum(rows, (r) => +r[k]);
const desc = (rows, k) => [...rows].sort((a, b) => b[k] - a[k]);
const ctx = createContext(null);
const base = {
  cat: "",
  family: "",
  language: "",
  query: "",
  author: "",
  reason: "",
  offset: 0,
  issuePage: 0,
  hover: "",
  year: "2026",
  day: "",
  month: "",
  duration: ""
};
const current = () => Math.max(0, links.indexOf(location.hash.slice(1)));
function App({ data }) {
  const [s, set] = useState({ ...base, page: current() });
  function patch(update) {
    set((old) => ({ ...old, ...update }));
  }
  function select(cat) {
    patch({ cat: cat === s.cat ? "" : cat, family: "", offset: 0, issuePage: 0, hover: "" });
  }
  useEffect(() => {
    function change() {
      patch({ page: current(), hover: "" });
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const k = Object.fromEntries(
    data.chiffres_cles.map((r) => [r.indicateur, r.indicateur === "date_donnees" ? r.valeur : +r.valeur])
  );
  const cats = data.categories_usage;
  const Page = [Summary, Collection, Usage, Loans, Shelves, Catalogue, Quality][s.page];
  const chosen = cats.find((r) => r.categorie_ar === s.cat);
  return /* @__PURE__ */ React.createElement(ctx.Provider, { value: { s, patch, select, data, k, cats } }, /* @__PURE__ */ React.createElement("header", null, /* @__PURE__ */ React.createElement("div", { className: "wrap top" }, /* @__PURE__ */ React.createElement("a", { className: "logo", href: "#summary", "aria-label": "\u0645\u0643\u062A\u0628\u0629 \u0627\u0642\u0631\u0623 \u0645\u0639\u064A" }, (window.logoLocal || location.protocol !== "file:") && /* @__PURE__ */ React.createElement(
    "img",
    {
      src: window.logoLocal || "https://iqraama3i.org/logo.png",
      alt: "\u0627\u0642\u0631\u0623 \u0645\u0639\u064A",
      hidden: true,
      onLoad: (e) => {
        e.target.hidden = false;
        e.target.nextElementSibling.hidden = true;
      }
    }
  ), /* @__PURE__ */ React.createElement("strong", null, "\u0627\u0642\u0631\u0623 \u0645\u0639\u064A")), /* @__PURE__ */ React.createElement("nav", { "aria-label": "\u0635\u0641\u062D\u0627\u062A \u0644\u0648\u062D\u0629 \u0627\u0644\u0645\u062A\u0627\u0628\u0639\u0629" }, pages.map((p, i) => /* @__PURE__ */ React.createElement("a", { href: "#" + links[i], key: p, "aria-current": i === s.page ? "page" : void 0 }, p))), /* @__PURE__ */ React.createElement("a", { className: "btn quick", href: "#catalogue" }, /* @__PURE__ */ React.createElement(
    "svg",
    {
      "aria-hidden": "true",
      width: "19",
      height: "19",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "2"
    },
    /* @__PURE__ */ React.createElement("circle", { cx: "14", cy: "10", r: "7" }),
    /* @__PURE__ */ React.createElement("path", { d: "M9 15L3 21" })
  ), " ", "\u0627\u0628\u062D\u062B \u0639\u0646 \u0643\u062A\u0627\u0628"))), /* @__PURE__ */ React.createElement("main", { className: "wrap" }, /* @__PURE__ */ React.createElement("div", { className: "heading" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "eyebrow" }, "\u0645\u0643\u062A\u0628\u0629 \u0627\u0642\u0631\u0623 \u0645\u0639\u064A\u3000/\u3000\u0646\u0648\u0627\u0643\u0634\u0648\u0637"), /* @__PURE__ */ React.createElement("h1", null, [
    "\u0627\u0644\u0645\u0643\u062A\u0628\u0629 \u0641\u064A \u0623\u0631\u0642\u0627\u0645",
    "\u0645\u0627\u0630\u0627 \u0646\u0645\u0644\u0643 \u0639\u0644\u0649 \u0627\u0644\u0631\u0641\u0648\u0641\u061F",
    "\u0623\u064A\u0651 \u0627\u0644\u0623\u0642\u0633\u0627\u0645 \u0646\u064F\u0639\u0632\u0651\u0632 \u0623\u0648\u0644\u064B\u0627\u061F",
    "\u0645\u062A\u0649 \u062A\u0643\u062B\u0631 \u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A \u0648\u0643\u0645 \u062A\u062F\u0648\u0645\u061F",
    "\u0645\u0627 \u0627\u0644\u0630\u064A \u0646\u062D\u062A\u0627\u062C \u0625\u0644\u0649 \u0627\u0633\u062A\u0643\u0645\u0627\u0644\u0647\u061F",
    "\u0627\u0644\u0628\u062D\u062B \u0641\u064A \u0627\u0644\u0641\u0647\u0631\u0633",
    "\u0645\u0627 \u0627\u0644\u0628\u0637\u0627\u0642\u0627\u062A \u0627\u0644\u062A\u064A \u062A\u062D\u062A\u0627\u062C \u0625\u0644\u0649 \u0645\u0631\u0627\u062C\u0639\u0629\u061F"
  ][s.page])), /* @__PURE__ */ React.createElement("span", { className: "date" }, "\u0645\u0646 \u064A\u0646\u0627\u064A\u0631 2024 \u062D\u062A\u0649 17 \u0623\u0643\u062A\u0648\u0628\u0631 2026")), chosen && /* @__PURE__ */ React.createElement("div", { className: "selection" }, /* @__PURE__ */ React.createElement("b", null, "\u0627\u0644\u0642\u0633\u0645 \u0627\u0644\u0645\u062D\u062F\u062F \xB7 ", s.cat), /* @__PURE__ */ React.createElement("span", null, n(chosen.livres), " \u0631\u0642\u0645 \u062A\u0635\u0646\u064A\u0641 \xB7 ", n(chosen.prets), " \u0625\u0639\u0627\u0631\u0629"), /* @__PURE__ */ React.createElement("span", null, "\u064A\u064F\u0631\u0634\u0651\u062D \u0627\u0644\u0642\u0648\u0627\u0626\u0645 \u0648\u064A\u064F\u0628\u0631\u0632 \u0627\u0644\u0642\u0633\u0645 \u0641\u064A \u0627\u0644\u0645\u0642\u0627\u0631\u0646\u0627\u062A. \u0627\u0644\u0625\u062C\u0645\u0627\u0644\u064A\u0627\u062A \u0644\u0644\u0645\u0643\u062A\u0628\u0629."), /* @__PURE__ */ React.createElement("button", { onClick: () => select(s.cat) }, "\u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u062A\u062D\u062F\u064A\u062F \xD7")), /* @__PURE__ */ React.createElement(Page, null)), /* @__PURE__ */ React.createElement("footer", { className: "wrap" }, /* @__PURE__ */ React.createElement("span", null, "\u0627\u0644\u0645\u0635\u062F\u0631 \xB7 \u0645\u0643\u062A\u0628\u0629 \u0627\u0642\u0631\u0623 \u0645\u0639\u064A\u060C \u0646\u0648\u0627\u0643\u0634\u0648\u0637\u3000 \xB7\u3000", /* @__PURE__ */ React.createElement("bdi", null, "CC BY 4.0"), "\u3000 \xB7\u3000\u0622\u062E\u0631 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0625\u0639\u0627\u0631\u0629", " ", /* @__PURE__ */ React.createElement("bdi", null, k.date_donnees)), /* @__PURE__ */ React.createElement("bdi", null, "Mouhamedou Yahya Cheikh Med Vall \xB7 Ahmedou Bemba")));
}
function Panel({ title, note, children, cls = "" }) {
  return /* @__PURE__ */ React.createElement("section", { className: "panel " + cls }, /* @__PURE__ */ React.createElement("h2", null, title), note && /* @__PURE__ */ React.createElement("p", { className: "note" }, note), children);
}
function Category({ name, children, action, cls = "" }) {
  const { s, select, patch } = useContext(ctx);
  return /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "category " + cls + (s.hover === name ? " preview" : ""),
      "aria-pressed": s.cat === name,
      onPointerEnter: () => patch({ hover: name }),
      onPointerLeave: () => patch({ hover: "" }),
      onClick: () => action ? action() : select(name)
    },
    children || name
  );
}
function Pager({ count, start, field, size = 20 }) {
  const { patch } = useContext(ctx);
  if (count <= size) return null;
  return /* @__PURE__ */ React.createElement("div", { className: "pager" }, /* @__PURE__ */ React.createElement("button", { disabled: !start, onClick: () => patch({ [field]: start - size }) }, "\u0627\u0644\u0633\u0627\u0628\u0642"), /* @__PURE__ */ React.createElement("bdi", null, n(start + 1), " \u2013 ", n(Math.min(count, start + size)), " / ", n(count)), /* @__PURE__ */ React.createElement("button", { disabled: start + size >= count, onClick: () => patch({ [field]: start + size }) }, "\u0627\u0644\u062A\u0627\u0644\u064A"));
}
function Select({ label, items, value, change }) {
  return /* @__PURE__ */ React.createElement("label", null, label, /* @__PURE__ */ React.createElement("select", { value, onChange: (e) => change(e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "" }, "\u0627\u0644\u0643\u0644"), items.map((x) => /* @__PURE__ */ React.createElement("option", { key: x }, x))));
}
function GridTable({ heads, rows, cls = "" }) {
  if (!rows.length)
    return /* @__PURE__ */ React.createElement("p", { role: "status", className: "empty" }, "\u0644\u0627 \u062A\u0648\u062C\u062F \u0646\u062A\u0627\u0626\u062C \u0645\u0637\u0627\u0628\u0642\u0629. \u062C\u0631\u0651\u0628 \u0625\u0632\u0627\u0644\u0629 \u0623\u062D\u062F \u0627\u0644\u0645\u0631\u0634\u062D\u0627\u062A.");
  return /* @__PURE__ */ React.createElement("table", { className: "records " + cls }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, heads.map((h) => /* @__PURE__ */ React.createElement("th", { key: h }, h)))), /* @__PURE__ */ React.createElement("tbody", null, rows.map((row, i) => /* @__PURE__ */ React.createElement("tr", { key: i }, row.map((c, j) => /* @__PURE__ */ React.createElement("td", { key: j, "data-label": heads[j] }, /* @__PURE__ */ React.createElement("div", null, c || "\u2014")))))));
}
function Bars({
  rows,
  label,
  value,
  format = (x) => n(x),
  colour,
  category,
  detail,
  reference,
  active = 0,
  action
}) {
  const max = d3.max(rows, value) || 1;
  return /* @__PURE__ */ React.createElement("div", { className: "bars" }, rows.map((r, i) => {
    const v = value(r), name = label(r);
    const line = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { className: "barLabel" }, name, detail && /* @__PURE__ */ React.createElement("small", null, detail(r))), /* @__PURE__ */ React.createElement("span", { className: "track" }, /* @__PURE__ */ React.createElement(
      "i",
      {
        style: {
          width: v / max * 100 + "%",
          background: colour ? colour(r) : i === active ? ink : sky
        }
      }
    ), reference != null && /* @__PURE__ */ React.createElement("em", { style: { right: reference / max * 100 + "%" } })), /* @__PURE__ */ React.createElement("bdi", null, format(v, r)));
    return category ? /* @__PURE__ */ React.createElement(Category, { key: i, name: r.categorie_ar, cls: "bar" }, line) : action ? /* @__PURE__ */ React.createElement("button", { key: i, className: "bar", onClick: () => action(r) }, line) : /* @__PURE__ */ React.createElement("div", { key: i, className: "bar" }, line);
  }));
}
function Limits() {
  const { data, k } = useContext(ctx), m = k.prets_total_mois, c = k.prets_total_categories, d = sum(data.durees, "prets");
  return /* @__PURE__ */ React.createElement("div", { className: "limits" }, /* @__PURE__ */ React.createElement("h3", null, "\u0644\u0645\u0627\u0630\u0627 \u062A\u062E\u062A\u0644\u0641 \u0627\u0644\u0645\u062C\u0627\u0645\u064A\u0639\u061F"), /* @__PURE__ */ React.createElement("p", null, "\u064A\u0633\u062C\u0644 \u0643\u0644 \u0645\u0646 \u0627\u0644\u062C\u062F\u0648\u0644 \u0627\u0644\u0634\u0647\u0631\u064A \u0648\u0627\u0644\u062C\u062F\u0648\u0644 \u0627\u0644\u064A\u0648\u0645\u064A ", n(m), " \u0625\u0639\u0627\u0631\u0629. \u064A\u0642\u0644\u0651 \u0645\u062C\u0645\u0648\u0639 \u0627\u0644\u0623\u0642\u0633\u0627\u0645 (", n(c), ") \u0628\u0645\u0642\u062F\u0627\u0631 ", n(m - c), "\u060C \u0641\u0642\u062F \u062A\u063A\u064A\u0628 \u0641\u0626\u0629 \u0628\u0639\u0636 \u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A. \u0646\u0639\u0631\u0641 \u0645\u062F\u0629 ", n(d), " \u0625\u0639\u0627\u0631\u0629\u060C \u0623\u064A \u0623\u0642\u0644 \u0645\u0646 \u0627\u0644\u0645\u062C\u0645\u0648\u0639 \u0627\u0644\u0634\u0647\u0631\u064A \u0628\u0640 ", n(m - d), "\u060C \u0648\u0631\u0628\u0645\u0627 \u0644\u0645 \u062A\u064F\u0633\u062C\u0651\u0644 \u0628\u0639\u0636 \u0627\u0644\u0625\u0631\u062C\u0627\u0639\u0627\u062A. \u0627\u0644\u0641\u0627\u0631\u0642 \u0628\u064A\u0646 \u0627\u0644\u0623\u0642\u0633\u0627\u0645 \u0648\u0627\u0644\u0645\u062F\u062F ", n(c - d), " \u0625\u0639\u0627\u0631\u0629. \u0644\u0627 \u064A\u0648\u062C\u062F \u0645\u0639\u0631\u0651\u0641 \u0645\u0634\u062A\u0631\u0643 \u0644\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u062A\u062F\u0627\u062E\u0644 \u0623\u0648 \u0627\u0644\u0633\u0628\u0628."), /* @__PURE__ */ React.createElement("p", null, "\u0644\u0627 \u0645\u0639\u0644\u0648\u0645\u0627\u062A \u0639\u0646 \u0627\u0644\u0645\u0633\u062A\u0639\u064A\u0631\u064A\u0646 \u0623\u0648 \u0639\u062F\u062F \u0627\u0644\u0632\u064A\u0627\u0631\u0627\u062A. \u0646\u0639\u0631\u0641 \u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A \u062D\u0633\u0628 \u0627\u0644\u0642\u0633\u0645 \u0641\u0642\u0637\u060C \u0648\u0644\u0627 \u0646\u0639\u0631\u0641\u0647\u0627 \u062D\u0633\u0628 \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0623\u0648 \u0627\u0644\u0645\u0624\u0644\u0641."));
}
function Summary() {
  const { k, data, cats } = useContext(ctx);
  const months = data.prets_mois, best = desc(cats, "prets_par_livre")[0], novel = cats.find((r) => r.categorie_fr === "Romans");
  const a = k.prets_mois_2026, b = k.prets_mois_2025;
  const x = d3.scaleLinear([0, months.length - 1], [690, 10]), y = d3.scaleLinear([0, d3.max(months, (r) => +r.prets)], [162, 14]);
  const line = d3.line().x((r, i) => x(i)).y((r) => y(+r.prets));
  const peak = d3.maxIndex(months, (r) => +r.prets), last = months.length - 1;
  const stats = [
    ["\u0646\u0633\u062E\u0629 \u0645\u0633\u062C\u0651\u0644\u0629", n(k.exemplaires), "\u0645\u0648\u0632\u0651\u0639\u0629 \u0639\u0644\u0649 " + n(k.categories) + " \u0642\u0633\u0645\u064B\u0627", 1],
    ["\u0639\u0646\u0648\u0627\u0646 \u0645\u062E\u062A\u0644\u0641", n(k.titres), "\u0628\u0639\u062F \u062A\u0648\u062D\u064A\u062F \u0627\u0644\u0643\u062A\u0627\u0628\u0629 \u0648\u062F\u0645\u062C \u0627\u0644\u0623\u062C\u0632\u0627\u0621", 4],
    ["\u0645\u0624\u0644\u0641", n(k.auteurs), "\u0628\u0639\u062F \u062A\u062C\u0645\u064A\u0639 \u0635\u064A\u063A \u0627\u0644\u0623\u0633\u0645\u0627\u0621", 1],
    ["\u0625\u0639\u0627\u0631\u0629", n(k.prets_total_mois), "\u0645\u0646 \u064A\u0646\u0627\u064A\u0631 2024 \u062D\u0633\u0628 \u0627\u0644\u0623\u0634\u0647\u0631", 3],
    [
      "\u0627\u0644\u0645\u0639\u062F\u0644 \u0627\u0644\u0634\u0647\u0631\u064A \u0641\u064A 2026",
      n(a, 1),
      /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("bdi", null, a >= b ? "\u2191" : "\u2193", " ", pct(Math.abs(a / b - 1))), " ", "\u0645\u0642\u0627\u0628\u0644 ", n(b, 1), " \u0641\u064A 2025"),
      3
    ],
    [
      "\u0628\u0637\u0627\u0642\u0629 \u062A\u062D\u062A\u0627\u062C \u0645\u0631\u0627\u062C\u0639\u0629",
      n(k.fiches_a_verifier),
      pct(k.fiches_a_verifier / k.exemplaires) + " \u0645\u0646 \u0627\u0644\u0641\u0647\u0631\u0633",
      6
    ]
  ];
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "stats" }, stats.map(([label, val, note, page], i) => /* @__PURE__ */ React.createElement("a", { className: "stat", key: label, href: "#" + links[page] }, /* @__PURE__ */ React.createElement("span", null, label), /* @__PURE__ */ React.createElement("strong", { className: i === 5 ? "alert" : "" }, val), /* @__PURE__ */ React.createElement("small", null, note)))), /* @__PURE__ */ React.createElement("div", { className: "split home" }, /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: "\u0627\u0644\u0645\u062A\u0648\u0633\u0637 \u0627\u0644\u0634\u0647\u0631\u064A " + (a > b ? "\u0627\u0631\u062A\u0641\u0639" : "\u0627\u0646\u062E\u0641\u0636") + " \u0645\u0646 " + n(b, 1) + " \u0625\u0644\u0649 " + n(a, 1) + " \u0625\u0639\u0627\u0631\u0629",
      note: "\u0625\u0639\u0627\u0631\u0627\u062A \u0643\u0644 \u0634\u0647\u0631 \u0645\u0646 \u0627\u0644\u064A\u0645\u064A\u0646 \u0625\u0644\u0649 \u0627\u0644\u064A\u0633\u0627\u0631. \u0633\u0646\u0629 2026 \u063A\u064A\u0631 \u0645\u0643\u062A\u0645\u0644\u0629."
    },
    /* @__PURE__ */ React.createElement("div", { className: "spark" }, /* @__PURE__ */ React.createElement(
      "svg",
      {
        role: "img",
        "aria-label": "\u0623\u0639\u0644\u0649 \u0642\u064A\u0645\u0629 \u0634\u0647\u0631\u064A\u0629 " + months[peak].prets + " \u0641\u064A " + months[peak].mois_ar + " " + months[peak].annee,
        viewBox: "0 0 700 175"
      },
      months.map((r, i) => /* @__PURE__ */ React.createElement(
        "line",
        {
          key: i,
          x1: x(i),
          x2: x(i),
          y1: y(+r.prets),
          y2: "162",
          stroke: i === last ? alertColour : sky,
          strokeWidth: "8",
          opacity: ".55"
        },
        /* @__PURE__ */ React.createElement("title", null, r.mois, " \xB7 ", r.prets)
      )),
      /* @__PURE__ */ React.createElement(
        "path",
        {
          d: line(months.slice(0, -1)),
          fill: "none",
          stroke: ink,
          strokeWidth: "3.5",
          strokeLinejoin: "round"
        }
      ),
      [peak, last].map((i) => /* @__PURE__ */ React.createElement(
        "circle",
        {
          key: i,
          cx: x(i),
          cy: y(+months[i].prets),
          r: "6",
          fill: i === last ? alertColour : ink
        }
      ))
    )),
    /* @__PURE__ */ React.createElement("div", { className: "between" }, /* @__PURE__ */ React.createElement("b", null, "\u0627\u0644\u0630\u0631\u0648\u0629 \xB7 ", months[peak].mois_ar, " ", months[peak].annee, " \xB7 ", months[peak].prets), /* @__PURE__ */ React.createElement("b", { className: "alert" }, "\u0623\u0643\u062A\u0648\u0628\u0631 2026 \xB7 ", months[last].prets, " \u062D\u062A\u0649 \u064A\u0648\u0645 17 \u0641\u0642\u0637")),
    /* @__PURE__ */ React.createElement("p", { className: "note" }, "\u0646\u0642\u0633\u0645 \u0625\u0639\u0627\u0631\u0627\u062A 2026 \u0639\u0644\u0649 9 \u0623\u0634\u0647\u0631 \u064817 \u064A\u0648\u0645\u064B\u0627 \u0645\u0646 \u0623\u0635\u0644 31. \u0643\u0627\u0646 \u0627\u0644\u0645\u062A\u0648\u0633\u0637 ", n(k.prets_mois_2024, 1), " \u0641\u064A 2024."),
    /* @__PURE__ */ React.createElement("a", { href: "#loans", className: "more" }, "\u062A\u0641\u0627\u0635\u064A\u0644 \u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A \u0648\u0627\u0644\u0645\u062F\u062F \u2190")
  ), /* @__PURE__ */ React.createElement(Panel, { title: "\u0623\u064A\u0646 \u0646\u0628\u062F\u0623\u061F", cls: "insights" }, /* @__PURE__ */ React.createElement("a", { href: "#usage" }, /* @__PURE__ */ React.createElement("b", null, "\u0623\u0648\u0644\u0648\u064A\u0629 \u0627\u0644\u0634\u0631\u0627\u0621"), /* @__PURE__ */ React.createElement("span", null, "\u064A\u062A\u0635\u062F\u0631 \u0642\u0633\u0645 ", best.categorie_ar, " \u0628\u0645\u0639\u062F\u0644 ", n(best.prets_par_livre, 2), " \u0625\u0639\u0627\u0631\u0629 \u0644\u0643\u0644 \u0643\u062A\u0627\u0628 \u0645\u0642\u0627\u0628\u0644", " ", n(k.prets_par_livre, 2), " \u0644\u0644\u0645\u0643\u062A\u0628\u0629.")), novel && /* @__PURE__ */ React.createElement("a", { href: "#collection" }, /* @__PURE__ */ React.createElement("b", null, "\u0627\u0644\u0637\u0644\u0628 \u0639\u0644\u0649 \u0627\u0644\u0631\u0648\u0627\u064A\u0627\u062A"), /* @__PURE__ */ React.createElement("span", null, "\u062A\u0645\u062B\u0644 \u0627\u0644\u0631\u0648\u0627\u064A\u0627\u062A ", pct(novel.part_fonds), " \u0645\u0646 \u0627\u0644\u0631\u0635\u064A\u062F \u0648\u062A\u062D\u0635\u0644 \u0639\u0644\u0649 ", pct(novel.part_prets), " \u0645\u0646 \u0625\u0639\u0627\u0631\u0627\u062A \u0627\u0644\u0623\u0642\u0633\u0627\u0645.")), /* @__PURE__ */ React.createElement("a", { href: "#shelves" }, /* @__PURE__ */ React.createElement("b", null, "\u0642\u0628\u0644 \u0642\u0628\u0648\u0644 \u0627\u0644\u062A\u0628\u0631\u0639\u0627\u062A"), /* @__PURE__ */ React.createElement("span", null, "\u062A\u0638\u0647\u0631 \u0641\u062C\u0648\u0627\u062A \u0641\u064A \u062A\u0631\u0642\u064A\u0645 ", n(k.series_incompletes), " \u0633\u0644\u0633\u0644\u0629\u060C \u0628\u064A\u0646\u0645\u0627 \u064A\u062A\u0648\u0641\u0631", " ", n(k.titres_3_exemplaires_plus), " \u0639\u0646\u0648\u0627\u0646\u064B\u0627 \u0628\u062B\u0644\u0627\u062B \u0646\u0633\u062E \u0623\u0648 \u0623\u0643\u062B\u0631.")))), /* @__PURE__ */ React.createElement(Limits, null));
}
function Collection() {
  const { data, cats } = useContext(ctx), bySize = desc(cats, "livres"), f = data.familles, a = data.auteurs_top.slice(0, 15), l = data.langues;
  return /* @__PURE__ */ React.createElement("div", { className: "split collection" }, /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: "\u064A\u062A\u0635\u062F\u0631 \u0642\u0633\u0645 " + bySize[0].categorie_ar + " \u0628\u0640 " + n(bySize[0].livres) + " \u0643\u062A\u0627\u0628\u064B\u0627",
      note: "\u0646\u0639\u062F\u0651 " + n(sum(cats, "livres")) + " \u0631\u0642\u0645 \u062A\u0635\u0646\u064A\u0641 \u0645\u062E\u062A\u0644\u0641\u064B\u0627 \u0641\u064A \u0627\u0644\u0623\u0642\u0633\u0627\u0645. \u0642\u062F \u064A\u062A\u0643\u0631\u0631 \u0627\u0644\u0631\u0642\u0645 \u0639\u0644\u0649 \u0623\u0643\u062B\u0631 \u0645\u0646 \u0628\u0637\u0627\u0642\u0629. \u0627\u062E\u062A\u0631 \u0642\u0633\u0645\u064B\u0627 \u0644\u062A\u062A\u0628\u0651\u0639\u0647."
    },
    /* @__PURE__ */ React.createElement(
      Bars,
      {
        rows: bySize,
        label: (r) => r.categorie_ar,
        detail: (r) => r.famille_ar,
        value: (r) => +r.livres,
        colour: (r) => colours[r.famille_ar],
        category: true
      }
    )
  ), /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: f[0].famille_ar + " \u0623\u0643\u0628\u0631 \u0645\u062C\u0645\u0648\u0639\u0629 \u0628\u062D\u0635\u0629 " + pct(f[0].part_fonds),
      note: "\u0639\u062F\u062F \u0627\u0644\u0643\u062A\u0628 \u0641\u064A \u0643\u0644 \u0645\u062C\u0645\u0648\u0639\u0629 \u062D\u0633\u0628 \u0623\u0631\u0642\u0627\u0645 \u0627\u0644\u062A\u0635\u0646\u064A\u0641"
    },
    /* @__PURE__ */ React.createElement(
      Bars,
      {
        rows: f,
        label: (r) => r.famille_ar,
        value: (r) => +r.livres,
        colour: (r) => colours[r.famille_ar]
      }
    )
  ), /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: pct(l[0].part) + " \u0645\u0646 \u0627\u0644\u0646\u0633\u062E \u0628\u0627\u0644\u0644\u063A\u0629 " + l[0].langue_ar,
      note: "\u062A\u0642\u062F\u064A\u0631 \u0645\u0646 \u062D\u0631\u0648\u0641 \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0648\u0631\u0642\u0645 \u0627\u0644\u062A\u0635\u0646\u064A\u0641"
    },
    /* @__PURE__ */ React.createElement(
      Bars,
      {
        rows: l,
        label: (r) => r.langue_ar,
        value: (r) => +r.livres,
        format: (v, r) => n(v) + " \xB7 " + pct(r.part)
      }
    )
  ), /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: a[0]?.auteur_reference + " \u0641\u064A \u0627\u0644\u0635\u062F\u0627\u0631\u0629 \u0628\u0640 " + a[0]?.titres + " \u0639\u0646\u0648\u0627\u0646\u064B\u0627",
      note: "\u0623\u0643\u062B\u0631 15 \u0645\u0624\u0644\u0641\u064B\u0627 \u062D\u0636\u0648\u0631\u064B\u0627 \u0628\u0639\u062F \u062A\u062C\u0645\u064A\u0639 \u0635\u064A\u063A \u0627\u0644\u0627\u0633\u0645 \u0648\u0627\u0633\u062A\u0628\u0639\u0627\u062F \u0627\u0644\u0628\u0637\u0627\u0642\u0627\u062A \u0642\u064A\u062F \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629."
    },
    /* @__PURE__ */ React.createElement(Bars, { rows: a, label: (r) => r.auteur_reference, value: (r) => +r.titres }),
    /* @__PURE__ */ React.createElement("details", null, /* @__PURE__ */ React.createElement("summary", null, "\u0635\u064A\u063A \u0627\u0644\u0623\u0633\u0645\u0627\u0621 \u0627\u0644\u0645\u062C\u0645\u0651\u0639\u0629"), a.filter((r) => r.ecritures.includes("|")).map((r) => /* @__PURE__ */ React.createElement("p", { key: r.auteur_reference }, /* @__PURE__ */ React.createElement("b", null, r.auteur_reference), " \xB7 ", r.ecritures)))
  )));
}
function Matrix() {
  const { s, k, cats, select, patch } = useContext(ctx);
  const x = d3.scaleLog().domain([
    Math.min(
      15,
      d3.min(cats, (r) => +r.livres)
    ),
    Math.max(
      1400,
      d3.max(cats, (r) => +r.livres)
    )
  ]).range([930, 40]);
  const max = Math.max(1.7, d3.max(cats, (r) => +r.prets_par_livre) + 0.24);
  const y = d3.scaleLinear([0, max], [526, 20]), mx = x(100), my = y(k.prets_par_livre);
  const labels = {
    "\xE0 renforcer": "\u064A\u0633\u062A\u062D\u0642 \u0627\u0644\u062A\u0639\u0632\u064A\u0632",
    pilier: "\u0631\u0643\u064A\u0632\u0629",
    "\xE0 r\xE9\xE9valuer": "\u064A\u062D\u062A\u0627\u062C \u0645\u0631\u0627\u062C\u0639\u0629",
    niche: "\u0642\u0633\u0645 \u0635\u063A\u064A\u0631 \u0642\u0644\u064A\u0644 \u0627\u0644\u0625\u0639\u0627\u0631\u0629"
  };
  cats.forEach((r) => labels[r.quadrant] = r.quadrant_ar);
  const pts = cats.map((r, i) => ({ r, i, px: x(r.livres), py: y(r.prets_par_livre) }));
  const placed = [];
  for (const p of pts) {
    outer: for (let radius = 19; radius <= 250; radius += 6) {
      for (let j = 0; j < 16; j++) {
        const a = j * Math.PI / 8, tx = p.px + radius * Math.cos(a), ty = p.py + radius * Math.sin(a);
        if (tx < 52 || tx > 919 || ty < 35 || ty > 517 || Math.abs(ty - my - 20) < 20) continue;
        if (pts.some((q) => Math.hypot(q.px - tx, q.py - ty) < 18) || placed.some((q) => Math.hypot(q.tx - tx, q.ty - ty) < 26))
          continue;
        Object.assign(p, { tx, ty });
        placed.push(p);
        break outer;
      }
    }
  }
  return /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: cats.filter((r) => r.quadrant === "\xE0 renforcer").length + " \u0645\u0646 \u0627\u0644\u0623\u0642\u0633\u0627\u0645 \u0627\u0644\u0635\u063A\u064A\u0631\u0629 \u062A\u062A\u062C\u0627\u0648\u0632 \u0645\u062A\u0648\u0633\u0637 \u0627\u0644\u0645\u0643\u062A\u0628\u0629",
      note: "\u0645\u0635\u0641\u0648\u0641\u0629 \u0627\u0644\u0642\u0631\u0627\u0631 \xB7 \u0627\u0644\u0645\u062D\u0648\u0631 \u0627\u0644\u0623\u0641\u0642\u064A \u0644\u0648\u063A\u0627\u0631\u064A\u062A\u0645\u064A \u0648\u064A\u0632\u062F\u0627\u062F \u0646\u062D\u0648 \u0627\u0644\u064A\u0633\u0627\u0631. \u0627\u0644\u062E\u0637\u0627\u0646 \u0639\u0646\u062F 100 \u0643\u062A\u0627\u0628 \u0648\u0645\u062A\u0648\u0633\u0637 \u0627\u0644\u0625\u0639\u0627\u0631\u0629 \u0644\u0643\u0644 \u0643\u062A\u0627\u0628. \u0644\u0643\u0644 \u0646\u0642\u0637\u0629 \u0631\u0642\u0645 \u0641\u064A \u0627\u0644\u0642\u0627\u0626\u0645\u0629."
    },
    /* @__PURE__ */ React.createElement("div", { className: "scroll", tabIndex: "0", "aria-label": "\u0627\u0644\u0645\u0635\u0641\u0648\u0641\u0629\u060C \u0645\u0631\u0651\u0631 \u0623\u0641\u0642\u064A\u064B\u0627 \u0644\u0639\u0631\u0636\u0647\u0627 \u0643\u0627\u0645\u0644\u0629" }, /* @__PURE__ */ React.createElement(
      "svg",
      {
        className: "chart matrix",
        viewBox: "0 0 1000 585",
        role: "group",
        "aria-label": "\u0639\u062F\u062F \u0627\u0644\u0643\u062A\u0628 \u0645\u0642\u0627\u0628\u0644 \u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A \u0644\u0643\u0644 \u0643\u062A\u0627\u0628"
      },
      /* @__PURE__ */ React.createElement("rect", { x: "40", y: "20", width: "890", height: "506", fill: "#fafbfc" }),
      /* @__PURE__ */ React.createElement("rect", { x: mx, y: "20", width: 930 - mx, height: my - 20, fill: "#eef4f7" }),
      /* @__PURE__ */ React.createElement("rect", { x: "40", y: my, width: mx - 40, height: 526 - my, fill: "#f0f3f5" }),
      [0, 0.25, 0.5, k.prets_par_livre, 1, 1.25, 1.5].map((v) => /* @__PURE__ */ React.createElement("g", { key: v }, /* @__PURE__ */ React.createElement(
        "line",
        {
          x1: "40",
          x2: "930",
          y1: y(v),
          y2: y(v),
          stroke: v === k.prets_par_livre ? ink : "#dde5eb",
          strokeDasharray: v === k.prets_par_livre ? "6 4" : void 0
        }
      ), /* @__PURE__ */ React.createElement("text", { x: "965", y: y(v) + 5 }, n(v, 2)))),
      [20, 50, 100, 200, 500, 1e3].map((v) => /* @__PURE__ */ React.createElement("g", { key: v }, /* @__PURE__ */ React.createElement(
        "line",
        {
          x1: x(v),
          x2: x(v),
          y1: "20",
          y2: "528",
          stroke: v === 100 ? ink : "#dde5eb",
          strokeDasharray: "6 4"
        }
      ), /* @__PURE__ */ React.createElement("text", { x: x(v), y: "550" }, n(v)))),
      /* @__PURE__ */ React.createElement("text", { x: "485", y: "575" }, "\u0639\u062F\u062F \u0627\u0644\u0643\u062A\u0628 \u0641\u064A \u0627\u0644\u0642\u0633\u0645"),
      /* @__PURE__ */ React.createElement("text", { x: "865", y: "15" }, "\u0625\u0639\u0627\u0631\u0629 \u0644\u0643\u0644 \u0643\u062A\u0627\u0628"),
      Object.keys(labels).map((q, i) => /* @__PURE__ */ React.createElement(
        "text",
        {
          className: "quad",
          key: q,
          x: i === 0 || i === 3 ? (930 + mx) / 2 : (40 + mx) / 2,
          y: i < 2 ? 48 : my + 25
        },
        labels[q]
      )),
      pts.map(({ r, i, px, py, tx, ty }) => {
        const c = r.categorie_ar, active = [s.cat, s.hover].includes(c);
        return /* @__PURE__ */ React.createElement(
          "g",
          {
            key: c,
            role: "button",
            tabIndex: "0",
            "aria-label": c + " " + r.quadrant_ar,
            "aria-pressed": s.cat === c,
            onClick: () => select(c),
            onKeyDown: (e) => {
              if (["Enter", " "].includes(e.key)) {
                e.preventDefault();
                select(c);
              }
            },
            onMouseEnter: () => patch({ hover: c }),
            onMouseLeave: () => patch({ hover: "" })
          },
          /* @__PURE__ */ React.createElement("title", null, c + " \xB7 " + r.livres + " \xB7 " + r.prets_par_livre),
          /* @__PURE__ */ React.createElement("line", { x1: px, y1: py, x2: tx, y2: ty, stroke: ink }),
          /* @__PURE__ */ React.createElement(
            "circle",
            {
              cx: px,
              cy: py,
              r: active ? 8 : 5,
              fill: colours[r.famille_ar],
              stroke: active ? ink : "white"
            }
          ),
          /* @__PURE__ */ React.createElement("circle", { cx: tx, cy: ty, r: "12", fill: active ? ink : "white", stroke: ink }),
          /* @__PURE__ */ React.createElement("text", { x: tx, y: ty + 5, fill: active ? "white" : ink }, i + 1)
        );
      })
    )),
    /* @__PURE__ */ React.createElement("div", { className: "key" }, cats.map((r, i) => /* @__PURE__ */ React.createElement(Category, { key: r.classe, name: r.categorie_ar }, /* @__PURE__ */ React.createElement("b", { style: { borderInlineStart: "5px solid " + colours[r.famille_ar] } }, i + 1, " \xB7 ", r.categorie_ar), /* @__PURE__ */ React.createElement("small", null, r.famille_ar, " \xB7 ", r.quadrant_ar), /* @__PURE__ */ React.createElement("small", null, n(r.livres), " \u0643\u062A\u0627\u0628\u064B\u0627 \xB7 ", n(r.prets_par_livre, 2), " \u0625\u0639\u0627\u0631\u0629 \u0644\u0643\u0644 \u0643\u062A\u0627\u0628"))))
  );
}
function Usage() {
  const { cats, k, data } = useContext(ctx), rate = desc(cats, "prets_par_livre"), gaps = desc(cats, "ecart_points");
  const small = rate.filter((r) => r.quadrant === "\xE0 renforcer").slice(0, 3);
  const add = [...small, ...gaps.filter((r) => r.quadrant === "pilier")].slice(0, 3);
  const review = rate.filter((r) => r.quadrant === "\xE0 r\xE9\xE9valuer").reverse().slice(0, 3);
  const top = desc(cats, "prets").slice(0, 8), years = [2024, 2025, 2026], scale = d3.max(top, (r) => d3.max(years, (y) => +r["prets_mois_" + y]));
  const high = d3.max(cats, (r) => Math.max(r.part_fonds, r.part_prets));
  return /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: "\u0627\u0644\u0623\u0648\u0644\u0648\u064A\u0629 \u0644\u0642\u0633\u0645 " + add[0]?.categorie_ar + " \xB7 " + n(add[0]?.prets_par_livre, 2) + " \u0625\u0639\u0627\u0631\u0629 \u0644\u0643\u0644 \u0643\u062A\u0627\u0628",
      note: "\u0627\u0644\u062A\u0648\u0635\u064A\u0627\u062A \u0645\u0628\u0646\u064A\u0629 \u0639\u0644\u0649 " + n(k.prets_total_categories) + " \u0625\u0639\u0627\u0631\u0629 \u0645\u0635\u0646\u0641\u0629 \u0648" + n(sum(cats, "livres")) + " \u0631\u0642\u0645 \u062A\u0635\u0646\u064A\u0641. \u0627\u0644\u0645\u062A\u0648\u0633\u0637 " + n(k.prets_par_livre, 2) + " \u0625\u0639\u0627\u0631\u0629 \u0644\u0643\u0644 \u0643\u062A\u0627\u0628."
    },
    /* @__PURE__ */ React.createElement("div", { className: "split recs" }, [add, review].map((list, i) => /* @__PURE__ */ React.createElement("div", { key: i }, /* @__PURE__ */ React.createElement("h3", null, i ? "\u0644\u0646\u0631\u0627\u062C\u0639 \u0627\u0644\u0639\u0631\u0636 \u0642\u0628\u0644 \u0634\u0631\u0627\u0621 \u0627\u0644\u0645\u0632\u064A\u062F" : "\u0644\u0646\u0637\u0644\u0628 \u0639\u0646\u0627\u0648\u064A\u0646 \u0625\u0636\u0627\u0641\u064A\u0629"), /* @__PURE__ */ React.createElement("p", { className: "note" }, i ? "\u0623\u0642\u0644 \u0627\u0644\u0645\u0639\u062F\u0644\u0627\u062A \u0628\u064A\u0646 \u0627\u0644\u0623\u0642\u0633\u0627\u0645 \u0627\u0644\u062A\u064A \u062A\u0636\u0645 100 \u0643\u062A\u0627\u0628 \u0641\u0623\u0643\u062B\u0631. \u0627\u0641\u062D\u0635\u0648\u0627 \u0633\u0647\u0648\u0644\u0629 \u0627\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u064A\u0647\u0627 \u0642\u0628\u0644 \u0633\u062D\u0628 \u0623\u064A \u0643\u062A\u0627\u0628." : "\u0646\u0628\u062F\u0623 \u0628\u0627\u0644\u0623\u0642\u0633\u0627\u0645 \u0627\u0644\u0635\u063A\u064A\u0631\u0629 \u0641\u0648\u0642 \u0627\u0644\u0645\u062A\u0648\u0633\u0637\u060C \u062B\u0645 \u0628\u0623\u0643\u0628\u0631 \u0641\u0627\u0626\u0636 \u0641\u064A \u062D\u0635\u0629 \u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A \u0628\u064A\u0646 \u0627\u0644\u0631\u0643\u0627\u0626\u0632."), list.map((r) => /* @__PURE__ */ React.createElement(Category, { key: r.classe, name: r.categorie_ar }, /* @__PURE__ */ React.createElement("b", null, r.categorie_ar), /* @__PURE__ */ React.createElement("span", null, n(r.prets), " \u0625\u0639\u0627\u0631\u0629 \u0644\u0640 ", n(r.livres), " \u0643\u062A\u0627\u0628\u064B\u0627 \xB7 ", n(r.prets_par_livre, 2), " \u0644\u0643\u0644 \u0643\u062A\u0627\u0628"), /* @__PURE__ */ React.createElement("small", null, r.quadrant === "pilier" ? "\u062D\u0635\u0629 \u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A \u062A\u0641\u0648\u0642 \u062D\u0635\u0629 \u0627\u0644\u0631\u0635\u064A\u062F \u0628\u0640 " + n(r.ecart_points, 1) + " \u0646\u0642\u0637\u0629 \u0645\u0626\u0648\u064A\u0629" : r.quadrant_ar)))))),
    /* @__PURE__ */ React.createElement("details", null, /* @__PURE__ */ React.createElement("summary", null, "\u062F\u0644\u064A\u0644 \u0627\u0644\u062A\u0628\u0631\u0639\u0627\u062A \u0644\u0644\u0623\u0642\u0633\u0627\u0645 \u0627\u0644\u0645\u0642\u062A\u0631\u062D\u0629"), add.map((r) => {
      const authors = d3.rollups(
        data.catalogue.filter(
          (t) => t.categorie_ar === r.categorie_ar && t.auteur_reference && t.a_verifier === "False"
        ),
        (v) => v.length,
        (t) => t.auteur_reference
      ).sort((a, b) => b[1] - a[1]).slice(0, 3);
      const missing = data.series.filter((t) => t.categorie_ar === r.categorie_ar && +t.nb_manquants);
      return /* @__PURE__ */ React.createElement("div", { key: r.classe }, /* @__PURE__ */ React.createElement("h3", null, r.categorie_ar), /* @__PURE__ */ React.createElement("p", null, "\u0645\u0624\u0644\u0641\u0648\u0646 \u062D\u0627\u0636\u0631\u0648\u0646 \u0641\u064A \u0627\u0644\u0631\u0641\u0648\u0641 \u062D\u0633\u0628 \u0639\u062F\u062F \u0627\u0644\u0646\u0633\u062E\u060C \u062F\u0648\u0646 \u0628\u064A\u0627\u0646\u0627\u062A \u0639\u0646 \u0634\u0639\u0628\u064A\u0629 \u0627\u0644\u0645\u0624\u0644\u0641 \xB7", " ", authors.map(([a, v]) => a + " (" + v + ")").join("\u060C ")), /* @__PURE__ */ React.createElement("p", null, missing.length ? "\u0627\u0644\u0623\u062C\u0632\u0627\u0621 \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629 \xB7 " + missing.map((t) => t.titre_oeuvre + " (" + t.volumes_manquants + ")").join("\u060C ") : "\u0644\u0627 \u062A\u0638\u0647\u0631 \u0623\u062C\u0632\u0627\u0621 \u0645\u0641\u0642\u0648\u062F\u0629 \u0641\u064A \u0627\u0644\u0642\u0627\u0626\u0645\u0629."));
    }))
  ), /* @__PURE__ */ React.createElement("div", { className: "split" }, /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: "\u0623\u0643\u0628\u0631 \u0641\u0627\u0631\u0642 \u0644\u0635\u0627\u0644\u062D " + gaps[0].categorie_ar + " \xB7 " + n(gaps[0].ecart_points, 1) + " \u0646\u0642\u0637\u0629",
      note: "\u062D\u0635\u0629 \u0643\u0644 \u0642\u0633\u0645 \u0645\u0646 \u0627\u0644\u0631\u0635\u064A\u062F \u0648\u0645\u0646 \u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A \u0627\u0644\u0645\u0635\u0646\u0641\u0629\u060C \u0628\u062A\u0631\u062A\u064A\u0628 \u0627\u0644\u0641\u0627\u0631\u0642."
    },
    /* @__PURE__ */ React.createElement("div", { className: "pair head" }, /* @__PURE__ */ React.createElement("b", null, "\u0627\u0644\u0642\u0633\u0645"), /* @__PURE__ */ React.createElement("b", null, "\u0627\u0644\u0631\u0635\u064A\u062F \u062B\u0645 \u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A"), /* @__PURE__ */ React.createElement("b", null, "\u0627\u0644\u0646\u0633\u0628")),
    gaps.map((r) => /* @__PURE__ */ React.createElement(Category, { cls: "pair", name: r.categorie_ar, key: r.classe }, /* @__PURE__ */ React.createElement("span", null, r.categorie_ar), /* @__PURE__ */ React.createElement("span", null, ["part_fonds", "part_prets"].map((v, i) => /* @__PURE__ */ React.createElement("i", { key: v, style: { width: r[v] / high * 100 + "%", background: i ? ink : sky } }))), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("bdi", null, pct(r.part_fonds)), /* @__PURE__ */ React.createElement("bdi", null, pct(r.part_prets)))))
  ), /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: rate.filter((r) => +r.prets_par_livre < 0.1).length + " \u0623\u0642\u0633\u0627\u0645 \u062A\u0633\u062C\u0651\u0644 \u0623\u0642\u0644 \u0645\u0646 0.10 \u0625\u0639\u0627\u0631\u0629 \u0644\u0643\u0644 \u0643\u062A\u0627\u0628",
      note: "\u0627\u0644\u062E\u0637 \u0627\u0644\u0639\u0645\u0648\u062F\u064A \u064A\u0645\u062B\u0644 \u0645\u062A\u0648\u0633\u0637 \u0627\u0644\u0645\u0643\u062A\u0628\u0629 \xB7 " + n(k.prets_par_livre, 2) + " \u0625\u0639\u0627\u0631\u0629 \u0644\u0643\u0644 \u0643\u062A\u0627\u0628. \u0642\u0633\u0645 \u0628\u0644\u0627 \u0625\u0639\u0627\u0631\u0627\u062A \xB7 " + rate.filter((r) => !+r.prets).map((r) => r.categorie_ar).join("\u060C ")
    },
    /* @__PURE__ */ React.createElement("div", { className: "pair head" }, /* @__PURE__ */ React.createElement("b", null, "\u0627\u0644\u0642\u0633\u0645"), /* @__PURE__ */ React.createElement("b", null, "\u0625\u0639\u0627\u0631\u0627\u062A \u0644\u0643\u0644 \u0643\u062A\u0627\u0628"), /* @__PURE__ */ React.createElement("b", null, "\u0627\u0644\u0645\u0639\u062F\u0644")),
    /* @__PURE__ */ React.createElement("div", { className: "rates" }, /* @__PURE__ */ React.createElement(
      Bars,
      {
        rows: rate,
        label: (r) => r.categorie_ar,
        value: (r) => +r.prets_par_livre,
        format: (v) => n(v, 2),
        category: true,
        reference: k.prets_par_livre
      }
    ))
  )), /* @__PURE__ */ React.createElement(Matrix, null), /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: "\u064A\u062A\u0635\u062F\u0631 \u0642\u0633\u0645 " + top[0].categorie_ar + " \u0627\u0644\u0623\u0642\u0633\u0627\u0645 \u0627\u0644\u062B\u0645\u0627\u0646\u064A\u0629 \u0627\u0644\u0623\u0643\u062B\u0631 \u0625\u0639\u0627\u0631\u0629",
      note: "\u0645\u062A\u0648\u0633\u0637 \u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A \u0634\u0647\u0631\u064A\u064B\u0627 \u0644\u0643\u0644 \u0633\u0646\u0629\u060C \u0628\u0645\u0642\u064A\u0627\u0633 \u0645\u0648\u062D\u0651\u062F. \u064A\u0646\u062A\u0647\u064A \u0639\u0627\u0645 2026 \u0641\u064A 17 \u0623\u0643\u062A\u0648\u0628\u0631 \u0648\u062A\u064F\u062D\u0633\u0628 \u062D\u0635\u062A\u0647 \u0645\u0646 \u0627\u0644\u0634\u0647\u0631."
    },
    /* @__PURE__ */ React.createElement("div", { className: "multiples" }, top.map((r) => /* @__PURE__ */ React.createElement("div", { key: r.classe }, /* @__PURE__ */ React.createElement(Category, { name: r.categorie_ar }), years.map((y) => /* @__PURE__ */ React.createElement("div", { className: "trend", key: y }, /* @__PURE__ */ React.createElement("span", null, y, y === 2026 ? " *" : ""), /* @__PURE__ */ React.createElement(
      "i",
      {
        style: {
          width: r["prets_mois_" + y] / scale * 100 + "%",
          background: y === 2026 ? ink : sky
        }
      }
    ), /* @__PURE__ */ React.createElement("bdi", null, n(r["prets_mois_" + y], 2)))))))
  ));
}
function Chart({ rows, type }) {
  const { s, patch } = useContext(ctx), duration = type === "duration", season = type === "season";
  const xs = d3.scaleBand(d3.range(season ? 12 : rows.length), [944, 20]).padding(duration ? 0.09 : 0.22);
  const y = d3.scaleLinear([0, d3.max(rows, (r) => +r.prets)], [242, 32]).nice();
  const peak = d3.maxIndex(rows, (r) => +r.prets);
  const low = d3.minIndex(rows, (r) => r.mois_incomplet === "True" ? Infinity : +r.prets);
  const mid = (i) => xs(i) + xs.bandwidth() / 2;
  const selected = rows.find((r) => duration ? r.jours === s.duration : r.mois === s.month);
  const describe = (r) => duration ? (r.jours === "91" ? "91 \u064A\u0648\u0645\u064B\u0627 \u0641\u0623\u0643\u062B\u0631" : r.jours + " \u064A\u0648\u0645\u064B\u0627") + " \xB7 " + r.prets + " \u0625\u0639\u0627\u0631\u0629" : r.mois_ar + " " + r.annee + " \xB7 " + r.prets + " \u0625\u0639\u0627\u0631\u0629" + (r.mois_incomplet === "True" ? " \u062D\u062A\u0649 17 \u0623\u0643\u062A\u0648\u0628\u0631 \u0641\u0642\u0637" : "") + " \xB7 \u0627\u0644\u0645\u062A\u0648\u0633\u0637 " + n(r.moyenne_3_mois, 1);
  const years = ["2024", "2025", "2026"], styles = ["7 4", "2 4", "none"];
  const choose = (r) => patch(duration ? { duration: r.jours } : { month: r.mois });
  const line = d3.line().x((r, i) => mid(i)).y((r) => y(r.moyenne_3_mois));
  return /* @__PURE__ */ React.createElement(React.Fragment, null, season && /* @__PURE__ */ React.createElement("div", { className: "legend" }, years.map((a, i) => /* @__PURE__ */ React.createElement("span", { key: a }, /* @__PURE__ */ React.createElement("svg", { width: "42", height: "10" }, /* @__PURE__ */ React.createElement(
    "line",
    {
      x1: "0",
      x2: "42",
      y1: "5",
      y2: "5",
      stroke: [ink, "#54798e", "#020817"][i],
      strokeDasharray: styles[i],
      strokeWidth: "3"
    }
  )), " ", a, i === 2 ? " \u062D\u062A\u0649 17 \u0623\u0643\u062A\u0648\u0628\u0631" : ""))), /* @__PURE__ */ React.createElement("div", { className: "scroll", tabIndex: "0", "aria-label": "\u0645\u0631\u0651\u0631 \u0627\u0644\u0631\u0633\u0645 \u0623\u0641\u0642\u064A\u064B\u0627 \u0644\u0631\u0624\u064A\u0629 \u0628\u0627\u0642\u064A \u0627\u0644\u0642\u064A\u0645" }, /* @__PURE__ */ React.createElement(
    "svg",
    {
      className: "chart",
      viewBox: "0 0 1000 290",
      role: "img",
      "aria-label": duration ? "\u062A\u0648\u0632\u064A\u0639 \u0645\u062F\u062F \u0627\u0644\u0625\u0639\u0627\u0631\u0629 \u0628\u0627\u0644\u0623\u064A\u0627\u0645" : "\u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A \u0627\u0644\u0634\u0647\u0631\u064A\u0629"
    },
    y.ticks(5).map((v) => /* @__PURE__ */ React.createElement("g", { key: v }, /* @__PURE__ */ React.createElement("line", { x1: "20", x2: "944", y1: y(v), y2: y(v), stroke: "#e2e8f0" }), /* @__PURE__ */ React.createElement("text", { x: "972", y: y(v) + 5 }, v))),
    (season ? rows.slice(0, 12) : rows).map((r, i) => {
      const label = season ? r.mois_ar : duration ? i % 10 === 0 && i < 90 || i === 7 || i === 14 ? i : i === 91 ? "91+" : "" : i % 3 === 0 ? r.mois : "";
      return /* @__PURE__ */ React.createElement("text", { key: i, x: mid(i), y: "269", direction: "ltr" }, label);
    }),
    season ? years.map((a, j) => {
      const series = rows.filter((r) => r.annee === a);
      const colour = [ink, "#54798e", "#020817"][j];
      return /* @__PURE__ */ React.createElement("g", { key: a }, /* @__PURE__ */ React.createElement(
        "path",
        {
          d: d3.line().x((r) => mid(+r.mois_num - 1)).y((r) => y(r.prets))(series.filter((r) => r.mois_incomplet !== "True")),
          fill: "none",
          stroke: colour,
          strokeWidth: "3",
          strokeDasharray: styles[j]
        }
      ), series.map((r, i) => /* @__PURE__ */ React.createElement(
        "circle",
        {
          key: i,
          cx: mid(i),
          cy: y(r.prets),
          r: r.mois_incomplet === "True" ? 6 : 4,
          fill: r.mois_incomplet === "True" ? alertColour : colour,
          onClick: () => choose(r)
        },
        /* @__PURE__ */ React.createElement("title", null, describe(r))
      )));
    }) : /* @__PURE__ */ React.createElement(React.Fragment, null, rows.map((r, i) => /* @__PURE__ */ React.createElement("g", { key: i, onClick: () => choose(r) }, /* @__PURE__ */ React.createElement(
      "rect",
      {
        x: xs(i),
        y: y(r.prets),
        width: xs.bandwidth(),
        height: 242 - y(r.prets),
        fill: r.mois_incomplet === "True" ? alertColour : i === peak ? ink : sky,
        stroke: duration && i === 91 ? ink : "none",
        strokeWidth: "2"
      }
    ), (duration ? [7, 14, 91] : [peak, low, rows.length - 1]).includes(i) && /* @__PURE__ */ React.createElement(
      "text",
      {
        x: mid(i),
        y: y(duration ? +r.prets : Math.max(+r.prets, +r.moyenne_3_mois)) - 17,
        fontWeight: "700"
      },
      r.prets
    ), /* @__PURE__ */ React.createElement("rect", { x: xs(i), y: "20", width: xs.bandwidth(), height: "222", fill: "transparent" }, /* @__PURE__ */ React.createElement("title", null, describe(r))))), !duration && /* @__PURE__ */ React.createElement("path", { d: line(rows), stroke: ink, strokeWidth: "3", fill: "none", pointerEvents: "none" }))
  )), selected && /* @__PURE__ */ React.createElement("p", { role: "status" }, describe(selected)), !season && /* @__PURE__ */ React.createElement("details", null, /* @__PURE__ */ React.createElement("summary", null, duration ? "\u0639\u062F\u062F \u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A \u0644\u0643\u0644 \u0645\u062F\u0629" : "\u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0627\u0644\u0634\u0647\u0631\u064A\u0629 \u0648\u0627\u0644\u0645\u062A\u0648\u0633\u0637 \u0627\u0644\u0645\u062A\u062D\u0631\u0643"), /* @__PURE__ */ React.createElement("div", { className: "values" }, rows.map((r, i) => /* @__PURE__ */ React.createElement("span", { key: i }, describe(r))))));
}
function Calendar() {
  const { s, patch, data } = useContext(ctx), days = data.prets_jour.filter((r) => r.annee === s.year);
  const off = +data.prets_jour_semaine.find((r) => r.jour_ar === days[0].jour_ar).ordre;
  const thresholds = [0, 1, 3, 6, 10];
  const active = days.find((r) => r.date === s.day);
  return /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: n(days.filter((r) => +r.prets === 0).length) + " \u064A\u0648\u0645\u064B\u0627 \u0628\u0644\u0627 \u0625\u0639\u0627\u0631\u0629 \u0641\u064A \u0627\u0644\u0641\u062A\u0631\u0629 \u0627\u0644\u0645\u0633\u062C\u0644\u0629 \u0645\u0646 " + s.year,
      note: "\u0643\u0644 \u0639\u0645\u0648\u062F \u0623\u0633\u0628\u0648\u0639 \u064A\u0628\u062F\u0623 \u0628\u0627\u0644\u0633\u0628\u062A. \u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0623\u0639\u0644\u0649 \u0627\u0644\u062A\u0642\u0648\u064A\u0645 \u0644\u0644\u0623\u0634\u0647\u0631. \u0627\u0644\u062E\u0627\u0646\u0627\u062A \u0627\u0644\u0628\u064A\u0636\u0627\u0621 \u062E\u0627\u0631\u062C \u0627\u0644\u0641\u062A\u0631\u0629. \u0627\u062E\u062A\u0631 \u064A\u0648\u0645\u064B\u0627 \u0644\u0645\u0639\u0631\u0641\u0629 \u0627\u0644\u0639\u062F\u062F."
    },
    /* @__PURE__ */ React.createElement("div", { className: "between" }, /* @__PURE__ */ React.createElement("div", { className: "tabs" }, ["2024", "2025", "2026"].map((a) => /* @__PURE__ */ React.createElement("button", { key: a, "aria-pressed": s.year === a, onClick: () => patch({ year: a, day: "" }) }, a))), /* @__PURE__ */ React.createElement("div", { className: "legend" }, ["0", "1\u20132", "3\u20135", "6\u20139", "10+"].map((t, i) => /* @__PURE__ */ React.createElement("span", { key: t }, /* @__PURE__ */ React.createElement("i", { style: { background: heat[i] } }), /* @__PURE__ */ React.createElement("bdi", null, t)))), /* @__PURE__ */ React.createElement("span", { role: "status" }, active ? /* @__PURE__ */ React.createElement(React.Fragment, null, active.jour_ar, " ", /* @__PURE__ */ React.createElement("bdi", null, active.date), " \xB7 ", active.prets, " \u0625\u0639\u0627\u0631\u0629") : "\u0639\u062F\u062F \u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A \u0627\u0644\u064A\u0648\u0645\u064A\u0629")),
    /* @__PURE__ */ React.createElement("div", { className: "scroll", tabIndex: "0", "aria-label": "\u062A\u0642\u0648\u064A\u0645 \u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A" }, /* @__PURE__ */ React.createElement(
      "div",
      {
        className: "calendar",
        style: { gridTemplateColumns: "72px repeat(" + Math.ceil((days.length + off) / 7) + ", 1fr)" }
      },
      data.prets_jour_semaine.map((r, i) => /* @__PURE__ */ React.createElement("span", { key: i, style: { gridRow: i + 2, gridColumn: 1 } }, r.jour_ar)),
      days.map((r, i) => {
        const col = 2 + Math.floor((i + off) / 7), level = d3.bisectRight(thresholds, +r.prets) - 1, desc2 = r.date + " \xB7 " + r.prets + " \u0625\u0639\u0627\u0631\u0629";
        return /* @__PURE__ */ React.createElement(React.Fragment, { key: r.date }, r.date.endsWith("-01") && /* @__PURE__ */ React.createElement("b", { style: { gridRow: 1, gridColumn: col } }, +r.date.slice(5, 7)), /* @__PURE__ */ React.createElement(
          "button",
          {
            style: { gridRow: 2 + (i + off) % 7, gridColumn: col, background: heat[level] },
            title: desc2,
            "aria-label": desc2,
            "aria-pressed": s.day === r.date,
            onClick: () => patch({ day: r.date }),
            onFocus: () => patch({ day: r.date })
          }
        ));
      })
    ))
  );
}
function Loans() {
  const { data, k } = useContext(ctx), m = data.prets_mois, d = data.durees, w = data.prets_jour_semaine;
  const peak = desc(m, "prets")[0], low = desc(
    m.filter((r) => r.mois_incomplet === "False"),
    "prets"
  ).at(-1);
  const best = d3.maxIndex(w, (r) => +r.moyenne_par_jour_avec_pret);
  const janSep = (a) => sum(
    m.filter((r) => r.annee === a && +r.mois_num <= 9),
    "prets"
  );
  return /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: "\u0628\u0644\u063A\u062A \u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A \u0630\u0631\u0648\u062A\u0647\u0627 \u0641\u064A " + peak.mois_ar + " " + peak.annee + " \u0628\u0640 " + peak.prets + " \u0625\u0639\u0627\u0631\u0629",
      note: "\u0627\u0644\u0623\u0639\u0645\u062F\u0629 \u0644\u0644\u0625\u0639\u0627\u0631\u0627\u062A \u0648\u0627\u0644\u062E\u0637 \u0644\u0645\u062A\u0648\u0633\u0637 \u062B\u0644\u0627\u062B\u0629 \u0623\u0634\u0647\u0631 \u0645\u062A\u0645\u0631\u0643\u0632\u0629 \u062D\u0648\u0644 \u0643\u0644 \u0634\u0647\u0631. \u0639\u0646\u062F \u0627\u0644\u0637\u0631\u0641\u064A\u0646 \u0646\u062D\u0633\u0628 \u0634\u0647\u0631\u064A\u0646 \u0641\u0642\u0637."
    },
    /* @__PURE__ */ React.createElement("div", { className: "between" }, /* @__PURE__ */ React.createElement("b", null, "\u0623\u062F\u0646\u0649 \u0634\u0647\u0631 \u0645\u0643\u062A\u0645\u0644 \xB7 ", low.mois_ar, " ", low.annee, " \xB7 ", low.prets, " \u0625\u0639\u0627\u0631\u0629"), /* @__PURE__ */ React.createElement("b", { className: "alert" }, "\u0623\u0643\u062A\u0648\u0628\u0631 2026 \u063A\u064A\u0631 \u0645\u0643\u062A\u0645\u0644 \xB7 ", m.at(-1).prets, " \u0625\u0639\u0627\u0631\u0629 \u062D\u062A\u0649 \u064A\u0648\u0645 17 \u0641\u0642\u0637")),
    /* @__PURE__ */ React.createElement(Chart, { rows: m, type: "months" })
  ), /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: "\u0645\u0646 \u064A\u0646\u0627\u064A\u0631 \u0625\u0644\u0649 \u0633\u0628\u062A\u0645\u0628\u0631 \xB7 " + n(janSep("2026")) + " \u0625\u0639\u0627\u0631\u0629 \u0641\u064A 2026 \u0645\u0642\u0627\u0628\u0644 " + n(janSep("2025")) + " \u0641\u064A 2025",
      note: "\u0627\u0644\u0641\u062A\u0631\u0629 \u0646\u0641\u0633\u0647\u0627 \u0645\u0646 \u0643\u0644 \u0633\u0646\u0629. \u0627\u0644\u0646\u0642\u0637\u0629 \u0627\u0644\u0645\u0646\u0641\u0635\u0644\u0629 \u0644\u0623\u0643\u062A\u0648\u0628\u0631 2026 \u0627\u0644\u062C\u0632\u0626\u064A."
    },
    /* @__PURE__ */ React.createElement(Chart, { rows: m, type: "season" })
  ), /* @__PURE__ */ React.createElement(Calendar, null), /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: "\u064A\u0648\u0645 " + w[best].jour_ar + " \u064A\u0633\u062C\u0644 \u0623\u0639\u0644\u0649 \u0645\u062A\u0648\u0633\u0637 \xB7 " + w[best].moyenne_par_jour_avec_pret + " \u0625\u0639\u0627\u0631\u0629",
      note: "\u0627\u0644\u0645\u062A\u0648\u0633\u0637 \u064A\u0634\u0645\u0644 \u0627\u0644\u0623\u064A\u0627\u0645 \u0627\u0644\u062A\u064A \u0633\u064F\u062C\u0644\u062A \u0641\u064A\u0647\u0627 \u0625\u0639\u0627\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644. \u0639\u062F\u062F \u0647\u0630\u0647 \u0627\u0644\u0623\u064A\u0627\u0645 \u062A\u062D\u062A \u0643\u0644 \u0627\u0633\u0645."
    },
    /* @__PURE__ */ React.createElement(
      Bars,
      {
        rows: w,
        label: (r) => r.jour_ar,
        detail: (r) => r.jours_avec_pret + " \u064A\u0648\u0645\u064B\u0627",
        value: (r) => +r.moyenne_par_jour_avec_pret,
        format: (v) => n(v, 2),
        active: best
      }
    )
  ), /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: "\u0627\u0644\u0645\u062F\u0629 \u0627\u0644\u0648\u0633\u064A\u0637\u0629 " + n(k.duree_mediane_jours) + " \u064A\u0648\u0645\u064B\u0627 \u0648" + pct(k.part_plus_30_jours) + " \u0645\u0646 \u0627\u0644\u0625\u0639\u0627\u0631\u0627\u062A \u062A\u062A\u062C\u0627\u0648\u0632 30 \u064A\u0648\u0645\u064B\u0627",
      note: "\u0645\u062F\u0629 \u0627\u0644\u0625\u0639\u0627\u0631\u0629 \u0628\u0627\u0644\u0623\u064A\u0627\u0645 \u0645\u0646 \u0623\u0635\u0644 " + n(sum(d, "prets")) + " \u0625\u0639\u0627\u0631\u0629 \u0645\u0639\u0644\u0648\u0645\u0629 \u0627\u0644\u0645\u062F\u0629. \u0627\u0644\u0639\u0645\u0648\u062F \u0627\u0644\u0645\u0624\u0637\u0651\u0631 \u064A\u062C\u0645\u0639 \u0643\u0644 \u0627\u0644\u0645\u062F\u062F \u0645\u0646 91 \u064A\u0648\u0645\u064B\u0627 \u0641\u0635\u0627\u0639\u062F\u064B\u0627."
    },
    /* @__PURE__ */ React.createElement("div", { className: "between" }, [7, 14, 91].map((v) => /* @__PURE__ */ React.createElement("b", { key: v }, v, " \u064A\u0648\u0645\u064B\u0627", v === 91 ? " \u0641\u0623\u0643\u062B\u0631" : "", " \xB7 ", d.find((r) => +r.jours === v).prets, " \u0625\u0639\u0627\u0631\u0629"))),
    /* @__PURE__ */ React.createElement(Chart, { rows: d, type: "duration" }),
    /* @__PURE__ */ React.createElement("div", { className: "legend" }, data.durees_tranches.map((r, i) => /* @__PURE__ */ React.createElement("span", { key: i }, /* @__PURE__ */ React.createElement("bdi", null, r.tranche.split(" ")[0], i === 5 ? "+" : ""), " ", "\u064A\u0648\u0645\u064B\u0627 \xB7 ", /* @__PURE__ */ React.createElement("bdi", null, pct(r.part)))))
  ), /* @__PURE__ */ React.createElement(Limits, null));
}
function Shelves() {
  const { data, s, k } = useContext(ctx), filter = (r) => !s.cat || r.categorie_ar === s.cat;
  const items = data.exemplaires.filter((r) => +r.exemplaires >= 3 && filter(r));
  const series = data.series.filter((r) => +r.nb_manquants && filter(r));
  const dist = data.exemplaires_distribution;
  return /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement("div", { className: "split" }, /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: n(dist[0].titres) + " \u0639\u0646\u0648\u0627\u0646\u064B\u0627 \u0628\u0646\u0633\u062E\u0629 \u0648\u0627\u062D\u062F\u0629 \u0641\u064A \u0627\u0644\u0645\u0643\u062A\u0628\u0629",
      note: "\u0646\u0639\u062F\u0651 \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0645\u0648\u062D\u0651\u062F \u0644\u0643\u0644 \u0642\u0633\u0645 \u0648\u062C\u0632\u0621 \u0639\u0644\u0649 \u062D\u062F\u0629. \u0646\u0633\u062A\u0628\u0639\u062F \u0627\u0644\u0628\u0637\u0627\u0642\u0627\u062A \u0628\u0644\u0627 \u0639\u0646\u0648\u0627\u0646."
    },
    /* @__PURE__ */ React.createElement(
      Bars,
      {
        rows: dist,
        label: (r) => r.exemplaires === "5 et plus" ? "5 \u0646\u0633\u062E \u0641\u0623\u0643\u062B\u0631" : r.exemplaires + " \u0645\u0646 \u0627\u0644\u0646\u0633\u062E",
        value: (r) => +r.titres
      }
    )
  ), /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: items.length ? items[0].titre_oeuvre + " \u0641\u064A \u0627\u0644\u0635\u062F\u0627\u0631\u0629 \u0628\u0640 " + items[0].exemplaires + " \u0646\u0633\u062E\u0629" : "\u0644\u0627 \u062A\u0648\u062C\u062F \u0639\u0646\u0627\u0648\u064A\u0646 \u0628\u062B\u0644\u0627\u062B \u0646\u0633\u062E \u0641\u064A \u0627\u0644\u0642\u0633\u0645"
    },
    /* @__PURE__ */ React.createElement("p", null, "\u062A\u062D\u0642\u0642\u0648\u0627 \u0645\u0646 \u0627\u0644\u0637\u0628\u0639\u0627\u062A \u0648\u062D\u0627\u0644\u0629 \u0627\u0644\u0643\u062A\u0628 \u0642\u0628\u0644 \u0646\u0642\u0644 \u0627\u0644\u0646\u0633\u062E \u0627\u0644\u0632\u0627\u0626\u062F\u0629. \u0644\u0627 \u064A\u0628\u064A\u0651\u0646 \u0627\u0644\u0633\u062C\u0644 \u0639\u062F\u062F \u0625\u0639\u0627\u0631\u0627\u062A \u0643\u0644 \u0639\u0646\u0648\u0627\u0646."),
    /* @__PURE__ */ React.createElement("p", null, "\u064A\u062A\u0648\u0641\u0631 ", n(k.titres_3_exemplaires_plus), " \u0639\u0646\u0648\u0627\u0646\u064B\u0627 \u0628\u062B\u0644\u0627\u062B \u0646\u0633\u062E \u0641\u0623\u0643\u062B\u0631 \u0641\u064A \u0627\u0644\u0645\u0643\u062A\u0628\u0629. \u064A\u0634\u064A\u0631 \u0627\u0644\u0631\u0645\u0632", " ", /* @__PURE__ */ React.createElement("bdi", null, "-b"), " \u0625\u0644\u0649 \u0628\u0637\u0627\u0642\u0629 \u062B\u0627\u0646\u064A\u0629 \u062A\u062D\u0645\u0644 \u0631\u0642\u0645 \u0627\u0644\u062A\u0635\u0646\u064A\u0641 \u0646\u0641\u0633\u0647."),
    /* @__PURE__ */ React.createElement("button", { className: "more", onClick: () => document.getElementById("series-list").scrollIntoView() }, "\u0639\u0631\u0636 \u0627\u0644\u0633\u0644\u0627\u0633\u0644 \u0627\u0644\u0646\u0627\u0642\u0635\u0629 \u2193")
  )), /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: items.length + " \u0639\u0646\u0648\u0627\u0646\u064B\u0627 \u0628\u062B\u0644\u0627\u062B \u0646\u0633\u062E \u0641\u0623\u0643\u062B\u0631" + (s.cat ? " \u0641\u064A " + s.cat : ""),
      note: "\u0639\u062F\u062F \u0627\u0644\u0646\u0633\u062E \u0648\u0623\u0631\u0642\u0627\u0645 \u0627\u0644\u062A\u0635\u0646\u064A\u0641 \u0644\u0643\u0644 \u0639\u0646\u0648\u0627\u0646."
    },
    /* @__PURE__ */ React.createElement("div", { className: "long" }, items.map((r) => /* @__PURE__ */ React.createElement("div", { className: "copy", key: r.cotes }, /* @__PURE__ */ React.createElement("div", { className: "bar" }, /* @__PURE__ */ React.createElement("b", null, r.titre_oeuvre, " ", r.volume && "\xB7 \u062C " + r.volume), /* @__PURE__ */ React.createElement("span", { className: "track" }, /* @__PURE__ */ React.createElement(
      "i",
      {
        style: {
          width: r.exemplaires / items[0].exemplaires * 100 + "%",
          background: r === items[0] ? ink : sky
        }
      }
    )), /* @__PURE__ */ React.createElement("bdi", null, r.exemplaires)), /* @__PURE__ */ React.createElement(Category, { name: r.categorie_ar }), "\u3000", /* @__PURE__ */ React.createElement("bdi", { dir: "ltr" }, r.cotes))))
  ), /* @__PURE__ */ React.createElement("div", { id: "series-list" }, /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: series.length + " \u0633\u0644\u0633\u0644\u0629 \u0641\u064A\u0647\u0627 \u0623\u062C\u0632\u0627\u0621 \u063A\u064A\u0631 \u0645\u0633\u062C\u0644\u0629" + (s.cat ? " \u0641\u064A " + s.cat : ""),
      note: "\u0646\u0628\u062D\u062B \u0639\u0646 \u0627\u0644\u0641\u062C\u0648\u0627\u062A \u0645\u0646 \u0627\u0644\u062C\u0632\u0621 \u0627\u0644\u0623\u0648\u0644 \u062D\u062A\u0649 \u0623\u0639\u0644\u0649 \u0631\u0642\u0645 \u0645\u0633\u062C\u0644. \u0642\u062F \u064A\u0643\u0648\u0646 \u0627\u0644\u062C\u0632\u0621 \u0645\u0648\u062C\u0648\u062F\u064B\u0627 \u0628\u0639\u0646\u0648\u0627\u0646 \u0645\u062E\u062A\u0644\u0641. \u062A\u062D\u0642\u0651\u0642\u0648\u0627 \u0642\u0628\u0644 \u0627\u0644\u0637\u0644\u0628."
    },
    /* @__PURE__ */ React.createElement(
      GridTable,
      {
        heads: ["\u0627\u0644\u0633\u0644\u0633\u0644\u0629", "\u0627\u0644\u0642\u0633\u0645", "\u0627\u0644\u0623\u062C\u0632\u0627\u0621 \u0627\u0644\u0645\u0648\u062C\u0648\u062F\u0629", "\u0627\u0644\u0623\u062C\u0632\u0627\u0621 \u0627\u0644\u0646\u0627\u0642\u0635\u0629"],
        rows: series.map((r) => [
          r.titre_oeuvre,
          /* @__PURE__ */ React.createElement(Category, { name: r.categorie_ar }),
          /* @__PURE__ */ React.createElement("bdi", { dir: "ltr" }, r.volumes_presents),
          /* @__PURE__ */ React.createElement("bdi", { className: "alert", dir: "ltr" }, r.volumes_manquants)
        ])
      }
    )
  )));
}
function Catalogue() {
  const { data, cats, s, patch } = useContext(ctx);
  const q = s.query.trim(), t = normaliser(q), a = normaliser(s.author);
  const isCode = /^\d+\.\d+(?:-b)?$/.test(q);
  const rows = data.catalogue.filter(
    (r) => (!s.cat || s.cat === r.categorie_ar) && (!s.family || s.family === r.famille_ar) && (!s.language || s.language === r.langue_ar) && r.a.includes(a) && (isCode ? r.book_id === q || r.id_unique === q : r.t.includes(t) || !a && r.recherche.includes(t))
  );
  const exact = rows.filter((r) => r.t === t && t);
  if (exact.length) rows.sort((left, right) => Number(right.t === t) - Number(left.t === t));
  const update = (u) => patch({ ...u, offset: 0, issuePage: 0 });
  const reset = () => update({ cat: "", family: "", language: "", query: "", author: "" });
  const submit = (e) => {
    e.preventDefault();
    const heading = document.getElementById("count");
    heading.focus();
    heading.scrollIntoView({ block: "start" });
  };
  return /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement("form", { className: "panel filters", onSubmit: submit }, /* @__PURE__ */ React.createElement("label", null, "\u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0623\u0648 \u0631\u0642\u0645 \u0627\u0644\u062A\u0635\u0646\u064A\u0641", /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "search",
      value: s.query,
      placeholder: "\u0645\u062B\u0627\u0644 \xB7 \u0627\u0644\u0627\u064A\u0627\u0645 \u0623\u0648 840.10",
      onChange: (e) => update({ query: e.target.value })
    }
  )), /* @__PURE__ */ React.createElement("label", null, "\u0627\u0644\u0645\u0624\u0644\u0641", /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "search",
      value: s.author,
      placeholder: "\u0645\u062B\u0627\u0644 \xB7 \u0627\u062C\u0627\u062B\u0627 \u0643\u0631\u064A\u0633\u062A\u0649",
      onChange: (e) => update({ author: e.target.value })
    }
  )), /* @__PURE__ */ React.createElement(
    Select,
    {
      label: "\u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629",
      items: data.familles.map((r) => r.famille_ar),
      value: s.family,
      change: (family) => update({ family, cat: "" })
    }
  ), /* @__PURE__ */ React.createElement(
    Select,
    {
      label: "\u0627\u0644\u0642\u0633\u0645",
      items: cats.filter((r) => !s.family || r.famille_ar === s.family).map((r) => r.categorie_ar),
      value: s.cat,
      change: (cat) => update({ cat })
    }
  ), /* @__PURE__ */ React.createElement(
    Select,
    {
      label: "\u0627\u0644\u0644\u063A\u0629",
      items: data.langues.map((r) => r.langue_ar),
      value: s.language,
      change: (language) => update({ language })
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "actions" }, /* @__PURE__ */ React.createElement("button", { className: "btn", type: "submit" }, "\u0628\u062D\u062B"), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: reset }, "\u0645\u0633\u062D \u0627\u0644\u0643\u0644"))), /* @__PURE__ */ React.createElement("section", { className: "panel" }, /* @__PURE__ */ React.createElement("h2", { id: "count", tabIndex: "-1", "aria-live": "polite" }, n(rows.length), " \u0646\u062A\u064A\u062C\u0629 \u0645\u0646 ", n(data.catalogue.length), " \u0628\u0637\u0627\u0642\u0629"), exact.length > 0 && /* @__PURE__ */ React.createElement("p", { className: "exact" }, "\u0645\u0637\u0627\u0628\u0642\u0629 \u062A\u0627\u0645\u0629 \u0644\u0644\u0639\u0646\u0648\u0627\u0646 \u0628\u0639\u062F \u0627\u0644\u062A\u0648\u062D\u064A\u062F \xB7 ", n(exact.length), exact.length <= 10 && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("bdi", { dir: "ltr" }, exact.map((r) => r.book_id).join(" \xB7 ")))), /* @__PURE__ */ React.createElement("p", { className: "note" }, "\u0643\u0644 \u0633\u0637\u0631 \u0644\u0646\u0633\u062E\u0629. \u0639\u062F\u062F \u0627\u0644\u0646\u0633\u062E \u064A\u062E\u0635 \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0641\u064A \u0627\u0644\u0642\u0633\u0645 \u0648\u0627\u0644\u062C\u0632\u0621 \u0646\u0641\u0633\u0647. \u064A\u064F\u0642\u0628\u0644 \u0627\u0644\u0628\u062D\u062B \u0628\u0644\u0627 \u0647\u0645\u0632\u0627\u062A \u0623\u0648 \u062D\u0631\u0643\u0627\u062A. \u0623\u062F\u062E\u0644 \u0631\u0642\u0645 \u0627\u0644\u062A\u0635\u0646\u064A\u0641 \u0643\u0627\u0645\u0644\u064B\u0627."), /* @__PURE__ */ React.createElement(Pager, { field: "offset", start: s.offset, count: rows.length }), /* @__PURE__ */ React.createElement(
    GridTable,
    {
      heads: ["\u0631\u0642\u0645 \u0627\u0644\u062A\u0635\u0646\u064A\u0641", "\u0627\u0644\u0639\u0646\u0648\u0627\u0646", "\u0627\u0644\u0645\u0624\u0644\u0641", "\u0627\u0644\u0642\u0633\u0645", "\u0639\u062F\u062F \u0627\u0644\u0646\u0633\u062E"],
      rows: rows.slice(s.offset, s.offset + 20).map((r) => [
        /* @__PURE__ */ React.createElement("bdi", { dir: "ltr" }, r.book_id),
        /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("b", null, r.title || "\u0639\u0646\u0648\u0627\u0646 \u063A\u064A\u0631 \u0645\u0633\u062C\u0644"), r.motif_ar && /* @__PURE__ */ React.createElement("small", { className: "alert" }, r.motif_ar)),
        r.auteur_reference,
        /* @__PURE__ */ React.createElement(Category, { name: r.categorie_ar }),
        r.exemplaires_du_titre
      ])
    }
  ), /* @__PURE__ */ React.createElement(Pager, { field: "offset", start: s.offset, count: rows.length })));
}
function exporter(rows, date) {
  const fields = ["id_unique", "categorie_ar", "motif_ar", "author", "title"];
  const clean = (x) => /^[\s]*[=+@-]/.test(x) ? "'" + x : x;
  const body = d3.csvFormatRows([
    ["\u0627\u0644\u0645\u0639\u0631\u0641 \u0646\u0635\u064B\u0627", "\u0627\u0644\u0642\u0633\u0645", "\u0633\u0628\u0628 \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629", "\u0627\u0644\u0645\u0624\u0644\u0641", "\u0627\u0644\u0639\u0646\u0648\u0627\u0646", "\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A"],
    ...rows.map((r) => [...fields.map((f) => clean(r[f])), date])
  ]);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF" + body], { type: "text/csv;charset=utf-8;" }));
  link.download = "iqraa-" + date + "-" + rows.length + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2e3);
}
function Quality() {
  const { cats, data, s, patch, k } = useContext(ctx), all = data.anomalies;
  const reasons = d3.rollups(
    all,
    (v) => v.length,
    (r) => r.motif_ar
  ).sort((a, b) => b[1] - a[1]);
  const reasonsKey = new Map(all.map((r) => [r.motif_ar, r.motif_verification]));
  const rows = all.filter(
    (r) => (!s.cat || s.cat === r.categorie_ar) && (!s.reason || s.reason === r.motif_ar)
  );
  const log = data.journal_nettoyage, heatRows = desc(cats, "a_verifier");
  const mapping = d3.index(data.anomalies_par_categorie, (r) => r.categorie_ar);
  const reasonNames = {
    R1: "\u0625\u0632\u0627\u0644\u0629 \u0627\u0644\u0646\u0635 \u0627\u0644\u062F\u062E\u064A\u0644 \xAB\u0636\u0645\u0627\u0646 \u0645\u0627\u0644\xBB",
    R2: "\u062A\u0648\u062D\u064A\u062F \u0627\u0644\u0645\u0633\u0627\u0641\u0627\u062A",
    R3: "\u062D\u0630\u0641 \u0639\u0644\u0627\u0645\u0627\u062A \u062A\u0631\u0642\u064A\u0645 \u0628\u062F\u0644 \u0627\u0644\u0627\u0633\u0645"
  };
  const change = (u) => patch({ ...u, issuePage: 0 });
  const show = (cat, reason) => {
    change({ cat, reason, family: "" });
    document.getElementById("issues").scrollIntoView();
  };
  return /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement("div", { className: "split" }, /* @__PURE__ */ React.createElement(Panel, { title: "\u0628\u0637\u0627\u0642\u0627\u062A \u062A\u062D\u062A\u0627\u062C \u0625\u0644\u0649 \u062A\u062D\u0642\u0642 \u064A\u062F\u0648\u064A" }, /* @__PURE__ */ React.createElement("strong", { className: "number alert" }, n(all.length)), /* @__PURE__ */ React.createElement("h3", null, pct(all.length / k.exemplaires), " \u0645\u0646 ", n(k.exemplaires), " \u0628\u0637\u0627\u0642\u0629"), /* @__PURE__ */ React.createElement("p", null, "\u0627\u0628\u062F\u0624\u0648\u0627 \u0628\u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0648\u0627\u0644\u0645\u0624\u0644\u0641 \u0639\u0644\u0649 \u0627\u0644\u063A\u0644\u0627\u0641. \u0631\u0627\u062C\u0639\u0648\u0627 \u0623\u0631\u0642\u0627\u0645 \u0627\u0644\u062A\u0635\u0646\u064A\u0641 \u0627\u0644\u0645\u0643\u0631\u0631\u0629 \u0642\u0628\u0644 \u062A\u063A\u064A\u064A\u0631\u0647\u0627."), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => document.getElementById("issues").scrollIntoView() }, "\u0641\u062A\u062D \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u2193")), /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: reasons.length ? reasons[0][0] + " \u0641\u064A " + reasons[0][1] + " \u0628\u0637\u0627\u0642\u0629" : "\u0644\u0627 \u062A\u0648\u062C\u062F \u0628\u0637\u0627\u0642\u0627\u062A \u0645\u0639\u0644\u0651\u0642\u0629",
      note: "\u0646\u062D\u062A\u0633\u0628 \u0633\u0628\u0628\u064B\u0627 \u0648\u0627\u062D\u062F\u064B\u0627 \u0644\u0643\u0644 \u0628\u0637\u0627\u0642\u0629. \u0627\u062E\u062A\u0631 \u0633\u0628\u0628\u064B\u0627 \u0644\u0639\u0631\u0636 \u0642\u0627\u0626\u0645\u062A\u0647."
    },
    /* @__PURE__ */ React.createElement(Bars, { rows: reasons, value: (r) => r[1], label: (r) => r[0], action: (r) => show(s.cat, r[0]) })
  )), /* @__PURE__ */ React.createElement("div", { id: "issues" }, /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: n(rows.length) + " \u0628\u0637\u0627\u0642\u0629 \u0641\u064A \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629",
      note: "\u062A\u0635\u062F\u064A\u0631 \u0643\u0644 \u0627\u0644\u0646\u062A\u0627\u0626\u062C \u0627\u0644\u0645\u0637\u0627\u0628\u0642\u0629. \u0639\u0646\u062F \u0641\u062A\u062D \u0627\u0644\u0645\u0644\u0641 \u062D\u062F\u0651\u062F \u0646\u0648\u0639 \u0627\u0644\u0645\u0639\u0631\u0651\u0641 \u0643\u0646\u0635 \u0644\u062D\u0641\u0638 \u0627\u0644\u0623\u0635\u0641\u0627\u0631. \u062A\u062F\u0644 \u0627\u0644\u0644\u0627\u062D\u0642\u0629 \u200E-b \u0639\u0644\u0649 \u0627\u0644\u0631\u0642\u0645 \u0627\u0644\u0645\u0643\u0631\u0651\u0631."
    },
    /* @__PURE__ */ React.createElement("div", { className: "tools" }, /* @__PURE__ */ React.createElement(
      Select,
      {
        label: "\u0627\u0644\u0642\u0633\u0645",
        items: cats.map((r) => r.categorie_ar),
        value: s.cat,
        change: (cat) => change({ cat, family: "" })
      }
    ), /* @__PURE__ */ React.createElement(
      Select,
      {
        label: "\u0627\u0644\u0633\u0628\u0628",
        items: reasons.map((r) => r[0]),
        value: s.reason,
        change: (reason) => change({ reason })
      }
    ), /* @__PURE__ */ React.createElement("button", { onClick: () => change({ reason: "", cat: "" }) }, "\u0645\u0633\u062D \u0627\u0644\u0645\u0631\u0634\u062D\u0627\u062A"), /* @__PURE__ */ React.createElement("button", { className: "btn", disabled: !rows.length, onClick: () => exporter(rows, k.date_donnees) }, "\u062A\u0635\u062F\u064A\u0631 CSV (", rows.length, ")")),
    /* @__PURE__ */ React.createElement(Pager, { field: "issuePage", start: s.issuePage, count: rows.length }),
    /* @__PURE__ */ React.createElement(
      GridTable,
      {
        heads: ["\u0627\u0644\u0645\u0639\u0631\u0651\u0641", "\u0627\u0644\u0639\u0646\u0648\u0627\u0646", "\u0627\u0644\u0645\u0624\u0644\u0641", "\u0627\u0644\u0642\u0633\u0645", "\u0633\u0628\u0628 \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629"],
        rows: rows.slice(s.issuePage, s.issuePage + 20).map((r) => [
          /* @__PURE__ */ React.createElement("bdi", { dir: "ltr" }, r.id_unique),
          r.title,
          r.author,
          /* @__PURE__ */ React.createElement(Category, { name: r.categorie_ar }),
          r.motif_ar
        ])
      }
    ),
    /* @__PURE__ */ React.createElement(Pager, { field: "issuePage", start: s.issuePage, count: rows.length })
  )), /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: heatRows[0].categorie_ar + " \u0623\u0643\u062B\u0631 \u0627\u0644\u0623\u0642\u0633\u0627\u0645 \u0627\u062D\u062A\u064A\u0627\u062C\u064B\u0627 \u0644\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \xB7 " + heatRows[0].a_verifier + " \u0628\u0637\u0627\u0642\u0629",
      note: "\u0643\u0644 \u0627\u0644\u0623\u0642\u0633\u0627\u0645 \xB7 \u062A\u0632\u062F\u0627\u062F \u0634\u062F\u0629 \u0627\u0644\u0644\u0648\u0646 \u0645\u0639 \u0627\u0644\u0639\u062F\u062F. \u0627\u062E\u062A\u0631 \u062E\u0644\u064A\u0629 \u0644\u0641\u062A\u062D \u0627\u0644\u0628\u0637\u0627\u0642\u0627\u062A \u0627\u0644\u0645\u0637\u0627\u0628\u0642\u0629."
    },
    /* @__PURE__ */ React.createElement("div", { className: "scroll", tabIndex: "0" }, /* @__PURE__ */ React.createElement("table", { className: "heat" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "\u0627\u0644\u0642\u0633\u0645"), reasons.map(([mot]) => /* @__PURE__ */ React.createElement("th", { key: mot }, mot)), /* @__PURE__ */ React.createElement("th", null, "\u0627\u0644\u0645\u062C\u0645\u0648\u0639"))), /* @__PURE__ */ React.createElement("tbody", null, heatRows.map((r) => /* @__PURE__ */ React.createElement("tr", { key: r.classe }, /* @__PURE__ */ React.createElement("th", null, /* @__PURE__ */ React.createElement(Category, { name: r.categorie_ar })), reasons.map(([mot]) => {
      const v = +mapping.get(r.categorie_ar)[reasonsKey.get(mot)], level = d3.bisectRight([1, 3, 6, 15], v);
      return /* @__PURE__ */ React.createElement("td", { key: mot }, /* @__PURE__ */ React.createElement(
        "button",
        {
          disabled: !v,
          style: { background: heat[level], color: level > 2 ? "white" : "#020817" },
          "aria-label": r.categorie_ar + " \xB7 " + mot + " \xB7 " + v,
          onClick: () => show(r.categorie_ar, mot)
        },
        v
      ));
    }), /* @__PURE__ */ React.createElement("td", null, r.a_verifier))))))
  ), /* @__PURE__ */ React.createElement(
    Panel,
    {
      title: "\u0633\u062C\u0644 \u0627\u0644\u062A\u0646\u0638\u064A\u0641 \xB7 " + n(log.length) + " \u062A\u0639\u062F\u064A\u0644\u064B\u0627 \u0622\u0644\u064A\u064B\u0627 \u0641\u064A \u0627\u0644\u0645\u0643\u062A\u0628\u0629",
      note: "\u062A\u0628\u0642\u0649 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0623\u0635\u0644\u064A\u0629 \u0645\u062D\u0641\u0648\u0638\u0629. \u0644\u0627 \u062A\u064F\u0635\u062D\u0651\u062D \u0627\u0644\u062D\u0627\u0644\u0627\u062A \u0627\u0644\u0645\u0644\u062A\u0628\u0633\u0629 \u062A\u0644\u0642\u0627\u0626\u064A\u064B\u0627."
    },
    /* @__PURE__ */ React.createElement(
      GridTable,
      {
        heads: ["\u0631\u0642\u0645 \u0627\u0644\u062A\u0635\u0646\u064A\u0641", "\u0627\u0644\u062D\u0642\u0644", "\u0642\u0628\u0644", "\u0628\u0639\u062F", "\u0627\u0644\u0642\u0627\u0639\u062F\u0629"],
        rows: log.map((r) => [
          /* @__PURE__ */ React.createElement("bdi", { dir: "ltr" }, r.book_id),
          r.champ === "title" ? "\u0627\u0644\u0639\u0646\u0648\u0627\u0646" : "\u0627\u0644\u0645\u0624\u0644\u0641",
          r.avant,
          r.apres || "\u0641\u0627\u0631\u063A",
          reasonNames[r.regle.slice(0, 2)]
        ])
      }
    )
  ));
}
charger().then((data) => ReactDOM.createRoot(document.getElementById("root")).render(/* @__PURE__ */ React.createElement(App, { data }))).catch((err) => {
  document.getElementById("root").textContent = "\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u062C\u062F\u0627\u0648\u0644. \u062A\u062D\u0642\u0642 \u0645\u0646 \u0648\u062C\u0648\u062F \u0645\u0644\u0641\u0627\u062A \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u062B\u0645 \u0623\u0639\u062F \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0635\u0641\u062D\u0629.";
  console.error(err);
});
