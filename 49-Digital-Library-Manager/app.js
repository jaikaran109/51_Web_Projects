const STORAGE_KEY = "paperback.books.v1";
const colors = ["linear-gradient(145deg,#6a7f7b,#384946)", "linear-gradient(145deg,#bd8264,#805444)", "linear-gradient(145deg,#746b92,#403a5c)", "linear-gradient(145deg,#c39f5e,#806239)", "linear-gradient(145deg,#6081a0,#3f526a)", "linear-gradient(145deg,#87966d,#505b41)"];
const starter = [
  { id: "b1", title: "The Art of Noticing", author: "Rob Walker", genre: "Non-fiction", status: "Reading", checkedOut: false, color: 0 },
  { id: "b2", title: "Tomorrow, and Tomorrow, and Tomorrow", author: "Gabrielle Zevin", genre: "Fiction", status: "Want to read", checkedOut: true, color: 1 },
  { id: "b3", title: "How to Do Nothing", author: "Jenny Odell", genre: "Design", status: "Finished", checkedOut: false, color: 2 },
  { id: "b4", title: "Braiding Sweetgrass", author: "Robin Wall Kimmerer", genre: "Memoir", status: "Reading", checkedOut: false, color: 3 }
];
let books = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || starter;
let filter = "All";
const safe = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(books)); }
  catch { alert("Your browser could not save this book. Check your storage settings and try again."); }
}
function render() {
  const query = document.querySelector("#search").value.trim().toLowerCase();
  const visible = books.filter((book) => {
    const matchesFilter = filter === "All" || (filter === "Checked out" ? book.checkedOut : book.status === filter);
    return matchesFilter && `${book.title} ${book.author} ${book.genre}`.toLowerCase().includes(query);
  });
  document.querySelector("#total-count").textContent = books.length;
  document.querySelector("#reading-count").textContent = books.filter((book) => book.status === "Reading").length;
  document.querySelector("#loan-count").textContent = books.filter((book) => book.checkedOut).length;
  document.querySelector("#book-grid").innerHTML = visible.map((book) => {
    const statusClass = book.checkedOut ? "checked" : book.status === "Reading" ? "reading" : book.status === "Finished" ? "finished" : "";
    return `<article class="book-card"><div class="cover" style="background:${colors[book.color % colors.length]}"><span class="cover-title">${safe(book.title)}</span></div><h3>${safe(book.title)}</h3><p class="author">${safe(book.author)} · ${safe(book.genre)}</p><div class="book-bottom"><span class="status ${statusClass}">${book.checkedOut ? "Checked out" : safe(book.status)}</span><div class="book-actions"><button type="button" data-loan="${safe(book.id)}">${book.checkedOut ? "Return" : "Lend"}</button><button type="button" data-delete="${safe(book.id)}" aria-label="Remove ${safe(book.title)}">×</button></div></div></article>`;
  }).join("");
  document.querySelector("#empty").classList.toggle("hidden", visible.length > 0);
}
document.querySelector("#add-toggle").addEventListener("click", () => {
  const form = document.querySelector("#book-form");
  form.classList.toggle("hidden");
  if (!form.classList.contains("hidden")) form.elements.title.focus();
});
document.querySelector("#close-form").addEventListener("click", () => document.querySelector("#book-form").classList.add("hidden"));
document.querySelector("#book-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  books.unshift({ id: crypto.randomUUID(), title: String(data.get("title")).trim(), author: String(data.get("author")).trim(), genre: String(data.get("genre")), status: String(data.get("status")), checkedOut: false, color: books.length % colors.length });
  save(); render(); event.currentTarget.reset(); event.currentTarget.classList.add("hidden");
});
document.querySelector("#book-grid").addEventListener("click", (event) => {
  const loan = event.target.closest("[data-loan]");
  const remove = event.target.closest("[data-delete]");
  if (loan) {
    const book = books.find((item) => item.id === loan.dataset.loan);
    if (book) book.checkedOut = !book.checkedOut;
  } else if (remove) books = books.filter((item) => item.id !== remove.dataset.delete);
  else return;
  save(); render();
});
document.querySelector("#search").addEventListener("input", render);
document.querySelectorAll("[data-filter]").forEach((button) => button.addEventListener("click", () => {
  filter = button.dataset.filter;
  document.querySelectorAll("[data-filter]").forEach((item) => item.classList.toggle("active", item === button));
  render();
}));
render();
