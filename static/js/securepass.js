const API = "/api/passwords";
const $ = (s) => document.querySelector(s);
let records = [], editName = null;

// Theme
const dark = localStorage.getItem("dark") === "1";
document.documentElement.classList.toggle("dark", dark);
if ($("#dark")) {
  $("#dark").checked = dark;
  $("#dark").onchange = (e) => {
    localStorage.setItem("dark", e.target.checked ? "1" : "0");
    document.documentElement.classList.toggle("dark", e.target.checked);
  };
}
$("#menu").onclick = () => $("#side").classList.toggle("open");

async function request(url, method = "GET", data) {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
  });
  const result = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(result.error || `Request failed (${res.status}).`);
  return result;
}

// Database rows arrive as [website, password]
function normalize(r) {
  return { website: r[0], password: r[1] };
}

async function load() {
  if (!$("#rows") && !$("#count")) return;
  try {
    const data = await request(API);
    records = (Array.isArray(data) ? data : []).map(normalize);
    render();
  } catch (err) {
    $("#msg").textContent = "Could not load passwords. " + err.message;
  }
}

function button(text, onClick, className = "") {
  const b = document.createElement("button");
  b.textContent = text;
  b.className = className;
  b.onclick = () => onClick(b);
  return b;
}

function render() {
  if ($("#count")) $("#count").textContent = records.length;
  const body = $("#rows");
  if (!body) return;
  const q = $("#search").value.trim().toLowerCase();
  let list = records.filter((r) => String(r.website).toLowerCase().includes(q));
  if (body.dataset.limit && !q) list = list.slice(-body.dataset.limit).reverse();
  body.replaceChildren();
  if (!list.length) {
    const cell = body.insertRow().insertCell();
    cell.colSpan = 3;
    cell.textContent = q ? "No website matches your search." : "No passwords yet. Use Add password to save one.";
    return;
  }
  list.forEach((r) => {
    const row = body.insertRow();
    row.insertCell().textContent = r.website;
    const secret = row.insertCell();
    secret.textContent = "••••••••";
    let shown = false;
    row.insertCell().append(
      button("Show", (b) => {
        shown = !shown;
        secret.textContent = shown ? r.password : "••••••••";
        b.textContent = shown ? "Hide" : "Show";
      }),
      button("Copy", (b) => copy(r.password, b)),
      button("Edit", () => openEntry(r)),
      button("Delete", () => remove(r), "danger")
    );
  });
}

async function copy(text, b) {
  try {
    await navigator.clipboard.writeText(text);
    b.textContent = "Copied";
  } catch {
    b.textContent = "Copy failed";
  }
  setTimeout(() => (b.textContent = "Copy"), 1500);
}

function openEntry(r) {
  const form = $("#entryForm");
  form.reset();
  form.elements.password.type = "password";
  $("#formError").textContent = "";
  editName = r ? r.website : null;
  $("#entryTitle").textContent = r ? "Edit password" : "Add password";
  if (r) ["website", "password"].forEach((k) => (form.elements[k].value = r[k]));
  $("#entry").showModal();
}

$("#entryForm").onsubmit = async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  try {
    if (editName === null) await request(API, "POST", data);
    else await request(API, "PUT", { ...data, old: editName });
    $("#entry").close();
    $("#msg").textContent = "Password saved.";
    load();
  } catch (err) {
    $("#formError").textContent = "Not saved. " + err.message;
  }
};

async function remove(r) {
  if (!confirm(`Delete the password for ${r.website}?`)) return;
  try {
    await request(API, "DELETE", { website: r.website });
    $("#msg").textContent = "Password deleted.";
    load();
  } catch (err) {
    $("#msg").textContent = "Not deleted. " + err.message;
  }
}

// Generator
const SETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digits: "0123456789",
  symbols: "#$*!",
};
function randomIndex(n) {
  const limit = Math.floor(2 ** 32 / n) * n;
  const a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= limit);
  return a[0] % n;
}
function generate() {
  const chosen = [...document.querySelectorAll("[data-set]:checked")].map((c) => SETS[c.dataset.set]);
  $("#genMsg").textContent = chosen.length ? "" : "Select at least one character type.";
  if (!chosen.length) return ($("#result").textContent = "");
  const all = chosen.join("");
  const chars = chosen.map((s) => s[randomIndex(s.length)]); // one of each type
  while (chars.length < 8) chars.push(all[randomIndex(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  $("#result").textContent = chars.join("");
}
$("#generate").onclick = generate;
$("#copyGen").onclick = (e) => $("#result").textContent && copy($("#result").textContent, e.target);

document.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => {
  $("#side").classList.remove("open");
  if (b.dataset.open === "entry") openEntry();
  else { generate(); $("#gen").showModal(); }
}));
document.querySelectorAll("[data-close]").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
$("#search").oninput = render;

if ($("#saveRandom")) $("#saveRandom").onclick = () => {
  openEntry();
  generate();
  const field = $("#entryForm").elements.password;
  field.type = "text";
  field.value = $("#result").textContent;
};
if ($("#exit")) $("#exit").onclick = () => {
  records = [];
  document.body.textContent = "SecurePass closed. You can close this tab. To stop the server, press Ctrl+C in the terminal.";
};
load();
