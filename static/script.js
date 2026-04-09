const fetchBtn   = document.getElementById('fetchBtn');
const countInput = document.getElementById('countInput');
const factsList  = document.getElementById('factsList');
const loader     = document.getElementById('loader');
const statusMsg  = document.getElementById('statusMsg');

const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function showStatus(message, isError = false) {
  statusMsg.textContent = message;
  statusMsg.className = [
    'mb-4 text-center text-sm font-medium rounded-lg px-4 py-2',
    isError ? 'bg-red-100 text-red-700' : 'bg-indigo-100 text-indigo-700'
  ].join(' ');
  statusMsg.classList.remove('hidden');
}

function hideStatus() {
  statusMsg.classList.add('hidden');
}

async function fetchFacts(count) {
  const response = await fetch(`/api?count=${encodeURIComponent(count)}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  if (data.error) throw new Error(data.error);
  return data.facts;
}

async function fetchWithRetry(count) {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await fetchFacts(count);
    } catch (err) {
      if (attempt < MAX_RETRIES) {
        showStatus(`Спроба ${attempt} не вдалась...`);
        await sleep(RETRY_DELAY);
      } else {
        throw err;
      }
    }
  }
}

function renderFacts(facts) {
  factsList.innerHTML = '';
  facts.forEach((fact, idx) => {
    const div = document.createElement('div');
    div.className = 'bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3 text-gray-700 text-sm flex gap-3';
    div.innerHTML = `
      <span class="text-indigo-400 font-bold">#${idx + 1}</span>
      <span>${fact}</span>
    `;
    factsList.appendChild(div);
  });
}

fetchBtn.addEventListener('click', async () => {
  const count = parseInt(countInput.value, 10);

  if (!count || count < 1) {
    showStatus('Введіть коректне число', true);
    return;
  }

  factsList.innerHTML = '';
  hideStatus();
  loader.classList.remove('hidden');
  fetchBtn.disabled = true;

  try {
    const facts = await fetchWithRetry(count);
    renderFacts(facts);
  } catch (err) {
    showStatus('Помилка отримання даних', true);
  } finally {
    loader.classList.add('hidden');
    fetchBtn.disabled = false;
  }
});
