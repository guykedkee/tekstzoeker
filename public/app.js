const sourceBox = document.querySelector('#sources');
const status = document.querySelector('#status');
const results = document.querySelector('#results');
let sources = [];

const escape = value => String(value || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const formatDate = value => Number.isNaN(Date.parse(value)) ? '' : new Intl.DateTimeFormat('nl-BE', { dateStyle: 'medium' }).format(new Date(value));

async function loadSources() {
  const response = await fetch('/api/sources');
  if (!response.ok) throw new Error('Bronnen laden mislukt');
  sources = await response.json();
  sourceBox.innerHTML = sources.map(source => `<label><input checked type="checkbox" value="${source.id}"><span>${source.name}</span><small>${source.country} · ${source.category} · ${source.note}</small></label>`).join('');
}

function render(articles) {
  results.replaceChildren();
  const template = document.querySelector('#article');
  articles.forEach(article => {
    const node = template.content.cloneNode(true);
    node.querySelector('.meta').textContent = `${article.source.name} · ${article.source.country} · ${article.wordCount ? `± ${article.wordCount.toLocaleString('nl-BE')} woorden` : 'lengte niet verifieerbaar'}`;
    const link = node.querySelector('a'); link.href = article.url; link.textContent = article.title;
    node.querySelector('p').textContent = escape(article.excerpt);
    node.querySelector('time').textContent = formatDate(article.published);
    results.append(node);
  });
}

document.querySelector('#search-form').addEventListener('submit', async event => {
  event.preventDefault();
  const query = document.querySelector('#query').value.trim();
  const minWords = document.querySelector('#min-words').value;
  const selected = [...sourceBox.querySelectorAll('input:checked')].map(input => input.value);
  if (!selected.length) return status.textContent = 'Kies minstens één bron.';
  status.textContent = `Zoekt in ${selected.length} bronnen…`; results.replaceChildren();
  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&sources=${selected.join(',')}&minWords=${minWords}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Zoeken mislukt');
    render(data.articles);
    status.textContent = data.articles.length ? `${data.articles.length} resultaten uit ${data.searched} bronnen. Klik door naar het originele artikel.` : 'Geen resultaten gevonden. Probeer een ruimere zoekterm.';
  } catch { status.textContent = 'Zoeken lukte niet. Probeer het opnieuw.'; }
});

document.querySelector('#select-all').addEventListener('click', () => sourceBox.querySelectorAll('input').forEach(input => input.checked = true));
loadSources().catch(() => { status.textContent = 'Bronnen laden lukte niet. Start de server opnieuw.'; });
