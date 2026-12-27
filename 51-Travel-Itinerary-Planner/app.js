const STORAGE_KEY = "elsewhere.trips.v1";
const localDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const plusDays = (count) => { const date = new Date(); date.setDate(date.getDate() + count); return localDate(date); };
const starter = [
  { id: "trip1", destination: "Lisbon, Portugal", start: plusDays(18), end: plusDays(22), note: "Tile-lined streets & pastéis", items: [
    { id: "a1", title: "Check in at Casa do Mercado", date: plusDays(18), time: "15:00", type: "Stay", cost: 0 },
    { id: "a2", title: "Sunset walk through Alfama", date: plusDays(18), time: "18:30", type: "Activity", cost: 0 },
    { id: "a3", title: "Coffee and a pastel de nata", date: plusDays(19), time: "09:00", type: "Food", cost: 12 },
    { id: "a4", title: "Tram 28 to Graça", date: plusDays(19), time: "11:00", type: "Transport", cost: 4 }
  ] },
  { id: "trip2", destination: "Copenhagen, Denmark", start: plusDays(53), end: plusDays(57), note: "Slow mornings by the water", items: [] }
];
let trips = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || starter;
let selectedId = trips[0]?.id || "";
const safe = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(trips)); }
  catch { alert("Your browser could not save this change. Check your storage settings and try again."); }
}
function prettyDate(date, options = { month: "short", day: "numeric" }) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", options);
}
function render() {
  const selected = trips.find((trip) => trip.id === selectedId);
  const list = document.querySelector("#trip-list");
  list.innerHTML = trips.map((trip) => `<button class="trip-card ${trip.id === selectedId ? "active" : ""}" type="button" data-trip="${safe(trip.id)}"><strong><i class="trip-indicator"></i>${safe(trip.destination)}</strong><small>${prettyDate(trip.start)} — ${prettyDate(trip.end)}</small></button>`).join("");
  document.querySelector("#trip-empty").classList.toggle("hidden", trips.length > 0);
  document.querySelector("#trip-content").classList.toggle("hidden", !selected);
  if (!selected) return;
  document.querySelector("#trip-destination").textContent = selected.destination;
  document.querySelector("#trip-dates").textContent = `${prettyDate(selected.start, { month: "long", day: "numeric" })} — ${prettyDate(selected.end, { month: "long", day: "numeric", year: "numeric" })}`;
  document.querySelector("#trip-summary").textContent = selected.note || "A little time away, planned your way.";
  const total = selected.items.reduce((sum, item) => sum + Number(item.cost || 0), 0);
  document.querySelector("#budget-total").textContent = `Estimated costs · $${total.toFixed(2)}`;
  const days = [];
  const start = new Date(`${selected.start}T12:00:00`);
  const end = new Date(`${selected.end}T12:00:00`);
  for (const date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) days.push(localDate(date));
  const itinerary = selected.items.slice().sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  for (const item of itinerary) if (!days.includes(item.date)) days.push(item.date);
  days.sort();
  document.querySelector("#itinerary").innerHTML = days.length ? days.map((date) => {
    const items = itinerary.filter((item) => item.date === date);
    return `<section class="day-group"><div class="day-label"><strong>${prettyDate(date, { weekday: "short" })}</strong><span>${prettyDate(date)}</span></div><div class="day-events">${items.length ? items.map((item) => `<article class="event-card"><span class="event-time">${safe(item.time)}</span><i class="event-line ${safe(item.type.toLowerCase())}"></i><div><h3>${safe(item.title)}</h3><p>${safe(item.type)}</p></div><span class="event-cost">${Number(item.cost) ? `$${Number(item.cost).toFixed(0)}` : ""}</span><button class="delete-event" type="button" data-delete="${safe(item.id)}" aria-label="Remove ${safe(item.title)}">×</button></article>`).join("") : '<p class="empty-itinerary">No plans yet. Keep this day open or add something.</p>'}</div></section>`;
  }).join("") : '<p class="empty-itinerary">Your itinerary is a blank page. Add your first plan when inspiration strikes.</p>';
  document.querySelector("#activity-form").elements.date.min = selected.start;
  document.querySelector("#activity-form").elements.date.max = selected.end;
  document.querySelector("#activity-form").elements.date.value = selected.start;
}
document.querySelector("#trip-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-trip]");
  if (button) { selectedId = button.dataset.trip; render(); }
});
function openTripDialog() {
  const dialog = document.querySelector("#trip-dialog");
  dialog.showModal();
  dialog.querySelector('[name="start"]').value = plusDays(7);
  dialog.querySelector('[name="start"]').min = localDate(new Date());
  dialog.querySelector('[name="end"]').value = plusDays(10);
  dialog.querySelector('[name="end"]').min = plusDays(7);
}
document.querySelector("#add-trip").addEventListener("click", openTripDialog);
document.querySelector("[data-start-trip]").addEventListener("click", openTripDialog);
document.querySelector("#close-trip").addEventListener("click", () => document.querySelector("#trip-dialog").close());
document.querySelector("#trip-form").elements.start.addEventListener("change", (event) => {
  const end = document.querySelector("#trip-form").elements.end;
  end.min = event.target.value;
  if (end.value < event.target.value) end.value = event.target.value;
});
document.querySelector("#trip-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const start = String(data.get("start"));
  const end = String(data.get("end"));
  if (end < start) return;
  const trip = { id: crypto.randomUUID(), destination: String(data.get("destination")).trim(), start, end, note: String(data.get("note")).trim(), items: [] };
  trips.push(trip); selectedId = trip.id; save(); render(); event.currentTarget.reset(); document.querySelector("#trip-dialog").close();
});
document.querySelector("#add-activity").addEventListener("click", () => {
  const form = document.querySelector("#activity-form");
  form.classList.toggle("hidden");
  if (!form.classList.contains("hidden")) form.elements.title.focus();
});
document.querySelector("#close-activity").addEventListener("click", () => document.querySelector("#activity-form").classList.add("hidden"));
document.querySelector("#activity-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const trip = trips.find((item) => item.id === selectedId);
  if (!trip) return;
  const data = new FormData(event.currentTarget);
  const date = String(data.get("date"));
  if (date < trip.start || date > trip.end) { alert("Choose a date within this trip."); return; }
  trip.items.push({ id: crypto.randomUUID(), title: String(data.get("title")).trim(), date, time: String(data.get("time")), type: String(data.get("type")), cost: Math.max(0, Number(data.get("cost")) || 0) });
  save(); render(); event.currentTarget.reset(); event.currentTarget.classList.add("hidden");
});
document.querySelector("#itinerary").addEventListener("click", (event) => {
  const button = event.target.closest("[data-delete]");
  const trip = trips.find((item) => item.id === selectedId);
  if (!button || !trip) return;
  trip.items = trip.items.filter((item) => item.id !== button.dataset.delete);
  save(); render();
});
render();
