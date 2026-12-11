/* projects.js: animated filtering + detail modal */
(() => {
  const { $, $$ } = App, cards = $$('.project'), filters = $$('.filter'), modal = $('#modal');

  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', b === btn); });
    cards.forEach(card => {
      const show = btn.dataset.filter === 'all' || card.dataset.cat.split(' ').includes(btn.dataset.filter);
      if (show) { card.hidden = false; requestAnimationFrame(() => card.classList.remove('out')); }
      else { card.classList.add('out'); setTimeout(() => { if (card.classList.contains('out')) card.hidden = true; }, 300); }
    });
  }));

  const setLink = (a, url) => { a.hidden = !url; if (url) a.href = url; };
  const open = card => {
    const d = card.dataset, img = $('img', card);
    $('#mImg').src = img.src; $('#mImg').alt = img.alt;
    $('#mTitle').textContent = d.title; $('#mStatus').textContent = d.status; $('#mText').textContent = d.long; $('#mTech').textContent = 'stack: ' + d.tech;
    setLink($('#mLive'), d.live); setLink($('#mRepo'), d.repo); $('#mNote').hidden = !!(d.live && d.repo);
    modal.showModal();
  };
  $$('.open-modal').forEach(b => b.addEventListener('click', () => open(b.closest('.project'))));
  $('#mClose').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
})();
