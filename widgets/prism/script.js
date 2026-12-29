const waitingEl = document.getElementById('waiting');
const cardEl = document.getElementById('card');
const artEl = document.getElementById('art');
const stateEl = document.getElementById('state');
const titleEl = document.getElementById('title');
const artistEl = document.getElementById('artist');
const timeEl = document.getElementById('time');
const progressEl = document.getElementById('progress');
const ph = artEl.innerHTML;
let lastImg = null, retry = 0;

function fmt(s) {
  if (!s || s < 0) return '0:00';
  return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
}

function connect() {
  const ws = new WebSocket('ws://' + window.location.host);
  ws.onopen = () => { retry = 0; };
  ws.onmessage = (e) => {
    const d = JSON.parse(e.data);
    if (!d || !d.title) { waitingEl.classList.remove('hidden'); cardEl.classList.add('hidden'); return; }
    waitingEl.classList.add('hidden'); cardEl.classList.remove('hidden');
    cardEl.classList.toggle('paused', Boolean(d.paused));
    stateEl.textContent = d.paused ? 'PAUSED' : 'PLAYING';
    titleEl.textContent = d.title;
    artistEl.textContent = d.artist || 'Unknown Artist';
    if (d.imageFile !== lastImg) {
      lastImg = d.imageFile;
      artEl.innerHTML = d.imageFile ? '<img src="/image?t=' + Date.now() + '" alt="">' : ph;
    }
    const cur = Number(d.currentTime) || 0, dur = Number(d.duration) || 0;
    timeEl.textContent = fmt(cur) + ' / ' + fmt(dur);
    progressEl.style.width = dur > 0 ? Math.min(100, (cur / dur) * 100) + '%' : '0%';
  };
  ws.onclose = () => { retry++; setTimeout(connect, Math.min(1000 * retry, 10000)); };
}
connect();