/* Hash router, role picker and sign-in. Sign-in is fake: any password works. */
const app = document.getElementById('app');
let toastTimer;
function toast(msg) { const t = document.getElementById('toast'); t.innerHTML = `${Art.clover(30)}<span>${esc(msg)}</span>`; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3200); }

const gate = (inner, foot = '') => `<div class="kid gate tone-sky">${Art.sky()}${Art.meadow()}<main>${inner}</main>${foot}</div>`;
function rolePicker() {
  app.innerHTML = gate(`<div class="brand">${Art.mascot(172)}<div><h1>Emma's<br>Learning Hub</h1><p class="bubble">Hôm nay ai vào học nào?</p></div></div>
    <div class="roles"><a class="role sun" href="#/login/student"><span class="role-pic" aria-hidden="true">${Art.pupils()}</span><strong>Học sinh</strong><em>Vào học bài</em></a>
    <a class="role grape" href="#/login/parent"><span class="role-pic" aria-hidden="true">${Art.family()}</span><strong>Phụ huynh</strong><em>Xem con học, thêm bài</em></a></div>`,
    `<p class="proto">Dữ liệu giả. <button class="link" type="button">Đặt lại từ đầu</button> <a class="link" href="fonts.html">Font chữ</a></p>`);
  app.querySelector('button.link').onclick = () => { Store.reset(); location.reload(); };
}

function login(role) {
  const kid = role === 'student';
  app.innerHTML = gate(`<form class="login"><a class="back" href="#/">${Art.icon('back')} Chọn lại</a><div class="login-head"><span aria-hidden="true">${kid ? Art.mascot(84) : Art.family()}</span><h1>${kid ? 'Bạn nào vào học?' : 'Phụ huynh đăng nhập'}</h1></div>
    ${kid ? `<div class="who">${Object.entries(STUDENTS).map(([k, s]) => `<button type="button" class="${s.tone}" data-u="${k}" aria-pressed="${k === state.student}"><span aria-hidden="true">${Art.pic(s.avatar)}</span>${s.name}</button>`).join('')}</div>` : ''}
    <label>Tên đăng nhập<input name="u" autocomplete="off" autocapitalize="none" value="${kid ? state.student : 'phuhuynh'}" required></label>
    <label>Mật khẩu<input name="p" type="password" autocomplete="off" value="banmau" required></label>
    <p class="error" role="alert"></p><button class="toy grass big" type="submit">Đăng nhập</button><p class="proto">Bản mẫu đã điền sẵn, chỉ cần bấm Đăng nhập.</p></form>`);
  const f = app.querySelector('form');
  app.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { f.u.value = b.dataset.u; app.querySelectorAll('[data-u]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  f.onsubmit = e => {
    e.preventDefault();
    if (!kid) { location.hash = '#/parent'; return; }
    const u = f.u.value.trim().toLowerCase();
    if (!STUDENTS[u]) { app.querySelector('.error').textContent = 'Không có tên đăng nhập này. Bản mẫu có hai bạn: bi và na.'; return; }
    state.student = u; Store.save(); location.hash = '#/student';
  };
}

function route() {
  Speech.stop(); Speech.use(null); window.onresize = null; document.documentElement.lang = 'vi';
  const [, a, b, c] = location.hash.split('/');
  if (a === 'login') login(b);
  else if (a === 'student' && b === 'trophies') trophyRoom(app);
  else if (a === 'student') studentHome(app);
  else if (a === 'lesson' && CONTENT[b]) openLesson(app, b, c === 'preview');
  else if (a === 'parent') parentArea(app, b || 'home');
  else rolePicker();
  if (a !== 'lesson') window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
