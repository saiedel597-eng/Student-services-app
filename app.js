const KEY = "university_portal_requests_v2";
const states = ["تم استلام الطلب", "قيد المراجعة", "مطلوب استكمال بيانات", "مكتمل وجاهز"];
const $ = id => document.getElementById(id);

function seed() {
  return [{
    id: 1,
    ref: "UNI-26000001",
    name: "أحمد محمد",
    code: "2026001",
    service: "بيان درجات",
    details: "طلب تجريبي لمعاينة النظام",
    status: "قيد المراجعة",
    created: new Date().toISOString(),
    history: [
      { status: "تم استلام الطلب", note: "تم إنشاء الطلب إلكترونيًا", actor: "أحمد محمد", at: new Date(Date.now() - 3600000).toISOString() },
      { status: "قيد المراجعة", note: "تم تحويل الطلب إلى الموظف المختص", actor: "موظف شؤون الطلاب", at: new Date().toISOString() }
    ]
  }];
}

function getData() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v : seed();
  } catch {
    return seed();
  }
}

let requests = getData();
function save() { localStorage.setItem(KEY, JSON.stringify(requests)); }
function esc(s = "") { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function toast(s) { const t = $("toast"); t.textContent = s; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 2300); }
function cls(s) { return s === "مكتمل وجاهز" ? "good" : s === "مطلوب استكمال بيانات" ? "warn" : ""; }

function filterList(list, query, status) {
  const q = (query || "").trim().toLowerCase();
  return list.filter(r => {
    const matchStatus = !status || r.status === status;
    const matchQuery = !q || [r.ref, r.name, r.code, r.service].some(v => String(v).toLowerCase().includes(q));
    return matchStatus && matchQuery;
  });
}

function card(r, employee = false) {
  const info = `<div>
    <strong>${esc(r.service)} — ${esc(r.name)}</strong>
    <small>المرجع: <span class="mono">${esc(r.ref)}</span> · الرقم الجامعي: ${esc(r.code)} · ${new Date(r.created).toLocaleString("ar-EG")}</small>
    ${r.details ? `<small class="detail-line">تفاصيل: ${esc(r.details)}</small>` : ""}
  </div>`;
  const controls = employee
    ? `<div class="actions emp-actions">
        <span class="status ${cls(r.status)}">${esc(r.status)}</span>
        <select id="st-${r.id}">${states.map(s => `<option ${s === r.status ? "selected" : ""}>${s}</option>`).join("")}</select>
        <input id="nt-${r.id}" class="note-input" placeholder="ملاحظة للطالب (اختياري)">
        <button onclick="changeStatus(${r.id})">حفظ التحديث</button>
      </div>`
    : `<div class="actions">
        <span class="status ${cls(r.status)}">${esc(r.status)}</span>
        <button class="copy-btn" onclick="copyRef('${esc(r.ref)}')">نسخ المرجع</button>
      </div>`;
  return `<article class="item">${info}${controls}</article>`;
}

function render() {
  const empFiltered = filterList(requests, $("empSearch").value, $("empFilter").value);
  const admFiltered = filterList(requests, $("admSearch").value, $("admFilter").value);

  $("studentList").innerHTML = requests.length ? requests.map(r => card(r)).join("") : '<div class="empty">لا توجد طلبات مسجلة بعد.</div>';
  $("employeeList").innerHTML = empFiltered.length ? empFiltered.map(r => card(r, true)).join("") : '<div class="empty">لا توجد طلبات مطابقة.</div>';
  $("adminList").innerHTML = admFiltered.length ? admFiltered.map(r => card(r)).join("") : '<div class="empty">لا توجد معاملات مطابقة.</div>';

  const n = requests.length,
    p = requests.filter(r => ["تم استلام الطلب", "قيد المراجعة"].includes(r.status)).length,
    w = requests.filter(r => r.status === "مطلوب استكمال بيانات").length,
    d = requests.filter(r => r.status === "مكتمل وجاهز").length;

  $("stats").innerHTML = [["إجمالي الطلبات", n], ["قيد الإجراء", p], ["تحتاج استكمالًا", w], ["مكتملة", d]]
    .map(([a, b]) => `<div class="stat"><small>${a}</small><b>${b}</b></div>`).join("");
}

