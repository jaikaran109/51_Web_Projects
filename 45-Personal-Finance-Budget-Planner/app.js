const STORE = "mintline.transactions.v1";
const monthInput = document.querySelector("#month");
const form = document.querySelector("#transaction-form");
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
monthInput.value = today.slice(0, 7);
form.elements.date.value = today;

const seed = [
  { id: "s1", description: "Monthly salary", amount: 4200, type: "income", category: "Salary", date: `${today.slice(0, 7)}-01` },
  { id: "s2", description: "Apartment rent", amount: 1250, type: "expense", category: "Housing", date: `${today.slice(0, 7)}-03` },
  { id: "s3", description: "Weekly groceries", amount: 86.4, type: "expense", category: "Food", date: `${today.slice(0, 7)}-08` },
  { id: "s4", description: "Bus pass", amount: 42, type: "expense", category: "Transport", date: `${today.slice(0, 7)}-11` }
];
let transactions = JSON.parse(localStorage.getItem(STORE) || "null") || seed;
const budgets = { Housing: 1500, Food: 500, Transport: 220, Shopping: 300, Health: 180, Other: 250 };
const money = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
const safe = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(transactions)); }
  catch { alert("Your browser could not save this transaction. Check your storage settings and try again."); }
}
function render() {
  const month = monthInput.value;
  const filtered = transactions.filter((item) => item.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  const income = filtered.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const spent = filtered.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
  document.querySelector("#balance").textContent = money(income - spent);
  document.querySelector("#income").textContent = money(income);
  document.querySelector("#spent").textContent = money(spent);
  document.querySelector("#transaction-list").innerHTML = filtered.map((item) => `<tr><td>${safe(item.description)}</td><td><span class="pill">${safe(item.category)}</span></td><td>${new Date(`${item.date}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</td><td class="amount ${item.type}">${item.type === "income" ? "+" : "−"}${money(item.amount)}</td><td><button class="remove" type="button" data-remove="${safe(item.id)}" aria-label="Delete ${safe(item.description)}">×</button></td></tr>`).join("");
  document.querySelector("#empty-transactions").classList.toggle("hidden", filtered.length > 0);
  document.querySelector("#budget-list").innerHTML = Object.entries(budgets).map(([category, limit]) => {
    const total = filtered.filter((item) => item.type === "expense" && item.category === category).reduce((sum, item) => sum + item.amount, 0);
    const width = Math.min(100, Math.round(total / limit * 100));
    return `<div class="budget-row"><div class="budget-info"><strong>${category}</strong><span>${money(total)} / ${money(limit)}</span></div><div class="progress"><i class="${width >= 100 ? "over" : ""}" style="width:${width}%"></i></div></div>`;
  }).join("");
}
document.querySelector("#toggle-form").addEventListener("click", () => form.classList.toggle("hidden"));
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = new FormData(form);
  const amount = Number(fields.get("amount"));
  const date = String(fields.get("date"));
  if (!Number.isFinite(amount) || amount <= 0 || !date) return;
  transactions.push({ id: crypto.randomUUID(), description: String(fields.get("description")).trim(), amount, type: String(fields.get("type")), category: String(fields.get("category")), date });
  save(); render(); form.reset(); form.elements.date.value = today;
});
document.querySelector("#transaction-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  transactions = transactions.filter((item) => item.id !== button.dataset.remove);
  save(); render();
});
monthInput.addEventListener("change", render);
document.querySelector("#reset-demo").addEventListener("click", () => {
  if (!confirm("Reset your transactions to the original demo data?")) return;
  transactions = seed; save(); render();
});
render();
