const STORAGE_KEY = "kindred.tickets.v1";
const initial = [
  { id: "t1", customer: "Avery Morgan", email: "avery@example.com", subject: "My order arrived in the wrong color", category: "Shipping", priority: "High", status: "Open", date: Date.now() - 1000 * 60 * 18, messages: [{ from: "Avery Morgan", text: "Hi! I ordered the sage green desk lamp, but the box had the sand color inside. Could you help me exchange it?" }] },
  { id: "t2", customer: "Sam Rivera", email: "sam@example.com", subject: "Question about my subscription", category: "Billing", priority: "Normal", status: "Pending", date: Date.now() - 1000 * 60 * 60 * 2, messages: [{ from: "Sam Rivera", text: "Can I switch to an annual plan halfway through my current monthly subscription?" }, { from: "Kindred team", text: "Absolutely. We can help with that. Could you share which plan you would like to move to?" }] },
  { id: "t3", customer: "Jordan Park", email: "jordan@example.com", subject: "Unable to update my profile photo", category: "Account", priority: "Low", status: "Resolved", date: Date.now() - 1000 * 60 * 60 * 28, messages: [{ from: "Jordan Park", text: "The upload button kept spinning when I tried to change my profile photo." }, { from: "Kindred team", text: "We cleared the stuck upload. Please try again now." }] }
];
let tickets = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || initial;
let filter = "All";
let selectedId = "";
const safe = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const age = (stamp) => { const minutes = Math.max(1, Math.floor((Date.now() - stamp) / 60000)); return minutes < 60 ? `${minutes}m` : minutes < 1440 ? `${Math.floor(minutes / 60)}h` : `${Math.floor(minutes / 1440)}d`; };
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets)); }
  catch { alert("Your browser could not save this ticket. Check your storage settings and try again."); }
}
function render() {
  const query = document.querySelector("#search").value.trim().toLowerCase();
  const visible = tickets.filter((ticket) => (filter === "All" || ticket.status === filter) && `${ticket.subject} ${ticket.customer} ${ticket.category}`.toLowerCase().includes(query)).sort((a, b) => b.date - a.date);
  document.querySelector("#total").textContent = tickets.length;
  document.querySelector("#open").textContent = tickets.filter((t) => t.status === "Open").length;
  document.querySelector("#high").textContent = tickets.filter((t) => t.priority === "High" && t.status !== "Resolved").length;
  document.querySelector("#resolved").textContent = tickets.filter((t) => t.status === "Resolved").length;
  document.querySelector("#open-badge").textContent = tickets.filter((t) => t.status === "Open").length;
  document.querySelector("#ticket-list").innerHTML = visible.map((ticket) => `<button class="ticket-item ${selectedId === ticket.id ? "selected" : ""}" type="button" data-ticket="${safe(ticket.id)}"><span class="ticket-title"><strong>${safe(ticket.subject)}</strong><span class="status ${ticket.status.toLowerCase()}">${safe(ticket.status)}</span></span><p class="ticket-preview">${safe(ticket.messages[0]?.text || "")}</p><span class="ticket-meta">${safe(ticket.customer)} · ${age(ticket.date)} <span class="priority ${ticket.priority.toLowerCase()}">${safe(ticket.priority)}</span></span></button>`).join("");
  document.querySelector("#empty").classList.toggle("hidden", visible.length > 0);
  renderDetail();
}
function renderDetail() {
  const ticket = tickets.find((item) => item.id === selectedId);
  const panel = document.querySelector("#ticket-detail");
  if (!ticket) { panel.innerHTML = '<div class="detail-empty"><span>✳</span><h2>Your inbox, in good hands.</h2><p>Select a ticket to see the conversation and update its status.</p></div>'; return; }
  panel.innerHTML = `<div class="detail-content"><header class="detail-header"><div class="detail-title-row"><div><h2>${safe(ticket.subject)}</h2><p>${safe(ticket.customer)} · ${safe(ticket.email)} · ${safe(ticket.category)}</p></div><div class="detail-controls"><span class="priority ${ticket.priority.toLowerCase()}">${safe(ticket.priority)}</span><select data-status="${safe(ticket.id)}" aria-label="Ticket status"><option ${ticket.status === "Open" ? "selected" : ""}>Open</option><option ${ticket.status === "Pending" ? "selected" : ""}>Pending</option><option ${ticket.status === "Resolved" ? "selected" : ""}>Resolved</option></select></div></div></header><div class="conversation">${ticket.messages.map((message) => `<article class="message-card ${message.from === "Kindred team" ? "reply" : ""}"><strong>${safe(message.from)}</strong><p>${safe(message.text)}</p></article>`).join("")}</div><form class="reply-form" data-reply="${safe(ticket.id)}"><input name="reply" maxlength="1000" required placeholder="Write a reply..." aria-label="Write a reply"><button type="submit">Send reply</button></form></div>`;
}
document.querySelector("#new-ticket").addEventListener("click", () => document.querySelector("#ticket-dialog").showModal());
document.querySelector("#close-dialog").addEventListener("click", () => document.querySelector("#ticket-dialog").close());
document.querySelector("#ticket-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const ticket = { id: crypto.randomUUID(), customer: String(data.get("customer")).trim(), email: String(data.get("email")).trim(), subject: String(data.get("subject")).trim(), category: String(data.get("category")), priority: String(data.get("priority")), status: "Open", date: Date.now(), messages: [{ from: String(data.get("customer")).trim(), text: String(data.get("message")).trim() }] };
  tickets.unshift(ticket); selectedId = ticket.id; save(); render(); event.currentTarget.reset(); document.querySelector("#ticket-dialog").close();
});
document.querySelector("#ticket-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-ticket]");
  if (button) { selectedId = button.dataset.ticket; render(); }
});
document.querySelector("#ticket-detail").addEventListener("change", (event) => {
  const select = event.target.closest("[data-status]");
  if (!select) return;
  const ticket = tickets.find((item) => item.id === select.dataset.status);
  if (ticket) { ticket.status = select.value; save(); render(); }
});
document.querySelector("#ticket-detail").addEventListener("submit", (event) => {
  const form = event.target.closest("[data-reply]");
  if (!form) return;
  event.preventDefault();
  const ticket = tickets.find((item) => item.id === form.dataset.reply);
  const reply = String(new FormData(form).get("reply")).trim();
  if (!ticket || !reply) return;
  ticket.messages.push({ from: "Kindred team", text: reply }); ticket.status = "Pending"; save(); render();
});
document.querySelector("#search").addEventListener("input", render);
document.querySelectorAll("[data-filter]").forEach((button) => button.addEventListener("click", () => {
  filter = button.dataset.filter;
  document.querySelectorAll("[data-filter]").forEach((item) => item.classList.toggle("active", item === button));
  render();
}));
document.querySelectorAll("[data-status-link]").forEach((link) => link.addEventListener("click", () => {
  filter = link.dataset.statusLink;
  document.querySelectorAll("[data-filter]").forEach((item) => item.classList.toggle("active", item.dataset.filter === filter));
  render();
}));
render();
