const form = document.getElementById('shorten-form');
const urlInput = document.getElementById('url-input');
const urlError = document.getElementById('url-error');
const linksSection = document.getElementById('links-section');
const totalLinksEl = document.getElementById('total-links');
const linksList = document.getElementById('links-list');
const clearBtn = document.getElementById('clear-btn');
const API_BASE = '/api';

async function loadLinks() {
  try {
    const response = await fetch(API_BASE + '/links');
    if (!response.ok) throw new Error('Could not load saved links.');
    const links = await response.json();
    if (!Array.isArray(links)) throw new Error('The server returned invalid link data.');
    renderLinks(links);
    linksSection.classList.remove('hidden');
    urlError.textContent = '';
  } catch (error) {
    urlError.textContent = error.message || 'Could not load links. Make sure the server is running.';
  }
}

async function shortenUrl(event) {
  event.preventDefault();
  urlError.textContent = '';
  try {
    const response = await fetch(API_BASE + '/shorten', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: urlInput.value.trim() })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Failed to shorten URL.');
    urlInput.value = '';
    await loadLinks();
  } catch (error) {
    urlError.textContent = error.message || 'Could not reach the server.';
  }
}

function renderLinks(links) {
  linksList.replaceChildren();
  links.forEach(link => {
    const item = document.createElement('article');
    item.className = 'link-item';

    const details = document.createElement('div');
    details.className = 'link-details';
    const shortLink = document.createElement('a');
    shortLink.className = 'short-link';
    shortLink.href = new URL('/' + encodeURIComponent(link.code), window.location.origin).href;
    shortLink.textContent = shortLink.href;
    const originalUrl = document.createElement('span');
    originalUrl.className = 'original-url';
    originalUrl.textContent = link.original;
    details.append(shortLink, originalUrl);

    const actions = document.createElement('div');
    actions.className = 'link-actions';
    const copyButton = document.createElement('button');
    copyButton.className = 'btn-copy';
    copyButton.type = 'button';
    copyButton.textContent = 'Copy';
    copyButton.setAttribute('aria-label', 'Copy short link');
    copyButton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(shortLink.href);
        copyButton.textContent = 'Copied!';
      } catch (error) {
        urlError.textContent = 'Could not copy the link. Copy it directly from the link above.';
      }
    });
    const clickCount = document.createElement('span');
    clickCount.className = 'click-count';
    clickCount.textContent = (Number(link.clicks) || 0) + ' clicks';
    actions.append(copyButton, clickCount);

    const deleteButton = document.createElement('button');
    deleteButton.className = 'btn-delete';
    deleteButton.type = 'button';
    deleteButton.textContent = 'Remove';
    deleteButton.setAttribute('aria-label', 'Remove this link');
    deleteButton.addEventListener('click', async () => {
      if (!confirm('Remove this link?')) return;
      try {
        const response = await fetch(API_BASE + '/links/' + encodeURIComponent(link.code), { method: 'DELETE' });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Failed to remove this link.');
        await loadLinks();
      } catch (error) {
        urlError.textContent = error.message || 'Could not remove this link.';
      }
    });

    item.append(details, actions, deleteButton);
    linksList.appendChild(item);
  });
  totalLinksEl.textContent = links.length;
  clearBtn.disabled = links.length === 0;
}

form.addEventListener('submit', shortenUrl);
clearBtn.addEventListener('click', async () => {
  if (!confirm('Remove all links?')) return;
  try {
    const response = await fetch(API_BASE + '/links', { method: 'DELETE' });
    if (!response.ok) throw new Error('Failed to remove links.');
    await loadLinks();
  } catch (error) {
    urlError.textContent = error.message || 'Could not remove links.';
  }
});

loadLinks();
