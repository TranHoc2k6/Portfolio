/* terminal.js: boot typing sequence + interactive command console (supplemental to normal navigation) */
(() => {
  const { $, reduce, sleep } = App, out = $('#termOut'), form = $('#termForm'), input = $('#termIn'), body = $('#termBody'), term = $('#term');
  const scrollEnd = () => { body.scrollTop = body.scrollHeight; };

  /* Character-by-character typing with a blinking caret (CSS .typing::after) */
  async function print(text, cls = '', speed = 16) {
    const line = document.createElement('div'); line.className = 'ln ' + cls; out.append(line);
    if (reduce || !speed) line.textContent = text;
    else { line.classList.add('typing'); for (const ch of text) { line.textContent += ch; scrollEnd(); await sleep(speed); } line.classList.remove('typing'); }
    scrollEnd();
  }

  const go = id => () => { document.getElementById(id).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return [`Navigating to ${id}…`]; };
  const commands = {
    help: () => ['Available commands:', '  help       show this list', '  about      go to About', '  skills     go to Skills', '  projects   go to Projects', '  education  go to Education', '  contact    go to Contact', '  clear      clear the console'],
    about: go('about'), skills: go('skills'), projects: go('projects'), education: go('education'), contact: go('contact'),
    clear: () => { out.textContent = ''; return []; }
  };
  const history = []; let hi = 0;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const cmd = input.value.trim().toLowerCase(); input.value = ''; if (!cmd) return;
    history.push(cmd); hi = history.length;
    if (cmd !== 'clear') { const echo = document.createElement('div'); echo.className = 'ln cmd'; echo.textContent = '> ' + cmd; out.append(echo); }
    const run = commands[cmd];
    (run ? run() : [`command not found: ${cmd}. Type "help" to see what is available.`]).forEach(t => {
      const l = document.createElement('div'); l.className = 'ln' + (run ? ' dim' : ' err'); l.textContent = t; out.append(l);
    });
    scrollEnd();
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); hi = Math.max(0, hi - 1); input.value = history[hi]; }
    if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.min(history.length, hi + 1); input.value = history[hi] || ''; }
  });
  body.addEventListener('click', () => { if (!form.hidden && !getSelection().toString()) input.focus({ preventScroll: true }); });

  /* Window controls: red = clear, yellow = minimise, green = expand */
  term.addEventListener('click', e => {
    const act = e.target.dataset.act; if (!act) return;
    if (act === 'clear') out.textContent = '';
    if (act === 'min') term.classList.toggle('min'); 
    if (act === 'max') { term.classList.remove('min'); term.classList.toggle('max'); }
  });

  async function boot() {
    await print('Initializing personal system...');
    for (const t of ['[OK] Loading developer profile...', '[OK] Loading technical skills...', '[OK] Loading project archive...', '[OK] Establishing connection...']) await print(t, 'ok', 8);
    await sleep(reduce ? 0 : 250); await print('> whoami', 'cmd', 40); await sleep(reduce ? 0 : 200);
    for (const t of ["Hello, I'm [YOUR NAME]", 'Computer Science Student', 'Aspiring Developer']) await print(t, '', 14);
    await print('SYSTEM STATUS: READY', 'ok', 20);
    await print('Type "help" to explore from here, or use the menu.', 'dim', 0);
    form.hidden = false; scrollEnd();
  }
  document.body.classList.contains('ready') ? boot() : document.addEventListener('boot:done', boot, { once: true });
})();
