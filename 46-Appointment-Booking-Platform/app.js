const STORAGE_KEY = "goodspace.bookings.v1";
const times = ["9:00 AM", "10:00 AM", "11:00 AM", "12:30 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"];
const form = document.querySelector("#booking-form");
const dateInput = document.querySelector("#date");
const timeInput = document.querySelector("#selected-time");
const message = document.querySelector("#form-message");
const today = new Date();
const dateString = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
dateInput.min = dateString(today);
dateInput.value = dateString(tomorrow);
let bookings = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
const safe = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings)); return true; }
  catch { message.textContent = "Could not save. Check your browser storage settings."; message.className = "message error"; return false; }
}
function renderSlots() {
  const date = dateInput.value;
  document.querySelector("#slots").innerHTML = times.map((time) => {
    const booked = bookings.some((item) => item.date === date && item.time === time);
    return `<button class="slot ${timeInput.value === time ? "selected" : ""}" type="button" data-time="${time}" ${booked ? "disabled" : ""} aria-pressed="${timeInput.value === time}">${time}</button>`;
  }).join("");
}
function renderBookings() {
  const upcoming = bookings.filter((item) => item.date >= dateString(today)).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  document.querySelector("#booking-count").textContent = upcoming.length;
  document.querySelector("#appointments").innerHTML = upcoming.length ? upcoming.map((item) => `<article class="booking-item"><div><strong>${safe(item.service)} · ${safe(item.name)}</strong><small>${new Date(`${item.date}T12:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} at ${safe(item.time)}</small></div><button class="cancel" type="button" data-cancel="${safe(item.id)}">Cancel</button></article>`).join("") : '<p class="no-bookings">Your schedule is clear. Book a visit to get started.</p>';
}
document.querySelector("#slots").addEventListener("click", (event) => {
  const button = event.target.closest("[data-time]");
  if (!button || button.disabled) return;
  timeInput.value = button.dataset.time;
  renderSlots();
});
dateInput.addEventListener("change", () => { timeInput.value = ""; renderSlots(); });
form.addEventListener("submit", (event) => {
  event.preventDefault();
  message.textContent = ""; message.className = "message";
  const data = new FormData(form);
  const booking = { id: crypto.randomUUID(), service: String(data.get("service")), name: String(data.get("name")).trim(), email: String(data.get("email")).trim(), date: String(data.get("date")), time: String(data.get("time")) };
  if (!booking.time) { message.textContent = "Choose an available time to continue."; message.classList.add("error"); return; }
  if (booking.date < dateString(today) || bookings.some((item) => item.date === booking.date && item.time === booking.time)) {
    message.textContent = "That time is no longer available. Choose another slot."; message.classList.add("error"); renderSlots(); return;
  }
  bookings.push(booking);
  if (!save()) { bookings.pop(); return; }
  renderBookings(); timeInput.value = ""; renderSlots();
  message.textContent = `You're booked! ${booking.service} on ${new Date(`${booking.date}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })} at ${booking.time}.`;
  form.elements.name.value = ""; form.elements.email.value = "";
});
document.querySelector("#appointments").addEventListener("click", (event) => {
  const button = event.target.closest("[data-cancel]");
  if (!button || !confirm("Cancel this appointment?")) return;
  const previousBookings = bookings;
  bookings = bookings.filter((item) => item.id !== button.dataset.cancel);
  if (!save()) { bookings = previousBookings; return; }
  renderBookings(); renderSlots();
});
renderSlots(); renderBookings();
