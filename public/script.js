const form = document.getElementById('shorten-form');
const urlInput = document.getElementById('url-input');
const customInput = document.getElementById('custom-input');
const errorMsg = document.getElementById('error-msg');
const result = document.getElementById('result');
const resultLink = document.getElementById('result-link');
const copyBtn = document.getElementById('copy-btn');
const linksBody = document.getElementById('links-body');
const emptyState = document.getElementById('empty-state');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorMsg.classList.add('hidden');
  result.classList.add('hidden');

  try {
    const res = await fetch('/api/shorten', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: urlInput.value.trim(),
        customCode: customInput.value.trim()
      })
    });

    const data = await res.json();

    if (!res.ok) {
      errorMsg.textContent = data.error || 'Something went wrong';
      errorMsg.classList.remove('hidden');
      return;
    }

    resultLink.textContent = data.shortUrl;
    result.classList.remove('hidden');
    urlInput.value = '';
    customInput.value = '';
    loadLinks();
  } catch (err) {
    errorMsg.textContent = 'Could not reach the server';
    errorMsg.classList.remove('hidden');
  }
});

copyBtn.addEventListener('click', () => {
  navigator.clipboard.writeText(resultLink.textContent);
  copyBtn.textContent = 'Copied!';
  setTimeout(() => (copyBtn.textContent = 'Copy'), 1500);
});

async function loadLinks() {
  const res = await fetch('/api/links');
  const links = await res.json();

  linksBody.innerHTML = '';

  if (links.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }
  emptyState.classList.add('hidden');

  for (const link of links) {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><a href="/${link.code}" target="_blank">/${link.code}</a></td>
      <td><span class="original-url" title="${escapeHtml(link.originalUrl)}">${escapeHtml(link.originalUrl)}</span></td>
      <td>${link.clicks}</td>
      <td>${new Date(link.createdAt).toLocaleDateString()}</td>
    `;
    linksBody.appendChild(row);
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

loadLinks();
