// TP 6 | Mouhamedou Yahya Cheikh Med Vall | Ahmedou Bemba
// React et D3 proviennent du kit du TD 3. Compiler avec esbuild app.jsx --outfile=app.js
const { useState, useEffect, useContext, createContext } = React;
const tables =
  "chiffres_cles categories_usage familles langues auteurs_top prets_mois prets_jour prets_jour_semaine durees durees_tranches exemplaires exemplaires_distribution series catalogue anomalies anomalies_par_categorie journal_nettoyage".split(
    " ",
  );
async function charger() {
  // Hors ligne, le navigateur interdit fetch(file:). La copie contient les mêmes CSV.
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
      const rows = window.tablesCSV
        ? d3.csvParse(window.tablesCSV[name])
        : await d3.csv("data/" + name + ".csv", { cache: "no-store" });
      data[name] = rows;
    }),
  );
  for (const r of data.catalogue) {
    r.t = normaliser(r.title);
    r.a = normaliser(r.author + " " + r.auteur_reference);
  }
  return data;
}
function normaliser(s) {
  return String(s)
    .normalize("NFKC")
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u0640]/gu, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/[ىئ]/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/[^\p{L}\p{N}_\s]/gu, " ")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}
const pages = ["الملخص", "الرصيد", "الاستخدام", "الإعارات عبر الزمن", "الرفوف", "الفهرس", "الجودة"];
const links = ["summary", "collection", "usage", "loans", "shelves", "catalogue", "quality"];
const colours = {
  أدب: "#285e8c",
  "علوم شرعية": "#3a9a7e",
  "علوم إنسانية واجتماعية": "#c27c2c",
  "تنمية بشرية": "#a63d50",
  "كتب بلغات أجنبية": "#8e78bf",
  "مراجع ومتنوعات": "#8a96a3",
};
const heat = ["#eef4f7", "#bfd7e3", "#6f9bb3", "#284a5d", "#0f2a38"];
const ink = "#284a5d",
  sky = "#bfd7e3",
  alertColour = "#b91c1c";
