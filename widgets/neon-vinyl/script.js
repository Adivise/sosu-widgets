const waitingEl = document.getElementById('waiting');
const widgetEl = document.getElementById('widget');
const sleeveEl = document.getElementById('sleeve-art');
const labelEl = document.getElementById('label-art');
const rpmEl = document.getElementById('rpm');
const titleEl = document.getElementById('title');
const artistEl = document.getElementById('artist');
const timeEl = document.getElementById('time');
const progressEl = document.getElementById('progress');
const ph = sleeveEl.innerHTML;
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
    if (!d || !d.title) {
      waitingEl.classList.remove('hidden');
      widgetEl.classList.add('hidden');
      return;
    }
    waitingEl.classList.add('hidden');
    widgetEl.classList.remove('hidden');
    widgetEl.classList.toggle('paused', Boolean(d.paused));
    rpmEl.textContent = d.paused ? 'PAUSED' : '33 RPM';
    titleEl.textContent = d.title;
    artistEl.textContent = d.artist || 'Unknown Artist';
    if (d.imageFile !== lastImg) {
      lastImg = d.imageFile;
      if (d.imageFile) {
        const url = '/image?t=' + Date.now();
        sleeveEl.innerHTML = '<img src="' + url + '" alt="">';
        labelEl.innerHTML = '<img src="' + url + '" alt="">';
      } else {
        sleeveEl.innerHTML = ph;
        labelEl.innerHTML = '';
      }
    }
    const cur = Number(d.currentTime) || 0, dur = Number(d.duration) || 0;
    timeEl.textContent = fmt(cur) + ' / ' + fmt(dur);
    progressEl.style.width = dur > 0 ? Math.min(100, (cur / dur) * 100) + '%' : '0%';
  };
  ws.onclose = () => { retry++; setTimeout(connect, Math.min(1000 * retry, 10000)); };
}
connect();