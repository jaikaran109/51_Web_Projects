const STORAGE_KEY = "commonroom.questions.v1";
const initialQuestions = [
  { id: "q1", title: "How do you make a portfolio feel personal without overdesigning it?", body: "I'm updating my portfolio and want it to feel like me, but I keep adding more colors and animations. What helped you find the right balance?", tag: "Design", author: "Maya Chen", date: Date.now() - 1000 * 60 * 45, votes: 18, answers: ["I started with the story I wanted someone to remember, then removed anything that didn't support it. A small detail that feels true to you beats a dozen effects."] },
  { id: "q2", title: "What's your favorite small habit for learning a new framework?", body: "There are so many tutorials that I end up watching more than building. How do you turn a new concept into something that sticks?", tag: "Learning", author: "Noah Williams", date: Date.now() - 1000 * 60 * 60 * 5, votes: 12, answers: ["Build one tiny thing with it, even if it's just a counter. I keep a short notes file of what surprised me and revisit it a week later."] },
  { id: "q3", title: "How can I make my first open-source contribution less intimidating?", body: "I found a project I like, but the issue tracker and codebase feel huge. What's a good first step?", tag: "Community", author: "Priya K.", date: Date.now() - 1000 * 60 * 60 * 30, votes: 7, answers: [] }
];
let questions = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || initialQuestions;
let sortMode = "recent";
let selectedTag = "";
const voted = new Set(JSON.parse(localStorage.getItem(`${STORAGE_KEY}.votes`) || "[]"));
const safe = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const relativeTime = (timestamp) => { const minutes = Math.max(1, Math.floor((Date.now() - timestamp) / 60000)); return minutes < 60 ? `${minutes}m ago` : minutes < 1440 ? `${Math.floor(minutes / 60)}h ago` : `${Math.floor(minutes / 1440)}d ago`; };
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(questions)); localStorage.setItem(`${STORAGE_KEY}.votes`, JSON.stringify([...voted])); }
  catch { alert("Your browser could not save this change. Check your storage settings and try again."); }
}
function render() {
  const query = document.querySelector("#search").value.trim().toLowerCase();
  const visible = questions.filter((q) => (!selectedTag || q.tag === selectedTag) && (!query || `${q.title} ${q.body} ${q.tag} ${q.author}`.toLowerCase().includes(query)) && (sortMode !== "unanswered" || q.answers.length === 0));
  visible.sort((a, b) => sortMode === "popular" ? b.votes - a.votes : b.date - a.date);
  document.querySelector("#question-list").innerHTML = visible.map((q) => `<article class="question" data-question="${safe(q.id)}"><div class="q-layout"><button class="vote ${voted.has(q.id) ? "voted" : ""}" type="button" data-vote="${safe(q.id)}" aria-label="Upvote question"><span>↑</span><strong>${q.votes}</strong></button><div><h2 class="q-title" data-open="${safe(q.id)}">${safe(q.title)}</h2><p class="q-preview">${safe(q.body)}</p><div class="q-meta"><span class="tag">${safe(q.tag)}</span><span>${safe(q.author)} · ${relativeTime(q.date)}</span><span class="answer-count">${q.answers.length} ${q.answers.length === 1 ? "answer" : "answers"}</span></div><div class="answer-panel hidden" id="answers-${safe(q.id)}"><div class="answer-list">${q.answers.length ? q.answers.map((answer) => `<p class="answer">${safe(answer)}</p>`).join("") : '<p class="answer-text">No answers yet. Be the first to share what you know.</p>'}</div><form class="answer-form" data-answer="${safe(q.id)}"><input name="answer" maxlength="500" required placeholder="Write a thoughtful answer..." aria-label="Your answer"><button type="submit">Post answer</button></form></div></div></div></article>`).join("");
  document.querySelector("#empty").classList.toggle("hidden", visible.length > 0);
}
function renderTags() {
  const tags = ["Design", "Development", "Career", "Learning", "Community"];
  document.querySelector("#tag-cloud").innerHTML = tags.map((tag) => `<button class="tag-filter ${selectedTag === tag ? "selected" : ""}" type="button" data-tag="${tag}">${tag}</button>`).join("");
}
document.querySelector("#ask-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  questions.unshift({ id: crypto.randomUUID(), title: String(data.get("title")).trim(), body: String(data.get("body")).trim(), tag: String(data.get("tag")), author: "You", date: Date.now(), votes: 0, answers: [] });
  save(); render(); event.currentTarget.reset(); event.currentTarget.classList.add("hidden");
});
document.querySelector(".ask-button").addEventListener("click", (event) => {
  event.preventDefault();
  document.querySelector("#ask-form").classList.remove("hidden");
  document.querySelector("#ask-form input").focus();
});
document.querySelector("#close-form").addEventListener("click", () => document.querySelector("#ask-form").classList.add("hidden"));
document.querySelector("#question-list").addEventListener("click", (event) => {
  const voteButton = event.target.closest("[data-vote]");
  if (voteButton) {
    const id = voteButton.dataset.vote;
    if (voted.has(id)) return;
    const question = questions.find((item) => item.id === id);
    if (question) { question.votes += 1; voted.add(id); save(); render(); }
    return;
  }
  const openButton = event.target.closest("[data-open]");
  if (openButton) document.querySelector(`#answers-${CSS.escape(openButton.dataset.open)}`).classList.toggle("hidden");
});
document.querySelector("#question-list").addEventListener("submit", (event) => {
  const form = event.target.closest("[data-answer]");
  if (!form) return;
  event.preventDefault();
  const question = questions.find((item) => item.id === form.dataset.answer);
  const answer = String(new FormData(form).get("answer")).trim();
  if (!question || !answer) return;
  question.answers.push(answer); save(); render();
  document.querySelector(`#answers-${CSS.escape(question.id)}`).classList.remove("hidden");
});
document.querySelector("#search").addEventListener("input", render);
document.querySelectorAll("[data-sort]").forEach((button) => button.addEventListener("click", () => {
  sortMode = button.dataset.sort;
  document.querySelectorAll("[data-sort]").forEach((item) => item.classList.toggle("active", item === button));
  render();
}));
document.querySelector("#tag-cloud").addEventListener("click", (event) => {
  const button = event.target.closest("[data-tag]");
  if (!button) return;
  selectedTag = selectedTag === button.dataset.tag ? "" : button.dataset.tag;
  renderTags(); render();
});
document.querySelector("[data-quick]").addEventListener("click", () => {
  sortMode = "unanswered";
  document.querySelectorAll("[data-sort]").forEach((item) => item.classList.toggle("active", item.dataset.sort === sortMode));
  render();
});
renderTags(); render();