const n = (v, d = 0) =>
  Number(v)
    .toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })
    .replaceAll(",", "\u00a0");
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
  duration: "",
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
    data.chiffres_cles.map((r) => [r.indicateur, r.indicateur === "date_donnees" ? r.valeur : +r.valeur]),
  );
  const cats = data.categories_usage;
  const Page = [Summary, Collection, Usage, Loans, Shelves, Catalogue, Quality][s.page];
  const chosen = cats.find((r) => r.categorie_ar === s.cat);
  return (
    <ctx.Provider value={{ s, patch, select, data, k, cats }}>
      <header>
        <div className="wrap top">
          <a className="logo" href="#summary" aria-label="مكتبة اقرأ معي">
            {(window.logoLocal || location.protocol !== "file:") && (
              <img
                src={window.logoLocal || "https://iqraama3i.org/logo.png"}
                alt="اقرأ معي"
                hidden
                onLoad={(e) => {
                  e.target.hidden = false;
                  e.target.nextElementSibling.hidden = true;
                }}
              />
            )}
            <strong>اقرأ معي</strong>
          </a>
          <nav aria-label="صفحات لوحة المتابعة">
            {pages.map((p, i) => (
              <a href={"#" + links[i]} key={p} aria-current={i === s.page ? "page" : undefined}>
                {p}
              </a>
            ))}
          </nav>
          <a className="btn quick" href="#catalogue">
            <svg
              aria-hidden="true"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="14" cy="10" r="7" />
              <path d="M9 15L3 21" />
            </svg>{" "}
            ابحث عن كتاب
          </a>
        </div>
      </header>
      <main className="wrap">
        <div className="heading">
          <div>
            <div className="eyebrow">مكتبة اقرأ معي　/　نواكشوط</div>
            <h1>
              {
                [
                  "المكتبة في أرقام",
                  "ماذا نملك على الرفوف؟",
                  "أيّ الأقسام نُعزّز أولًا؟",
                  "متى تكثر الإعارات وكم تدوم؟",
                  "ما الذي نحتاج إلى استكماله؟",
                  "البحث في الفهرس",
                  "ما البطاقات التي تحتاج إلى مراجعة؟",
                ][s.page]
              }
            </h1>
          </div>
          <span className="date">من يناير 2024 حتى 17 أكتوبر 2026</span>
        </div>
        {chosen && (
          <div className="selection">
            <b>القسم المحدد · {s.cat}</b>
            <span>
              {n(chosen.livres)} رقم تصنيف · {n(chosen.prets)} إعارة
            </span>
            <span>يُرشّح القوائم ويُبرز القسم في المقارنات. الإجماليات للمكتبة.</span>
            <button onClick={() => select(s.cat)}>إلغاء التحديد ×</button>
          </div>
        )}
        <Page />
      </main>
      <footer className="wrap">
        <span>
          المصدر · مكتبة اقرأ معي، نواكشوط　 ·　<bdi>CC BY 4.0</bdi>　 ·　آخر بيانات الإعارة{" "}
          <bdi>{k.date_donnees}</bdi>
        </span>
        <bdi>Mouhamedou Yahya Cheikh Med Vall · Ahmedou Bemba</bdi>
      </footer>
    </ctx.Provider>
  );
}
function Panel({ title, note, children, cls = "" }) {
  return (
    <section className={"panel " + cls}>
      <h2>{title}</h2>
      {note && <p className="note">{note}</p>}
      {children}
    </section>
  );
}
function Category({ name, children, action, cls = "" }) {
  const { s, select, patch } = useContext(ctx);
  return (
    <button
      className={"category " + cls + (s.hover === name ? " preview" : "")}
      aria-pressed={s.cat === name}
      onPointerEnter={() => patch({ hover: name })}
      onPointerLeave={() => patch({ hover: "" })}
      onClick={() => (action ? action() : select(name))}
    >
      {children || name}
    </button>
  );
}
function Pager({ count, start, field, size = 20 }) {
  const { patch } = useContext(ctx);
  if (count <= size) return null;
  return (
    <div className="pager">
      <button disabled={!start} onClick={() => patch({ [field]: start - size })}>
        السابق
      </button>
      <bdi>
        {n(start + 1)} – {n(Math.min(count, start + size))} / {n(count)}
      </bdi>
      <button disabled={start + size >= count} onClick={() => patch({ [field]: start + size })}>
        التالي
      </button>
    </div>
  );
}
function Select({ label, items, value, change }) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => change(e.target.value)}>
        <option value="">الكل</option>
        {items.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
}
function GridTable({ heads, rows, cls = "" }) {
  if (!rows.length)
    return (
      <p role="status" className="empty">
        لا توجد نتائج مطابقة. جرّب إزالة أحد المرشحات.
      </p>
    );
  return (
    <table className={"records " + cls}>
      <thead>
        <tr>
          {heads.map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((c, j) => (
              <td key={j} data-label={heads[j]}>
                <div>{c || "—"}</div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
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
  action,
}) {
  const max = d3.max(rows, value) || 1;
  return (
    <div className="bars">
      {rows.map((r, i) => {
        const v = value(r),
          name = label(r);
        const line = (
          <>
            <span className="barLabel">
              {name}
              {detail && <small>{detail(r)}</small>}
            </span>
            <span className="track">
              <i
                style={{
                  width: (v / max) * 100 + "%",
                  background: colour ? colour(r) : i === active ? ink : sky,
                }}
              />
              {reference != null && <em style={{ right: (reference / max) * 100 + "%" }} />}
            </span>
            <bdi>{format(v, r)}</bdi>
          </>
        );
        return category ? (
          <Category key={i} name={r.categorie_ar} cls="bar">
            {line}
          </Category>
        ) : action ? (
          <button key={i} className="bar" onClick={() => action(r)}>
            {line}
          </button>
        ) : (
          <div key={i} className="bar">
            {line}
          </div>
        );
      })}
    </div>
  );
}
function Limits() {
  const { data, k } = useContext(ctx),
    m = k.prets_total_mois,
    c = k.prets_total_categories,
    d = sum(data.durees, "prets");
  return (
    <div className="limits">
      <h3>لماذا تختلف المجاميع؟</h3>
      <p>
        يسجل كل من الجدول الشهري والجدول اليومي {n(m)} إعارة. يقلّ مجموع الأقسام ({n(c)}) بمقدار {n(m - c)}،
        فقد تغيب فئة بعض الإعارات. نعرف مدة {n(d)} إعارة، أي أقل من المجموع الشهري بـ {n(m - d)}، وربما لم
        تُسجّل بعض الإرجاعات. الفارق بين الأقسام والمدد {n(c - d)} إعارة. لا يوجد معرّف مشترك للتحقق من
        التداخل أو السبب.
      </p>
      <p>
        لا معلومات عن المستعيرين أو عدد الزيارات. نعرف الإعارات حسب القسم فقط، ولا نعرفها حسب العنوان أو
        المؤلف.
      </p>
    </div>
  );
}
function Summary() {
  const { k, data, cats } = useContext(ctx);
  const months = data.prets_mois,
    best = desc(cats, "prets_par_livre")[0],
    novel = cats.find((r) => r.categorie_fr === "Romans");
  const a = k.prets_mois_2026,
    b = k.prets_mois_2025;
  const x = d3.scaleLinear([0, months.length - 1], [690, 10]),
    y = d3.scaleLinear([0, d3.max(months, (r) => +r.prets)], [162, 14]);
  const line = d3
    .line()
    .x((r, i) => x(i))
    .y((r) => y(+r.prets));
  const peak = d3.maxIndex(months, (r) => +r.prets),
    last = months.length - 1;
  const stats = [
    ["نسخة مسجّلة", n(k.exemplaires), "موزّعة على " + n(k.categories) + " قسمًا", 1],
    ["عنوان مختلف", n(k.titres), "بعد توحيد الكتابة ودمج الأجزاء", 4],
    ["مؤلف", n(k.auteurs), "بعد تجميع صيغ الأسماء", 1],
    ["إعارة", n(k.prets_total_mois), "من يناير 2024 حسب الأشهر", 3],
    [
      "المعدل الشهري في 2026",
      n(a, 1),
      <>
        <bdi>
          {a >= b ? "↑" : "↓"} {pct(Math.abs(a / b - 1))}
        </bdi>{" "}
        مقابل {n(b, 1)} في 2025
      </>,
      3,
    ],
    [
      "بطاقة تحتاج مراجعة",
      n(k.fiches_a_verifier),
      pct(k.fiches_a_verifier / k.exemplaires) + " من الفهرس",
      6,
    ],
  ];
  return (
    <>
      <div className="stats">
        {stats.map(([label, val, note, page], i) => (
          <a className="stat" key={label} href={"#" + links[page]}>
            <span>{label}</span>
            <strong className={i === 5 ? "alert" : ""}>{val}</strong>
            <small>{note}</small>
          </a>
        ))}
      </div>
      <div className="split home">
        <Panel
          title={
            "المتوسط الشهري " + (a > b ? "ارتفع" : "انخفض") + " من " + n(b, 1) + " إلى " + n(a, 1) + " إعارة"
          }
          note="إعارات كل شهر من اليمين إلى اليسار. سنة 2026 غير مكتملة."
        >
          <div className="spark">
            <svg
              role="img"
              aria-label={
                "أعلى قيمة شهرية " +
                months[peak].prets +
                " في " +
                months[peak].mois_ar +
                " " +
                months[peak].annee
              }
              viewBox="0 0 700 175"
            >
              {months.map((r, i) => (
                <line
                  key={i}
                  x1={x(i)}
                  x2={x(i)}
                  y1={y(+r.prets)}
                  y2="162"
                  stroke={i === last ? alertColour : sky}
                  strokeWidth="8"
                  opacity=".55"
                >
                  <title>
                    {r.mois} · {r.prets}
                  </title>
                </line>
              ))}
              <path
                d={line(months.slice(0, -1))}
                fill="none"
                stroke={ink}
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              {[peak, last].map((i) => (
                <circle
                  key={i}
                  cx={x(i)}
                  cy={y(+months[i].prets)}
                  r="6"
                  fill={i === last ? alertColour : ink}
                />
              ))}
            </svg>
          </div>
          <div className="between">
            <b>
              الذروة · {months[peak].mois_ar} {months[peak].annee} · {months[peak].prets}
            </b>
            <b className="alert">أكتوبر 2026 · {months[last].prets} حتى يوم 17 فقط</b>
          </div>
          <p className="note">
            نقسم إعارات 2026 على 9 أشهر و17 يومًا من أصل 31. كان المتوسط {n(k.prets_mois_2024, 1)} في 2024.
          </p>
          <a href="#loans" className="more">
            تفاصيل الإعارات والمدد ←
          </a>
        </Panel>
        <Panel title="أين نبدأ؟" cls="insights">
          <a href="#usage">
            <b>أولوية الشراء</b>
            <span>
              يتصدر قسم {best.categorie_ar} بمعدل {n(best.prets_par_livre, 2)} إعارة لكل كتاب مقابل{" "}
              {n(k.prets_par_livre, 2)} للمكتبة.
            </span>
          </a>
          {novel && (
            <a href="#collection">
              <b>الطلب على الروايات</b>
              <span>
                تمثل الروايات {pct(novel.part_fonds)} من الرصيد وتحصل على {pct(novel.part_prets)} من إعارات
                الأقسام.
              </span>
            </a>
          )}
          <a href="#shelves">
            <b>قبل قبول التبرعات</b>
            <span>
              تظهر فجوات في ترقيم {n(k.series_incompletes)} سلسلة، بينما يتوفر{" "}
              {n(k.titres_3_exemplaires_plus)} عنوانًا بثلاث نسخ أو أكثر.
            </span>
          </a>
        </Panel>
      </div>
      <Limits />
    </>
  );
}
function Collection() {
  const { data, cats } = useContext(ctx),
    bySize = desc(cats, "livres"),
    f = data.familles,
    a = data.auteurs_top.slice(0, 15),
    l = data.langues;
  return (
    <div className="split collection">
      <Panel
        title={"يتصدر قسم " + bySize[0].categorie_ar + " بـ " + n(bySize[0].livres) + " كتابًا"}
        note={
          "نعدّ " +
          n(sum(cats, "livres")) +
          " رقم تصنيف مختلفًا في الأقسام. قد يتكرر الرقم على أكثر من بطاقة. اختر قسمًا لتتبّعه."
        }
      >
        <Bars
          rows={bySize}
          label={(r) => r.categorie_ar}
          detail={(r) => r.famille_ar}
          value={(r) => +r.livres}
          colour={(r) => colours[r.famille_ar]}
          category
        />
      </Panel>
      <div className="stack">
        <Panel
          title={f[0].famille_ar + " أكبر مجموعة بحصة " + pct(f[0].part_fonds)}
          note="عدد الكتب في كل مجموعة حسب أرقام التصنيف"
        >
          <Bars
            rows={f}
            label={(r) => r.famille_ar}
            value={(r) => +r.livres}
            colour={(r) => colours[r.famille_ar]}
          />
        </Panel>
        <Panel
          title={pct(l[0].part) + " من النسخ باللغة " + l[0].langue_ar}
          note="تقدير من حروف العنوان ورقم التصنيف"
        >
          <Bars
            rows={l}
            label={(r) => r.langue_ar}
            value={(r) => +r.livres}
            format={(v, r) => n(v) + " · " + pct(r.part)}
          />
        </Panel>
        <Panel
          title={a[0]?.auteur_reference + " في الصدارة بـ " + a[0]?.titres + " عنوانًا"}
          note="أكثر 15 مؤلفًا حضورًا بعد تجميع صيغ الاسم واستبعاد البطاقات قيد المراجعة."
        >
          <Bars rows={a} label={(r) => r.auteur_reference} value={(r) => +r.titres} />
          <details>
            <summary>صيغ الأسماء المجمّعة</summary>
            {a
              .filter((r) => r.ecritures.includes("|"))
              .map((r) => (
                <p key={r.auteur_reference}>
                  <b>{r.auteur_reference}</b> · {r.ecritures}
                </p>
              ))}
          </details>
        </Panel>
      </div>
    </div>
  );
}
function Matrix() {
  const { s, k, cats, select, patch } = useContext(ctx);
  const x = d3
    .scaleLog()
    .domain([
      Math.min(
        15,
        d3.min(cats, (r) => +r.livres),
      ),
      Math.max(
        1400,
        d3.max(cats, (r) => +r.livres),
      ),
    ])
    .range([930, 40]);
  const max = Math.max(1.7, d3.max(cats, (r) => +r.prets_par_livre) + 0.24);
  const y = d3.scaleLinear([0, max], [526, 20]),
    mx = x(100),
    my = y(k.prets_par_livre);
  const labels = {
    "à renforcer": "يستحق التعزيز",
    pilier: "ركيزة",
    "à réévaluer": "يحتاج مراجعة",
    niche: "قسم صغير قليل الإعارة",
  };
  cats.forEach((r) => (labels[r.quadrant] = r.quadrant_ar));
  // Les numéros décalés évitent les collisions, les points restent aux positions exactes.
  const pts = cats.map((r, i) => ({ r, i, px: x(r.livres), py: y(r.prets_par_livre) }));
  const placed = [];
  for (const p of pts) {
    outer: for (let radius = 19; radius <= 250; radius += 6) {
      for (let j = 0; j < 16; j++) {
        const a = (j * Math.PI) / 8,
          tx = p.px + radius * Math.cos(a),
          ty = p.py + radius * Math.sin(a);
        if (tx < 52 || tx > 919 || ty < 35 || ty > 517 || Math.abs(ty - my - 20) < 20) continue;
        if (
          pts.some((q) => Math.hypot(q.px - tx, q.py - ty) < 18) ||
          placed.some((q) => Math.hypot(q.tx - tx, q.ty - ty) < 26)
        )
          continue;
        Object.assign(p, { tx, ty });
        placed.push(p);
        break outer;
      }
    }
  }
  return (
    <Panel
      title={
        cats.filter((r) => r.quadrant === "à renforcer").length + " من الأقسام الصغيرة تتجاوز متوسط المكتبة"
      }
      note="مصفوفة القرار · المحور الأفقي لوغاريتمي ويزداد نحو اليسار. الخطان عند 100 كتاب ومتوسط الإعارة لكل كتاب. لكل نقطة رقم في القائمة."
    >
      <div className="scroll" tabIndex="0" aria-label="المصفوفة، مرّر أفقيًا لعرضها كاملة">
        <svg
          className="chart matrix"
          viewBox="0 0 1000 585"
          role="group"
          aria-label="عدد الكتب مقابل الإعارات لكل كتاب"
        >
          <rect x="40" y="20" width="890" height="506" fill="#fafbfc" />
          <rect x={mx} y="20" width={930 - mx} height={my - 20} fill="#eef4f7" />
          <rect x="40" y={my} width={mx - 40} height={526 - my} fill="#f0f3f5" />
          {[0, 0.25, 0.5, k.prets_par_livre, 1, 1.25, 1.5].map((v) => (
            <g key={v}>
              <line
                x1="40"
                x2="930"
                y1={y(v)}
                y2={y(v)}
                stroke={v === k.prets_par_livre ? ink : "#dde5eb"}
                strokeDasharray={v === k.prets_par_livre ? "6 4" : undefined}
              />
              <text x="965" y={y(v) + 5}>
                {n(v, 2)}
              </text>
            </g>
          ))}
          {[20, 50, 100, 200, 500, 1000].map((v) => (
            <g key={v}>
              <line
                x1={x(v)}
                x2={x(v)}
                y1="20"
                y2="528"
                stroke={v === 100 ? ink : "#dde5eb"}
                strokeDasharray="6 4"
              />
              <text x={x(v)} y="550">
                {n(v)}
              </text>
            </g>
          ))}
          <text x="485" y="575">
            عدد الكتب في القسم
          </text>
          <text x="865" y="15">
            إعارة لكل كتاب
          </text>
          {Object.keys(labels).map((q, i) => (
            <text
              className="quad"
              key={q}
              x={i === 0 || i === 3 ? (930 + mx) / 2 : (40 + mx) / 2}
              y={i < 2 ? 48 : my + 25}
            >
              {labels[q]}
            </text>
          ))}
          {pts.map(({ r, i, px, py, tx, ty }) => {
            const c = r.categorie_ar,
              active = [s.cat, s.hover].includes(c);
            return (
              <g
                key={c}
                role="button"
                tabIndex="0"
                aria-label={c + " " + r.quadrant_ar}
                aria-pressed={s.cat === c}
                onClick={() => select(c)}
                onKeyDown={(e) => {
                  if (["Enter", " "].includes(e.key)) {
                    e.preventDefault();
                    select(c);
                  }
                }}
                onMouseEnter={() => patch({ hover: c })}
                onMouseLeave={() => patch({ hover: "" })}
              >
                <title>{c + " · " + r.livres + " · " + r.prets_par_livre}</title>
                <line x1={px} y1={py} x2={tx} y2={ty} stroke={ink} />
                <circle
                  cx={px}
                  cy={py}
                  r={active ? 8 : 5}
                  fill={colours[r.famille_ar]}
                  stroke={active ? ink : "white"}
                />
                <circle cx={tx} cy={ty} r="12" fill={active ? ink : "white"} stroke={ink} />
                <text x={tx} y={ty + 5} fill={active ? "white" : ink}>
                  {i + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="key">
        {cats.map((r, i) => (
          <Category key={r.classe} name={r.categorie_ar}>
            <b style={{ borderInlineStart: "5px solid " + colours[r.famille_ar] }}>
              {i + 1} · {r.categorie_ar}
            </b>
            <small>
              {r.famille_ar} · {r.quadrant_ar}
            </small>
            <small>
              {n(r.livres)} كتابًا · {n(r.prets_par_livre, 2)} إعارة لكل كتاب
            </small>
          </Category>
        ))}
      </div>
    </Panel>
  );
}
function Usage() {
  const { cats, k, data } = useContext(ctx),
    rate = desc(cats, "prets_par_livre"),
    gaps = desc(cats, "ecart_points");
  const small = rate.filter((r) => r.quadrant === "à renforcer").slice(0, 3);
  const add = [...small, ...gaps.filter((r) => r.quadrant === "pilier")].slice(0, 3);
  const review = rate
    .filter((r) => r.quadrant === "à réévaluer")
    .reverse()
    .slice(0, 3);
  const top = desc(cats, "prets").slice(0, 8),
    years = [2024, 2025, 2026],
    scale = d3.max(top, (r) => d3.max(years, (y) => +r["prets_mois_" + y]));
  const high = d3.max(cats, (r) => Math.max(r.part_fonds, r.part_prets));
  return (
    <div className="stack">
      <Panel
        title={
          "الأولوية لقسم " + add[0]?.categorie_ar + " · " + n(add[0]?.prets_par_livre, 2) + " إعارة لكل كتاب"
        }
        note={
          "التوصيات مبنية على " +
          n(k.prets_total_categories) +
          " إعارة مصنفة و" +
          n(sum(cats, "livres")) +
          " رقم تصنيف. المتوسط " +
          n(k.prets_par_livre, 2) +
          " إعارة لكل كتاب."
        }
      >
        <div className="split recs">
          {[add, review].map((list, i) => (
            <div key={i}>
              <h3>{i ? "لنراجع العرض قبل شراء المزيد" : "لنطلب عناوين إضافية"}</h3>
              <p className="note">
                {i
                  ? "أقل المعدلات بين الأقسام التي تضم 100 كتاب فأكثر. افحصوا سهولة الوصول إليها قبل سحب أي كتاب."
                  : "نبدأ بالأقسام الصغيرة فوق المتوسط، ثم بأكبر فائض في حصة الإعارات بين الركائز."}
              </p>
              {list.map((r) => (
                <Category key={r.classe} name={r.categorie_ar}>
                  <b>{r.categorie_ar}</b>
                  <span>
                    {n(r.prets)} إعارة لـ {n(r.livres)} كتابًا · {n(r.prets_par_livre, 2)} لكل كتاب
                  </span>
                  <small>
                    {r.quadrant === "pilier"
                      ? "حصة الإعارات تفوق حصة الرصيد بـ " + n(r.ecart_points, 1) + " نقطة مئوية"
                      : r.quadrant_ar}
                  </small>
                </Category>
              ))}
            </div>
          ))}
        </div>
        <details>
          <summary>دليل التبرعات للأقسام المقترحة</summary>
          {add.map((r) => {
            const authors = d3
              .rollups(
                data.catalogue.filter(
                  (t) => t.categorie_ar === r.categorie_ar && t.auteur_reference && t.a_verifier === "False",
                ),
                (v) => v.length,
                (t) => t.auteur_reference,
              )
              .sort((a, b) => b[1] - a[1])
              .slice(0, 3);
            const missing = data.series.filter((t) => t.categorie_ar === r.categorie_ar && +t.nb_manquants);
            return (
              <div key={r.classe}>
                <h3>{r.categorie_ar}</h3>
                <p>
                  مؤلفون حاضرون في الرفوف حسب عدد النسخ، دون بيانات عن شعبية المؤلف ·{" "}
                  {authors.map(([a, v]) => a + " (" + v + ")").join("، ")}
                </p>
                <p>
                  {missing.length
                    ? "الأجزاء المطلوبة · " +
                      missing.map((t) => t.titre_oeuvre + " (" + t.volumes_manquants + ")").join("، ")
                    : "لا تظهر أجزاء مفقودة في القائمة."}
                </p>
              </div>
            );
          })}
        </details>
      </Panel>
      <div className="split">
        <Panel
          title={"أكبر فارق لصالح " + gaps[0].categorie_ar + " · " + n(gaps[0].ecart_points, 1) + " نقطة"}
          note="حصة كل قسم من الرصيد ومن الإعارات المصنفة، بترتيب الفارق."
        >
          <div className="pair head">
            <b>القسم</b>
            <b>الرصيد ثم الإعارات</b>
            <b>النسب</b>
          </div>
          {gaps.map((r) => (
            <Category cls="pair" name={r.categorie_ar} key={r.classe}>
              <span>{r.categorie_ar}</span>
              <span>
                {["part_fonds", "part_prets"].map((v, i) => (
                  <i key={v} style={{ width: (r[v] / high) * 100 + "%", background: i ? ink : sky }} />
                ))}
              </span>
              <span>
                <bdi>{pct(r.part_fonds)}</bdi>
                <bdi>{pct(r.part_prets)}</bdi>
              </span>
            </Category>
          ))}
        </Panel>
        <Panel
          title={
            rate.filter((r) => +r.prets_par_livre < 0.1).length + " أقسام تسجّل أقل من 0.10 إعارة لكل كتاب"
          }
          note={
            "الخط العمودي يمثل متوسط المكتبة · " +
            n(k.prets_par_livre, 2) +
            " إعارة لكل كتاب. قسم بلا إعارات · " +
            rate
              .filter((r) => !+r.prets)
              .map((r) => r.categorie_ar)
              .join("، ")
          }
        >
          <div className="pair head">
            <b>القسم</b>
            <b>إعارات لكل كتاب</b>
            <b>المعدل</b>
          </div>
          <div className="rates">
            <Bars
              rows={rate}
              label={(r) => r.categorie_ar}
              value={(r) => +r.prets_par_livre}
              format={(v) => n(v, 2)}
              category
              reference={k.prets_par_livre}
            />
          </div>
        </Panel>
      </div>
      <Matrix />
      <Panel
        title={"يتصدر قسم " + top[0].categorie_ar + " الأقسام الثمانية الأكثر إعارة"}
        note="متوسط الإعارات شهريًا لكل سنة، بمقياس موحّد. ينتهي عام 2026 في 17 أكتوبر وتُحسب حصته من الشهر."
      >
        <div className="multiples">
          {top.map((r) => (
            <div key={r.classe}>
              <Category name={r.categorie_ar} />
              {years.map((y) => (
                <div className="trend" key={y}>
                  <span>
                    {y}
                    {y === 2026 ? " *" : ""}
                  </span>
                  <i
                    style={{
                      width: (r["prets_mois_" + y] / scale) * 100 + "%",
                      background: y === 2026 ? ink : sky,
                    }}
                  />
                  <bdi>{n(r["prets_mois_" + y], 2)}</bdi>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
function Chart({ rows, type }) {
  const { s, patch } = useContext(ctx),
    duration = type === "duration",
    season = type === "season";
  const xs = d3.scaleBand(d3.range(season ? 12 : rows.length), [944, 20]).padding(duration ? 0.09 : 0.22);
  const y = d3.scaleLinear([0, d3.max(rows, (r) => +r.prets)], [242, 32]).nice();
  const peak = d3.maxIndex(rows, (r) => +r.prets);
  const low = d3.minIndex(rows, (r) => (r.mois_incomplet === "True" ? Infinity : +r.prets));
  const mid = (i) => xs(i) + xs.bandwidth() / 2;
  const selected = rows.find((r) => (duration ? r.jours === s.duration : r.mois === s.month));
  const describe = (r) =>
    duration
      ? (r.jours === "91" ? "91 يومًا فأكثر" : r.jours + " يومًا") + " · " + r.prets + " إعارة"
      : r.mois_ar +
        " " +
        r.annee +
        " · " +
        r.prets +
        " إعارة" +
        (r.mois_incomplet === "True" ? " حتى 17 أكتوبر فقط" : "") +
        " · المتوسط " +
        n(r.moyenne_3_mois, 1);
  const years = ["2024", "2025", "2026"],
    styles = ["7 4", "2 4", "none"];
  const choose = (r) => patch(duration ? { duration: r.jours } : { month: r.mois });
  const line = d3
    .line()
    .x((r, i) => mid(i))
    .y((r) => y(r.moyenne_3_mois));
  return (
    <>
      {season && (
        <div className="legend">
          {years.map((a, i) => (
            <span key={a}>
              <svg width="42" height="10">
                <line
                  x1="0"
                  x2="42"
                  y1="5"
                  y2="5"
                  stroke={[ink, "#54798e", "#020817"][i]}
                  strokeDasharray={styles[i]}
                  strokeWidth="3"
                />
              </svg>{" "}
              {a}
              {i === 2 ? " حتى 17 أكتوبر" : ""}
            </span>
          ))}
        </div>
      )}
      <div className="scroll" tabIndex="0" aria-label="مرّر الرسم أفقيًا لرؤية باقي القيم">
        <svg
          className="chart"
          viewBox="0 0 1000 290"
          role="img"
          aria-label={duration ? "توزيع مدد الإعارة بالأيام" : "الإعارات الشهرية"}
        >
          {y.ticks(5).map((v) => (
            <g key={v}>
              <line x1="20" x2="944" y1={y(v)} y2={y(v)} stroke="#e2e8f0" />
              <text x="972" y={y(v) + 5}>
                {v}
              </text>
            </g>
          ))}
          {(season ? rows.slice(0, 12) : rows).map((r, i) => {
            const label = season
              ? r.mois_ar
              : duration
                ? (i % 10 === 0 && i < 90) || i === 7 || i === 14
                  ? i
                  : i === 91
                    ? "91+"
                    : ""
                : i % 3 === 0
                  ? r.mois
                  : "";
            return (
              <text key={i} x={mid(i)} y="269" direction="ltr">
                {label}
              </text>
            );
          })}
          {season ? (
            years.map((a, j) => {
              const series = rows.filter((r) => r.annee === a);
              const colour = [ink, "#54798e", "#020817"][j];
              return (
                <g key={a}>
                  <path
                    d={d3
                      .line()
                      .x((r) => mid(+r.mois_num - 1))
                      .y((r) => y(r.prets))(series.filter((r) => r.mois_incomplet !== "True"))}
                    fill="none"
                    stroke={colour}
                    strokeWidth="3"
                    strokeDasharray={styles[j]}
                  />
                  {series.map((r, i) => (
                    <circle
                      key={i}
                      cx={mid(i)}
                      cy={y(r.prets)}
                      r={r.mois_incomplet === "True" ? 6 : 4}
                      fill={r.mois_incomplet === "True" ? alertColour : colour}
                      onClick={() => choose(r)}
                    >
                      <title>{describe(r)}</title>
                    </circle>
                  ))}
                </g>
              );
            })
          ) : (
            <>
              {rows.map((r, i) => (
                <g key={i} onClick={() => choose(r)}>
                  <rect
                    x={xs(i)}
                    y={y(r.prets)}
                    width={xs.bandwidth()}
                    height={242 - y(r.prets)}
                    fill={r.mois_incomplet === "True" ? alertColour : i === peak ? ink : sky}
                    stroke={duration && i === 91 ? ink : "none"}
                    strokeWidth="2"
                  />
                  {(duration ? [7, 14, 91] : [peak, low, rows.length - 1]).includes(i) && (
                    <text
                      x={mid(i)}
                      y={y(duration ? +r.prets : Math.max(+r.prets, +r.moyenne_3_mois)) - 17}
                      fontWeight="700"
                    >
                      {r.prets}
                    </text>
                  )}
                  <rect x={xs(i)} y="20" width={xs.bandwidth()} height="222" fill="transparent">
                    <title>{describe(r)}</title>
                  </rect>
                </g>
              ))}
              {!duration && (
                <path d={line(rows)} stroke={ink} strokeWidth="3" fill="none" pointerEvents="none" />
              )}
            </>
          )}
        </svg>
      </div>
      {selected && <p role="status">{describe(selected)}</p>}
      {!season && (
        <details>
          <summary>{duration ? "عدد الإعارات لكل مدة" : "الأرقام الشهرية والمتوسط المتحرك"}</summary>
          <div className="values">
            {rows.map((r, i) => (
              <span key={i}>{describe(r)}</span>
            ))}
          </div>
        </details>
      )}
    </>
  );
}
function Calendar() {
  const { s, patch, data } = useContext(ctx),
    days = data.prets_jour.filter((r) => r.annee === s.year);
  const off = +data.prets_jour_semaine.find((r) => r.jour_ar === days[0].jour_ar).ordre;
  const thresholds = [0, 1, 3, 6, 10];
  const active = days.find((r) => r.date === s.day);
  return (
    <Panel
      title={n(days.filter((r) => +r.prets === 0).length) + " يومًا بلا إعارة في الفترة المسجلة من " + s.year}
      note="كل عمود أسبوع يبدأ بالسبت. الأرقام أعلى التقويم للأشهر. الخانات البيضاء خارج الفترة. اختر يومًا لمعرفة العدد."
    >
      <div className="between">
        <div className="tabs">
          {["2024", "2025", "2026"].map((a) => (
            <button key={a} aria-pressed={s.year === a} onClick={() => patch({ year: a, day: "" })}>
              {a}
            </button>
          ))}
        </div>
        <div className="legend">
          {["0", "1–2", "3–5", "6–9", "10+"].map((t, i) => (
            <span key={t}>
              <i style={{ background: heat[i] }} />
              <bdi>{t}</bdi>
            </span>
          ))}
        </div>
        <span role="status">
          {active ? (
            <>
              {active.jour_ar} <bdi>{active.date}</bdi> · {active.prets} إعارة
            </>
          ) : (
            "عدد الإعارات اليومية"
          )}
        </span>
      </div>
      <div className="scroll" tabIndex="0" aria-label="تقويم الإعارات">
        <div
          className="calendar"
          style={{ gridTemplateColumns: "72px repeat(" + Math.ceil((days.length + off) / 7) + ", 1fr)" }}
        >
          {data.prets_jour_semaine.map((r, i) => (
            <span key={i} style={{ gridRow: i + 2, gridColumn: 1 }}>
              {r.jour_ar}
            </span>
          ))}
          {days.map((r, i) => {
            const col = 2 + Math.floor((i + off) / 7),
              level = d3.bisectRight(thresholds, +r.prets) - 1,
              desc = r.date + " · " + r.prets + " إعارة";
            return (
              <React.Fragment key={r.date}>
                {r.date.endsWith("-01") && (
                  <b style={{ gridRow: 1, gridColumn: col }}>{+r.date.slice(5, 7)}</b>
                )}
                <button
                  style={{ gridRow: 2 + ((i + off) % 7), gridColumn: col, background: heat[level] }}
                  title={desc}
                  aria-label={desc}
                  aria-pressed={s.day === r.date}
                  onClick={() => patch({ day: r.date })}
                  onFocus={() => patch({ day: r.date })}
                />
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}
function Loans() {
  const { data, k } = useContext(ctx),
    m = data.prets_mois,
    d = data.durees,
    w = data.prets_jour_semaine;
  const peak = desc(m, "prets")[0],
    low = desc(
      m.filter((r) => r.mois_incomplet === "False"),
      "prets",
    ).at(-1);
  const best = d3.maxIndex(w, (r) => +r.moyenne_par_jour_avec_pret);
  const janSep = (a) =>
    sum(
      m.filter((r) => r.annee === a && +r.mois_num <= 9),
      "prets",
    );
  return (
    <div className="stack">
      <Panel
        title={"بلغت الإعارات ذروتها في " + peak.mois_ar + " " + peak.annee + " بـ " + peak.prets + " إعارة"}
        note="الأعمدة للإعارات والخط لمتوسط ثلاثة أشهر متمركزة حول كل شهر. عند الطرفين نحسب شهرين فقط."
      >
        <div className="between">
          <b>
            أدنى شهر مكتمل · {low.mois_ar} {low.annee} · {low.prets} إعارة
          </b>
          <b className="alert">أكتوبر 2026 غير مكتمل · {m.at(-1).prets} إعارة حتى يوم 17 فقط</b>
        </div>
        <Chart rows={m} type="months" />
      </Panel>
      <Panel
        title={
          "من يناير إلى سبتمبر · " +
          n(janSep("2026")) +
          " إعارة في 2026 مقابل " +
          n(janSep("2025")) +
          " في 2025"
        }
        note="الفترة نفسها من كل سنة. النقطة المنفصلة لأكتوبر 2026 الجزئي."
      >
        <Chart rows={m} type="season" />
      </Panel>
      <Calendar />
      <Panel
        title={
          "يوم " + w[best].jour_ar + " يسجل أعلى متوسط · " + w[best].moyenne_par_jour_avec_pret + " إعارة"
        }
        note="المتوسط يشمل الأيام التي سُجلت فيها إعارة واحدة على الأقل. عدد هذه الأيام تحت كل اسم."
      >
        <Bars
          rows={w}
          label={(r) => r.jour_ar}
          detail={(r) => r.jours_avec_pret + " يومًا"}
          value={(r) => +r.moyenne_par_jour_avec_pret}
          format={(v) => n(v, 2)}
          active={best}
        />
      </Panel>
      <Panel
        title={
          "المدة الوسيطة " +
          n(k.duree_mediane_jours) +
          " يومًا و" +
          pct(k.part_plus_30_jours) +
          " من الإعارات تتجاوز 30 يومًا"
        }
        note={
          "مدة الإعارة بالأيام من أصل " +
          n(sum(d, "prets")) +
          " إعارة معلومة المدة. العمود المؤطّر يجمع كل المدد من 91 يومًا فصاعدًا."
        }
      >
        <div className="between">
          {[7, 14, 91].map((v) => (
            <b key={v}>
              {v} يومًا{v === 91 ? " فأكثر" : ""} · {d.find((r) => +r.jours === v).prets} إعارة
            </b>
          ))}
        </div>
        <Chart rows={d} type="duration" />
        <div className="legend">
          {data.durees_tranches.map((r, i) => (
            <span key={i}>
              <bdi>
                {r.tranche.split(" ")[0]}
                {i === 5 ? "+" : ""}
              </bdi>{" "}
              يومًا · <bdi>{pct(r.part)}</bdi>
            </span>
          ))}
        </div>
      </Panel>
      <Limits />
    </div>
  );
}
function Shelves() {
  const { data, s, k } = useContext(ctx),
    filter = (r) => !s.cat || r.categorie_ar === s.cat;
  const items = data.exemplaires.filter((r) => +r.exemplaires >= 3 && filter(r));
  const series = data.series.filter((r) => +r.nb_manquants && filter(r));
  const dist = data.exemplaires_distribution;
  return (
    <div className="stack">
      <div className="split">
        <Panel
          title={n(dist[0].titres) + " عنوانًا بنسخة واحدة في المكتبة"}
          note="نعدّ العنوان الموحّد لكل قسم وجزء على حدة. نستبعد البطاقات بلا عنوان."
        >
          <Bars
            rows={dist}
            label={(r) => (r.exemplaires === "5 et plus" ? "5 نسخ فأكثر" : r.exemplaires + " من النسخ")}
            value={(r) => +r.titres}
          />
        </Panel>
        <Panel
          title={
            items.length
              ? items[0].titre_oeuvre + " في الصدارة بـ " + items[0].exemplaires + " نسخة"
              : "لا توجد عناوين بثلاث نسخ في القسم"
          }
        >
          <p>تحققوا من الطبعات وحالة الكتب قبل نقل النسخ الزائدة. لا يبيّن السجل عدد إعارات كل عنوان.</p>
          <p>
            يتوفر {n(k.titres_3_exemplaires_plus)} عنوانًا بثلاث نسخ فأكثر في المكتبة. يشير الرمز{" "}
            <bdi>-b</bdi> إلى بطاقة ثانية تحمل رقم التصنيف نفسه.
          </p>
          <button className="more" onClick={() => document.getElementById("series-list").scrollIntoView()}>
            عرض السلاسل الناقصة ↓
          </button>
        </Panel>
      </div>
      <Panel
        title={items.length + " عنوانًا بثلاث نسخ فأكثر" + (s.cat ? " في " + s.cat : "")}
        note="عدد النسخ وأرقام التصنيف لكل عنوان."
      >
        <div className="long">
          {items.map((r) => (
            <div className="copy" key={r.cotes}>
              <div className="bar">
                <b>
                  {r.titre_oeuvre} {r.volume && "· ج " + r.volume}
                </b>
                <span className="track">
                  <i
                    style={{
                      width: (r.exemplaires / items[0].exemplaires) * 100 + "%",
                      background: r === items[0] ? ink : sky,
                    }}
                  />
                </span>
                <bdi>{r.exemplaires}</bdi>
              </div>
              <Category name={r.categorie_ar} />　<bdi dir="ltr">{r.cotes}</bdi>
            </div>
          ))}
        </div>
      </Panel>
      <div id="series-list">
        <Panel
          title={series.length + " سلسلة فيها أجزاء غير مسجلة" + (s.cat ? " في " + s.cat : "")}
          note="نبحث عن الفجوات من الجزء الأول حتى أعلى رقم مسجل. قد يكون الجزء موجودًا بعنوان مختلف. تحقّقوا قبل الطلب."
        >
          <GridTable
            heads={["السلسلة", "القسم", "الأجزاء الموجودة", "الأجزاء الناقصة"]}
            rows={series.map((r) => [
              r.titre_oeuvre,
              <Category name={r.categorie_ar} />,
              <bdi dir="ltr">{r.volumes_presents}</bdi>,
              <bdi className="alert" dir="ltr">
                {r.volumes_manquants}
              </bdi>,
            ])}
          />
        </Panel>
      </div>
    </div>
  );
}
function Catalogue() {
  const { data, cats, s, patch } = useContext(ctx);
  const q = s.query.trim(),
    t = normaliser(q),
    a = normaliser(s.author);
  const isCode = /^\d+\.\d+(?:-b)?$/.test(q);
  const rows = data.catalogue.filter(
    (r) =>
      (!s.cat || s.cat === r.categorie_ar) &&
      (!s.family || s.family === r.famille_ar) &&
      (!s.language || s.language === r.langue_ar) &&
      r.a.includes(a) &&
      (isCode ? r.book_id === q || r.id_unique === q : r.t.includes(t) || (!a && r.recherche.includes(t))),
  );
  const exact = rows.filter((r) => r.t === t && t);
  // Garder ensemble les exemplaires du titre exact avant les parties et les titres proches.
  if (exact.length) rows.sort((left, right) => Number(right.t === t) - Number(left.t === t));
  const update = (u) => patch({ ...u, offset: 0, issuePage: 0 });
  const reset = () => update({ cat: "", family: "", language: "", query: "", author: "" });
  const submit = (e) => {
    e.preventDefault();
    const heading = document.getElementById("count");
    heading.focus();
    heading.scrollIntoView({ block: "start" });
  };
  return (
    <div className="stack">
      <form className="panel filters" onSubmit={submit}>
        <label>
          العنوان أو رقم التصنيف
          <input
            type="search"
            value={s.query}
            placeholder="مثال · الايام أو 840.10"
            onChange={(e) => update({ query: e.target.value })}
          />
        </label>
        <label>
          المؤلف
          <input
            type="search"
            value={s.author}
            placeholder="مثال · اجاثا كريستى"
            onChange={(e) => update({ author: e.target.value })}
          />
        </label>
        <Select
          label="المجموعة"
          items={data.familles.map((r) => r.famille_ar)}
          value={s.family}
          change={(family) => update({ family, cat: "" })}
        />
        <Select
          label="القسم"
          items={cats.filter((r) => !s.family || r.famille_ar === s.family).map((r) => r.categorie_ar)}
          value={s.cat}
          change={(cat) => update({ cat })}
        />
        <Select
          label="اللغة"
          items={data.langues.map((r) => r.langue_ar)}
          value={s.language}
          change={(language) => update({ language })}
        />
        <div className="actions">
          <button className="btn" type="submit">
            بحث
          </button>
          <button type="button" onClick={reset}>
            مسح الكل
          </button>
        </div>
      </form>
      <section className="panel">
        <h2 id="count" tabIndex="-1" aria-live="polite">
          {n(rows.length)} نتيجة من {n(data.catalogue.length)} بطاقة
        </h2>
        {exact.length > 0 && (
          <p className="exact">
            مطابقة تامة للعنوان بعد التوحيد · {n(exact.length)}
            {exact.length <= 10 && (
              <>
                <bdi dir="ltr">{exact.map((r) => r.book_id).join(" · ")}</bdi>
              </>
            )}
          </p>
        )}
        <p className="note">
          كل سطر لنسخة. عدد النسخ يخص العنوان في القسم والجزء نفسه. يُقبل البحث بلا همزات أو حركات. أدخل رقم
          التصنيف كاملًا.
        </p>
        <Pager field="offset" start={s.offset} count={rows.length} />
        <GridTable
          heads={["رقم التصنيف", "العنوان", "المؤلف", "القسم", "عدد النسخ"]}
          rows={rows.slice(s.offset, s.offset + 20).map((r) => [
            <bdi dir="ltr">{r.book_id}</bdi>,
            <>
              <b>{r.title || "عنوان غير مسجل"}</b>
              {r.motif_ar && <small className="alert">{r.motif_ar}</small>}
            </>,
            r.auteur_reference,
            <Category name={r.categorie_ar} />,
            r.exemplaires_du_titre,
          ])}
        />
        <Pager field="offset" start={s.offset} count={rows.length} />
      </section>
    </div>
  );
}
function exporter(rows, date) {
  const fields = ["id_unique", "categorie_ar", "motif_ar", "author", "title"];
  const clean = (x) => (/^[\s]*[=+@-]/.test(x) ? "'" + x : x);
  const body = d3.csvFormatRows([
    ["المعرف نصًا", "القسم", "سبب المراجعة", "المؤلف", "العنوان", "تاريخ البيانات"],
    ...rows.map((r) => [...fields.map((f) => clean(r[f])), date]),
  ]);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\ufeff" + body], { type: "text/csv;charset=utf-8;" }));
  link.download = "iqraa-" + date + "-" + rows.length + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}
function Quality() {
  const { cats, data, s, patch, k } = useContext(ctx),
    all = data.anomalies;
  const reasons = d3
    .rollups(
      all,
      (v) => v.length,
      (r) => r.motif_ar,
    )
    .sort((a, b) => b[1] - a[1]);
  const reasonsKey = new Map(all.map((r) => [r.motif_ar, r.motif_verification]));
  const rows = all.filter(
    (r) => (!s.cat || s.cat === r.categorie_ar) && (!s.reason || s.reason === r.motif_ar),
  );
  const log = data.journal_nettoyage,
    heatRows = desc(cats, "a_verifier");
  const mapping = d3.index(data.anomalies_par_categorie, (r) => r.categorie_ar);
  const reasonNames = {
    R1: "إزالة النص الدخيل «ضمان مال»",
    R2: "توحيد المسافات",
    R3: "حذف علامات ترقيم بدل الاسم",
  };
  const change = (u) => patch({ ...u, issuePage: 0 });
  const show = (cat, reason) => {
    change({ cat, reason, family: "" });
    document.getElementById("issues").scrollIntoView();
  };
  return (
    <div className="stack">
      <div className="split">
        <Panel title="بطاقات تحتاج إلى تحقق يدوي">
          <strong className="number alert">{n(all.length)}</strong>
          <h3>
            {pct(all.length / k.exemplaires)} من {n(k.exemplaires)} بطاقة
          </h3>
          <p>ابدؤوا بالعنوان والمؤلف على الغلاف. راجعوا أرقام التصنيف المكررة قبل تغييرها.</p>
          <button className="btn" onClick={() => document.getElementById("issues").scrollIntoView()}>
            فتح قائمة المراجعة ↓
          </button>
        </Panel>
        <Panel
          title={reasons.length ? reasons[0][0] + " في " + reasons[0][1] + " بطاقة" : "لا توجد بطاقات معلّقة"}
          note="نحتسب سببًا واحدًا لكل بطاقة. اختر سببًا لعرض قائمته."
        >
          <Bars rows={reasons} value={(r) => r[1]} label={(r) => r[0]} action={(r) => show(s.cat, r[0])} />
        </Panel>
      </div>
      <div id="issues">
        <Panel
          title={n(rows.length) + " بطاقة في قائمة المراجعة"}
          note="تصدير كل النتائج المطابقة. عند فتح الملف حدّد نوع المعرّف كنص لحفظ الأصفار. تدل اللاحقة ‎-b على الرقم المكرّر."
        >
          <div className="tools">
            <Select
              label="القسم"
              items={cats.map((r) => r.categorie_ar)}
              value={s.cat}
              change={(cat) => change({ cat, family: "" })}
            />
            <Select
              label="السبب"
              items={reasons.map((r) => r[0])}
              value={s.reason}
              change={(reason) => change({ reason })}
            />
            <button onClick={() => change({ reason: "", cat: "" })}>مسح المرشحات</button>
            <button className="btn" disabled={!rows.length} onClick={() => exporter(rows, k.date_donnees)}>
              تصدير CSV ({rows.length})
            </button>
          </div>
          <Pager field="issuePage" start={s.issuePage} count={rows.length} />
          <GridTable
            heads={["المعرّف", "العنوان", "المؤلف", "القسم", "سبب المراجعة"]}
            rows={rows
              .slice(s.issuePage, s.issuePage + 20)
              .map((r) => [
                <bdi dir="ltr">{r.id_unique}</bdi>,
                r.title,
                r.author,
                <Category name={r.categorie_ar} />,
                r.motif_ar,
              ])}
          />
          <Pager field="issuePage" start={s.issuePage} count={rows.length} />
        </Panel>
      </div>
      <Panel
        title={
          heatRows[0].categorie_ar + " أكثر الأقسام احتياجًا للمراجعة · " + heatRows[0].a_verifier + " بطاقة"
        }
        note="كل الأقسام · تزداد شدة اللون مع العدد. اختر خلية لفتح البطاقات المطابقة."
      >
        <div className="scroll" tabIndex="0">
          <table className="heat">
            <thead>
              <tr>
                <th>القسم</th>
                {reasons.map(([mot]) => (
                  <th key={mot}>{mot}</th>
                ))}
                <th>المجموع</th>
              </tr>
            </thead>
            <tbody>
              {heatRows.map((r) => (
                <tr key={r.classe}>
                  <th>
                    <Category name={r.categorie_ar} />
                  </th>
                  {reasons.map(([mot]) => {
                    const v = +mapping.get(r.categorie_ar)[reasonsKey.get(mot)],
                      level = d3.bisectRight([1, 3, 6, 15], v);
                    return (
                      <td key={mot}>
                        <button
                          disabled={!v}
                          style={{ background: heat[level], color: level > 2 ? "white" : "#020817" }}
                          aria-label={r.categorie_ar + " · " + mot + " · " + v}
                          onClick={() => show(r.categorie_ar, mot)}
                        >
                          {v}
                        </button>
                      </td>
                    );
                  })}
                  <td>{r.a_verifier}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel
        title={"سجل التنظيف · " + n(log.length) + " تعديلًا آليًا في المكتبة"}
        note="تبقى البيانات الأصلية محفوظة. لا تُصحّح الحالات الملتبسة تلقائيًا."
      >
        <GridTable
          heads={["رقم التصنيف", "الحقل", "قبل", "بعد", "القاعدة"]}
          rows={log.map((r) => [
            <bdi dir="ltr">{r.book_id}</bdi>,
            r.champ === "title" ? "العنوان" : "المؤلف",
            r.avant,
            r.apres || "فارغ",
            reasonNames[r.regle.slice(0, 2)],
          ])}
        />
      </Panel>
    </div>
  );
}
charger()
  .then((data) => ReactDOM.createRoot(document.getElementById("root")).render(<App data={data} />))
  .catch((err) => {
    document.getElementById("root").textContent =
      "تعذّر تحميل الجداول. تحقق من وجود ملفات البيانات ثم أعد تحميل الصفحة.";
    console.error(err);
  });