function initFilters() {
  const opts = '<option value="">كل الحالات</option>' + states.map(s => `<option value="${s}">${s}</option>`).join("");
  $("empFilter").innerHTML = opts;
  $("admFilter").innerHTML = opts;
  ["empSearch", "admSearch"].forEach(id => $(id).oninput = render);
  ["empFilter", "admFilter"].forEach(id => $(id).onchange = render);
}

document.querySelectorAll(".role").forEach(b => b.onclick = () => {
  document.querySelectorAll(".role").forEach(x => x.classList.toggle("active", x === b));
  document.querySelectorAll(".screen").forEach(x => x.classList.toggle("active", x.id === b.dataset.role));
  render();
});

document.querySelectorAll("[data-refresh]").forEach(b => b.onclick = () => {
  requests = getData();
  render();
  toast("تم تحديث البيانات");
});

$("newRequest").onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target),
    name = f.get("name").trim(),
    code = f.get("code").trim(),
    service = f.get("service"),
    details = (f.get("details") || "").trim();
  const ref = "UNI-" + String(Date.now()).slice(-8);
  const r = {
    id: Date.now(), ref, name, code, service, details,
    status: states[0],
    created: new Date().toISOString(),
    history: [{ status: states[0], note: "تم إنشاء الطلب إلكترونيًا", actor: name, at: new Date().toISOString() }]
  };
  requests.unshift(r);
  save();
  render();
  $("createMsg").textContent = "تم إنشاء الطلب بنجاح. الرقم المرجعي: " + ref;
  $("trackCode").value = ref;
  e.target.reset();
  track(ref);
  toast("تم تسجيل الطلب التجريبي");
};

function track(ref) {
  const r = requests.find(x => x.ref.toLowerCase() === ref.trim().toLowerCase());
  if (!r) { $("trackResult").textContent = "لم يتم العثور على طلب بهذا الرقم المرجعي."; return; }
  $("trackResult").innerHTML = `
    <div class="track-top">
      <strong>${esc(r.service)} — ${esc(r.name)}</strong>
      <button class="copy-btn" onclick="copyRef('${esc(r.ref)}')">نسخ المرجع</button>
    </div>
    <p><span class="status ${cls(r.status)}">${esc(r.status)}</span></p>
    <small>الرقم المرجعي: ${esc(r.ref)} · الرقم الجامعي: ${esc(r.code)}</small>
    ${r.details ? `<div class="detail-line">التفاصيل: ${esc(r.details)}</div>` : ""}
    <div class="history"><b>سجل المتابعة</b>${r.history.map(h => `<div><b>${esc(h.status)}</b> — ${esc(h.note)}<br>${esc(h.actor)} · ${new Date(h.at).toLocaleString("ar-EG")}</div>`).join("")}</div>`;
}

window.copyRef = ref => {
  if (navigator.clipboard) navigator.clipboard.writeText(ref).then(() => toast("تم نسخ الرقم المرجعي: " + ref));
  else toast("المرجع: " + ref);
};

$("track").onclick = () => track($("trackCode").value);
$("trackCode").onkeydown = e => { if (e.key === "Enter") track(e.target.value); };

window.changeStatus = id => {
  const r = requests.find(x => x.id === id);
  if (!r) return;
  const status = $("st-" + id).value;
  const noteInput = $("nt-" + id);
  const note = (noteInput ? noteInput.value.trim() : "") || "تم تحديث حالة الطلب";
  r.history.push({ status, note, actor: "موظف شؤون الطلاب (تجريبي)", at: new Date().toISOString() });
  r.status = status;
  save();
  render();
  toast("تم تحديث حالة الطلب");
};

$("exportCsv").onclick = () => {
  const headers = ["المرجع", "الاسم", "الرقم الجامعي", "الخدمة", "الحالة", "التفاصيل", "تاريخ الإنشاء"];
  const rows = requests.map(r => [r.ref, r.name, r.code, r.service, r.status, r.details || "", new Date(r.created).toLocaleString("ar-EG")]
    .map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
  const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "university-requests.csv";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("تم تصدير ملف CSV");
};

$("reset").onclick = () => {
  if (confirm("هل تريد إعادة بيانات النموذج إلى الحالة التجريبية؟")) {
    requests = seed();
    save();
    render();
    $("trackResult").textContent = "ستظهر تفاصيل الطلب وسجل المتابعة هنا.";
    toast("تمت إعادة ضبط البيانات");
  }
};

initFilters();
if (!localStorage.getItem(KEY)) save();
render();
