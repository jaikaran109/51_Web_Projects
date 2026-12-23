/* Recipe Finder logic */
const FAV_KEY = 'recipe-finder-favorites';

const searchInput = document.getElementById('recipe-search');
const categorySelect = document.getElementById('filter-category');
const dietarySelect = document.getElementById('filter-dietary');
const resultsCount = document.getElementById('results-count');
const recipeGrid = document.getElementById('recipe-grid');
const recipeEmpty = document.getElementById('recipe-empty');
const errorBox = document.getElementById('error-box');

const detailSection = document.getElementById('detail-section');
const detailBack = document.getElementById('detail-back');
const detailTitle = document.getElementById('detail-title');
const detailMeta = document.getElementById('detail-meta');
const detailFav = document.getElementById('detail-fav');
const detailIngredients = document.getElementById('detail-ingredients-list');
const detailInstructions = document.getElementById('detail-instructions-list');

let recipes = window.__recipes ? window.__recipes.RECIPES : [];
let favorites = new Set(loadFavorites());
let currentRecipeId = null;

function init() {
  if (!recipes || recipes.length === 0) {
    showError('Recipe data failed to load.');
    return;
  }
  populateFilters();
  renderGrid();
  searchInput.addEventListener('input', renderGrid);
  categorySelect.addEventListener('change', renderGrid);
  dietarySelect.addEventListener('change', renderGrid);
  detailBack.addEventListener('click', closeDetail);
  detailFav.addEventListener('click', toggleFavoriteDetail);
}

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function saveFavorites() {
  localStorage.setItem(FAV_KEY, JSON.stringify([...favorites]));
}

function isFavorite(id) {
  return favorites.has(id);
}

function populateFilters() {
  const cats = window.__recipes.getCategories();
  const diets = window.__recipes.getDietary();
  categorySelect.innerHTML = '<option value="all">All Categories</option>' +
    cats.map(c => '<option value="' + escapeAttr(c) + '">' + escapeHtml(c) + '</option>').join('');
  dietarySelect.innerHTML = '<option value="all">All Diets</option>' +
    diets.map(d => '<option value="' + escapeAttr(d) + '">' + escapeHtml(d) + '</option>').join('');
}

function matchesFilters(recipe) {
  const q = searchInput.value.trim().toLowerCase();
  const cat = categorySelect.value;
  const diet = dietarySelect.value;
  const text = (recipe.title + ' ' + (recipe.ingredients || []).join(' ')).toLowerCase();
  const matchSearch = !q || text.includes(q);
  const matchCat = cat === 'all' || recipe.category === cat;
  const matchDiet = diet === 'all' || (recipe.dietary || []).includes(diet);
  return matchSearch && matchCat && matchDiet;
}
function openDetail(id) {
  const recipe = recipes.find(r => r.id === id);
  if (!recipe) return;
  currentRecipeId = id;
  const saved = isFavorite(id);
  detailTitle.textContent = recipe.title;
  detailMeta.innerHTML = '<span><strong>Category:</strong> ' + escapeHtml(recipe.category) + '</span>' +
    '<span><strong>Diet:</strong> ' + ((recipe.dietary || []).length ? (recipe.dietary).join(', ') : 'None specified') + '</span>';
  detailFav.classList.toggle('saved', saved);
  detailFav.textContent = saved ? '★ Saved' : '☆ Save';
  detailFav.setAttribute('aria-label', saved ? 'Remove from favorites' : 'Add to favorites');
  detailIngredients.innerHTML = (recipe.ingredients || []).map(ing => '<li>' + escapeHtml(ing) + '</li>').join('');
  detailInstructions.innerHTML = (recipe.instructions || []).map((step, i) => '<li>' + escapeHtml(step) + '</li>').join('');
  detailSection.style.display = 'block';
  detailSection.classList.add('shown');
  detailSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closeDetail() {
  detailSection.classList.remove('shown');
  detailSection.style.display = 'none';
  currentRecipeId = null;
}

function toggleFavorite(id) {
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  saveFavorites();
  renderGrid();
  if (currentRecipeId === id) {
    const saved = isFavorite(id);
    detailFav.classList.toggle('saved', saved);
    detailFav.textContent = saved ? '★ Saved' : '☆ Save';
    detailFav.setAttribute('aria-label', saved ? 'Remove from favorites' : 'Add to favorites');
  }
}

function toggleFavoriteDetail() {
  if (!currentRecipeId) return;
  toggleFavorite(currentRecipeId);
}

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;" })[c]);
}
function escapeAttr(s) { return String(s == null ? '' : s).replace(/'/g, '&#39;'); }

function emojiForCategory(category) {
  const map = { Breakfast: '🍳', Lunch: '🥗', Dinner: '🍝', Dessert: '🍰', Snack: '🥜', Soup: '🍲', Salad: '🥙' };
  return map[category] || '🍽️';
}

function showError(msg) {
  errorBox.classList.remove('hidden');
  errorBox.textContent = msg;
}

init();
function renderGrid() {
  recipeGrid.innerHTML = '';
  const filtered = recipes.filter(matchesFilters);
  resultsCount.textContent = filtered.length === 1
    ? '1 recipe found'
    : filtered.length + ' recipes found';
  if (filtered.length === 0) {
    recipeEmpty.classList.remove('hidden');
    return;
  }
  recipeEmpty.classList.add('hidden');
  filtered.forEach(recipe => {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    card.setAttribute('aria-label', 'Recipe: ' + escapeHtml(recipe.title));
    const saved = isFavorite(recipe.id);
    const dietBadges = (recipe.dietary || []).map(d => '<span class="badge diet">' + escapeHtml(d) + '</span>').join('');
    card.innerHTML = '<div class="card-img">' + emojiForCategory(recipe.category) + '</div>' +
      '<div class="card-body">' +
      '<h3 class="card-title">' + escapeHtml(recipe.title) + '</h3>' +
      '<div class="card-meta"><span class="badge category">' + escapeHtml(recipe.category) + '</span>' + dietBadges + '</div>' +
      '<div class="card-actions">' +
      '<button type="button" class="view" aria-label="View ' + escapeHtml(recipe.title) + '">View</button>' +
      '<button type="button" class="fav ' + (saved ? 'saved' : '') + '" aria-label="' + (saved ? 'Remove from favorites' : 'Add to favorites') + '" data-id="' + escapeAttr(recipe.id) + '">' + (saved ? '★ Saved' : '☆ Save') + '</button>' +
      '</div></div>';
    card.querySelector('.view').addEventListener('click', () => openDetail(recipe.id));
    card.querySelector('.fav').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(recipe.id);
    });
    recipeGrid.appendChild(card);
  });
}