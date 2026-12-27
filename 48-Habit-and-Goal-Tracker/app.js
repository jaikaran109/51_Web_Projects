const STORAGE_KEY = "daymark.habits.v1";
const initial = [
  { id: "h1", name: "Drink a glass of water", icon: "💧", done: [] },
  { id: "h2", name: "Read for 15 minutes", icon: "📚", done: [] },
  { id: "h3", name: "Get outside for a walk", icon: "🌱", done: [] }
];
let habits = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || initial;
const localDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const today = localDate(new Date());
const safe = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(habits)); }
  catch { alert("Your browser could not save this habit. Check your storage settings and try again."); }
}
function getStreak(habit) {
  let date = new Date();
  if (!habit.done.includes(today)) date.setDate(date.getDate() - 1);
  let streak = 0;
  while (habit.done.includes(localDate(date))) { streak += 1; date.setDate(date.getDate() - 1); }
  return streak;
}
function render() {
  const completed = habits.filter((habit) => habit.done.includes(today)).length;
  const percent = habits.length ? Math.round(completed / habits.length * 100) : 0;
  document.querySelector("#score").textContent = `${percent}%`;
  document.querySelector("#score-ring").style.setProperty("--progress", `${percent}%`);
  document.querySelector("#streak-total").textContent = habits.filter((habit) => getStreak(habit) > 0).length;
  document.querySelector("#habit-total").textContent = habits.length;
  const start = new Date(); start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, index) => { const date = new Date(start); date.setDate(start.getDate() + index); return date; });
  const weekDates = new Set(days.map(localDate));
  const checkins = habits.reduce((sum, habit) => sum + habit.done.filter((date) => weekDates.has(date)).length, 0);
  document.querySelector("#weekly-total").textContent = checkins;
  document.querySelector("#habit-list").innerHTML = habits.length ? habits.map((habit) => {
    const done = habit.done.includes(today);
    const streak = getStreak(habit);
    return `<article class="habit-card"><span class="habit-icon">${safe(habit.icon)}</span><div><div class="habit-name">${safe(habit.name)}</div><div class="habit-meta">${done ? "Nice work — done for today" : "A small step is still a step"}</div></div><span class="streak">${streak ? `🔥 ${streak} day${streak === 1 ? "" : "s"}` : "Start a streak"}</span><button class="check-button ${done ? "done" : ""}" type="button" data-check="${safe(habit.id)}" aria-label="${done ? "Mark incomplete" : "Mark complete"}: ${safe(habit.name)}">${done ? "✓" : "✓"}</button><button class="delete-button" type="button" data-delete="${safe(habit.id)}" aria-label="Remove ${safe(habit.name)}">×</button></article>`;
  }).join("") : '<p class="empty">Your routine is ready for a first habit.</p>';
  document.querySelector("#week-grid").innerHTML = days.map((date) => {
    const key = localDate(date);
    const count = habits.filter((habit) => habit.done.includes(key)).length;
    return `<div class="day-cell"><span>${date.toLocaleDateString("en-US", { weekday: "short" })}</span><div class="day-dot ${count ? "active" : ""} ${key === today ? "today" : ""}" aria-label="${count} habits on ${key}">${count || "·"}</div></div>`;
  }).join("");
}
document.querySelector("#today-label").textContent = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
document.querySelector("#add-toggle").addEventListener("click", () => {
  const form = document.querySelector("#habit-form");
  form.classList.toggle("hidden");
  if (!form.classList.contains("hidden")) form.elements.name.focus();
});
document.querySelector("#habit-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  habits.push({ id: crypto.randomUUID(), name: String(data.get("name")).trim(), icon: String(data.get("icon")), done: [] });
  save(); render(); event.currentTarget.reset(); event.currentTarget.classList.add("hidden");
});
document.querySelector("#habit-list").addEventListener("click", (event) => {
  const check = event.target.closest("[data-check]");
  const remove = event.target.closest("[data-delete]");
  if (check) {
    const habit = habits.find((item) => item.id === check.dataset.check);
    if (!habit) return;
    habit.done = habit.done.includes(today) ? habit.done.filter((date) => date !== today) : [...habit.done, today];
    save(); render();
  } else if (remove) {
    habits = habits.filter((item) => item.id !== remove.dataset.delete);
    save(); render();
  }
});
render();
