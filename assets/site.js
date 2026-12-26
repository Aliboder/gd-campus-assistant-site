'use strict';

const root = document.documentElement;
const mast = document.querySelector('.mast');
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const theme = document.querySelector('#theme');
const sections = [...nav.querySelectorAll('a')].map(link => ({
  link, section: document.querySelector(link.hash),
}));

function updateThemeLabel() {
  const dark = root.dataset.theme === 'dark';
  theme.setAttribute('aria-label', dark ? '切换浅色模式' : '切换深色模式');
}
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  updateThemeLabel();
  setScreenImages();
  drawFrame(position);
  try {
    localStorage.setItem('ytx-theme', root.dataset.theme);
  } catch { /* 隐私模式下不跨页保存。 */ }
});
updateThemeLabel();

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '收起导航' : '展开导航');
  mast.classList.toggle('expanded', open);
  if (open) sections[0].link.focus({preventScroll: true});
}
menu.addEventListener('click', () => setMenu(!mast.classList.contains('expanded')));
document.addEventListener('click', event => {
  if (mast.classList.contains('expanded') && !menu.contains(event.target)) setMenu(false);
});
mast.addEventListener('focusout', event => {
  if (!mast.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mast.classList.contains('expanded')) {
    setMenu(false);
    menu.focus();
  }
});

let activeLink = nav.querySelector('[aria-current]');
function trackSection() {
  mast.classList.toggle('scrolled', window.scrollY > 12);
  const threshold = mast.offsetHeight + 24;
  let current = sections[0].link;
  for (const {link, section} of sections) {
    if (section.getBoundingClientRect().top <= threshold) current = link;
  }
  if (current !== activeLink) {
    if (activeLink) activeLink.removeAttribute('aria-current');
    current.setAttribute('aria-current', 'location');
    activeLink = current;
  }
}

const canOpenDialog = typeof document.createElement('dialog').showModal === 'function';
function openDialog(dialog) {
  dialog.querySelector('[role="status"]')?.replaceChildren();
  dialog.showModal();
  dialog.scrollTop = 0;
}
if (canOpenDialog) {
  document.querySelectorAll('[data-scan], a[href^="#m-"]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      openDialog(document.querySelector(link.hasAttribute('data-scan') ? '#scan' : link.hash));
    });
  });
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.addEventListener('click', event => {
      if (event.target === dialog || event.target.closest('.close')) {
        event.preventDefault();
        dialog.close();
      }
    });
    dialog.addEventListener('close', () => {
      if (location.hash === '#' + dialog.id) location.hash = 'ch05';
    });
  });
}
document.querySelectorAll('.copy').forEach(button => button.addEventListener('click', async () => {
  const status = button.nextElementSibling;
  try {
    await navigator.clipboard.writeText('袁同学课表');
    status.textContent = '已复制，去微信搜索即可';
  } catch {
    status.textContent = '请长按或选中复制「袁同学课表」';
  }
}));

// 标题、替代文本与图片文件名以各自的文章为准。无脚本时六篇文章按顺序显示。
const story = document.querySelector('.story');
const scene = story.querySelector('.scene');
const intro = story.querySelector('.intro');
const flanks = [...story.querySelectorAll('.flank')];
const center = story.querySelector('.center');
const tour = story.querySelector('.tour');
const features = document.querySelector('#features');
const articles = [...tour.querySelectorAll('article')];
const picker = [...tour.querySelectorAll('.picker a')];
const viewer = document.querySelector('#viewer');
const viewport = viewer.querySelector('.viewport');
const zoom = viewport.querySelector('button');
const example = document.querySelector('#example');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const film = center.querySelector('.film');
const studio = story.querySelector('.studio');
const dial = studio.querySelector('.dial');
const daylight = studio.querySelector('.daylight');
const rail = center.querySelector('.rail');
const loupe = story.querySelector('.loupe');
const glass = loupe.querySelector('.glass');
const reflection = document.createElement('span');
reflection.className = 'reflection';
film.appendChild(reflection);
const folio = story.querySelector('.folio');

// 见 devices.css，机身高为宽的 2.1 倍，旋转中心在高度的 37%，屏幕居中。
const screenRatio = .9364 / 549;
const pivot = 2.1 * .37;
const screenTop = (2.1 - screenRatio * 1191) / 2;
// 背景刻度、机身、放大镜各走一条轨迹。裁切坐标取自 549 × 1191 原图。
// side 为机身所在侧，size 是相对场景高度的宽度，top 是屏幕顶端的位置。
const shots = {
  week:     {side: 1, size: .56, top: .08, roll: 11, yaw: 17, pitch: 7, crop: [2, 563, 172, 172]},
  timeline: {side:-1, size: .455, top: .08, roll: -8, yaw: -14, pitch: 3, crop: [24, 672, 502, 82]},
  grades:   {side:-1, size: .64, top: -.148, roll: 6, yaw: -23, pitch: -5, crop: [24, 547, 502, 71]},
  exams:    {side: 1, size: .54, top: .09, roll: -8, yaw: 18, pitch: 5, crop: [24, 351, 502, 112]},
  calendar: {side: 1, size: .495, top: .055, roll: 9, yaw: 7, pitch: -4, crop: [42, 490, 464, 198]},
  focus:    {side:-1, size: .59, top: .06, roll: -9, yaw: -15, pitch: 8, crop: [148, 289, 254, 254]},
};

function makeDetail(shot) {
  const [x, y, w, h] = shot.crop;
  const img = glass.appendChild(new Image());
  img.alt = '';
  img.style.width = (549 / w * 100) + '%';
  img.style.left = -(x / w) * 100 + '%';
  img.style.top = -(y / h) * 100 + '%';
  return img;
}
const compare = document.querySelector('.compare');
const slider = compare.querySelector('input');
const directory = tour.querySelector('.picker');
const small = matchMedia('(max-width: 760px) and (min-height: 561px), (max-width: 539px)');
const screens = articles.map((article, i) => {
  const hash = '#' + article.id;
  // 文章在同一取景框中叠放，交给滚动坐标定位，避免浏览器按文章的布局位置跳转。
  article.removeAttribute('id');
  const img = i ? film.insertBefore(new Image(), reflection) : film.firstElementChild;
  img.alt = article.dataset.alt;
  const shot = shots[article.dataset.screen];
  return {...article.dataset, hash, img, article, shot, detail: makeDetail(shot)};
});
const otherMode = film.insertBefore(new Image(), reflection);
otherMode.alt = '';
otherMode.setAttribute('aria-hidden', 'true');
document.body.style.setProperty('--duration', screens.length + 2.36);
const school = document.querySelector('#schools');
const faq = document.querySelector('#faq');
const startSection = document.querySelector('#ch05');
const footer = document.querySelector('footer');
const schoolLogos = [...school.querySelectorAll('li')];
const badge = scene.querySelector('.badge');
const totem = scene.querySelector('.totem');
const rings = scene.querySelector('.rings');
const bezel = rings.querySelector('.bezel');
const question = totem.querySelector('.question');
const schoolStage = school.querySelector('.wrap');
const faqBody = faq.querySelector('.wrap > div');
const startCopy = startSection.querySelector('div');
const afterglow = scene.querySelector('.afterglow');
const codeSlot = startSection.querySelector('.code-slot');
const code = totem.appendChild(codeSlot.querySelector('img'));
code.classList.add('mini-code');
let position = 0;
let endingActive = true;
let selected = -1;
let exploring = false;
let geometry;
let detailPose;
const clamp = x => Math.min(1, Math.max(0, x));
const mix = (a, b, t) => a + (b - a) * t;
function ease(x) {
  const t = clamp(x);
  return reducedMotion.matches ? Math.round(t) : t * t * (3 - 2 * t);
}
function screenPath(screen, dark = root.dataset.theme === 'dark') {
  return 'assets/screens/' + screen + (dark ? '-night' : '') + '.png';
}
function setScreenImages() {
  for (const phone of flanks) {
    const slide = screens.find(item => item.hash === phone.hash);
    phone.querySelector('img').src = screenPath(slide.screen);
  }
  for (const slide of screens) slide.detail.src = slide.img.src = screenPath(slide.screen);
  otherMode.src = screenPath('focus', root.dataset.theme !== 'dark');
}

function showOriginal() {
  const slide = screens[selected];
  viewer.querySelector('strong').textContent = slide.name;
  const img = zoom.querySelector('img');
  img.src = screenPath(slide.screen);
  img.alt = slide.alt;
  zoom.setAttribute('aria-pressed', 'false');
  viewport.scrollTo(0, 0);
}
function interactive(el, on) {
  if (el.getAttribute('aria-hidden') === String(!on)) return;
  el.inert = !on;
  el.setAttribute('aria-hidden', String(!on));
  if (!('inert' in HTMLElement.prototype)) {
    const links = el.matches('a') ? [el] : el.querySelectorAll('a, button, input');
    for (const link of links) link.tabIndex = on ? 0 : -1;
  }
}
function selectScreen(index) {
  selected = index;
  const active = screens[index];
  screens.forEach(({article, img}, i) => {
    interactive(article, i === index);
    img.setAttribute('aria-hidden', String(i !== index));
    if (i === index) picker[i].setAttribute('aria-current', 'true');
    else picker[i].removeAttribute('aria-current');
  });
  exampleLink.hidden = !canOpenDialog || active.screen !== 'calendar';
  center.href = exploring && !canOpenDialog ? screenPath(active.screen) : active.hash;
  center.setAttribute('aria-label', exploring ? '放大' + active.name + '原图' : '查看七天周程');
  if (viewer.open) showOriginal();
}

// 开场、逐屏浏览、推近明暗对比共用一台机身。只在视口变化时测量尺寸。
function measureScene() {
  document.body.style.setProperty('--footer-height', footer.offsetHeight + 'px');
  const slot = codeSlot.getBoundingClientRect();
  const questions = faq.querySelector('.wrap').getBoundingClientRect();
  geometry = {
    height: scene.offsetHeight,
    width: scene.offsetWidth,
    bar: mast.offsetHeight,
    schoolTop: school.offsetTop,
    faqTop: faq.offsetTop,
    ctaTop: startSection.offsetTop,
    faqX: questions.x + questions.width * .202,
    seal: schoolStage.querySelector('.seal').offsetHeight,
    spread: schoolStage.offsetWidth,
    codeX: slot.left + slot.width / 2,
    codeY: slot.top + window.scrollY - startSection.offsetTop + slot.height / 2,
    codeSize: Math.min(slot.height, slot.width * .94),
    step: features.offsetTop,
    start: center.offsetTop,
    dockTop: mast.offsetHeight + directory.parentElement.offsetTop,
    mobileTop: mast.offsetHeight + folio.offsetTop + folio.offsetHeight + 21,
    frameWidth: folio.parentElement.offsetWidth,
    cover: flanks[0].offsetWidth,
    heroBottom: intro.offsetTop + intro.offsetHeight,
    closeup: slider.offsetWidth - 44,
    closeTop: small.matches ? mast.offsetHeight + 196 : mast.offsetHeight + (scene.offsetHeight - mast.offsetHeight) * .21,
  };
  for (const slide of screens) slide.pose = composeShot(slide, geometry);
}
function revealModes(out) {
  const dark = root.dataset.theme === 'dark';
  const split = mix(dark ? 0 : 1, slider.valueAsNumber / 100, out);
  compare.style.setProperty('--offset', (split - .5) * geometry.closeup + 'px');
  otherMode.style.visibility = out ? 'visible' : 'hidden';
  otherMode.style.clipPath = dark ? 'inset(0 ' + (1 - split) * 100 + '% 0 0)' : 'inset(0 0 0 ' + split * 100 + '%)';
}
// 后半程使用文档中的真实落点。问答展开时只会推迟收尾，不改变读到一半的正文位置。
function drawEnding(scroll, arrive) {
  const {width, height, bar, schoolTop, faqTop, ctaTop, faqX, codeX, codeY, codeSize} = geometry;
  const compact = small.matches;
  const depart = clamp((scroll - schoolTop) / (faqTop - schoolTop));
  const side = ease((depart - .19) / .81);
  const close = ease((scroll - ctaTop + height * .88) / (height * .88));
  const tilt = ease((arrive - .285) / .51);
  const unfold = ease((arrive - .445) / .29);
  const flight = Math.sin(side * Math.PI);
  const sweep = Math.sin(close * Math.PI);
  const read = Math.max(0, scroll - faqTop);
  const schoolY = bar + (height - bar) * (compact ? .487 : .48);
  const faqY = compact ? bar + height * .128 : height * .54;
  const schoolSize = Math.min(width * (compact ? .211 : .126), height * (compact ? .121 : .182), 208);
  const faqSize = Math.min(width * (compact ? .48 : .33), height * (compact ? .218 : .525), 540);
  // 竖屏阅读区占满整行，镜头沿右边缘绕开正文，再从下方接住小程序码。
  const bridge = compact ? ease((read - .05 * height) / (ctaTop - faqTop - .45 * height)) : close;
  const turn = ease((side - .08) / .72);
  const flip = ease((bridge - .19) / .62);
  const size = mix(mix(schoolSize, faqSize, side), codeSize, bridge);
  const x = mix(mix(width / 2, compact ? width / 2 : faqX, side), codeX, bridge)
    + (compact ? Math.sin(bridge * Math.PI) * width * 1.38 : 0);
  const qrY = codeY + (compact ? ctaTop - scroll : Math.min(0, ctaTop - scroll));
  const y = mix(mix(schoolY + (1 - tilt) * height * .11, faqY, side), qrY, bridge)
    + (compact ? .065 * height * flight - read * (1 - bridge) : height * (-.086 * flight + .082 * sweep));
  const scale = (size / 256) * (1 + .14 * flight + (compact ? 0 : .16 * sweep));
  afterglow.style.opacity = arrive;
  afterglow.style.setProperty('--drift', (-18 * side + 29 * close) + '%');
  afterglow.style.setProperty('--angle', (9 - side * 24 + close * 21) + 'deg');
  totem.style.visibility = tilt ? 'visible' : 'hidden';
  totem.style.opacity = tilt;
  totem.style.transform = `translate3d(${x - 128}px, ${y - 128}px, 0)`;
  // 同一枚表盘由水平展台转至正面。转动刻度，校名和二维码始终正向显示。
  const platter = Math.min(width * (compact ? 1.28 : .83), height * (compact ? .87 : 1.32), 1410);
  const dialSize = mix(mix(platter, faqSize * (compact ? 1.12 : 1.52), side), codeSize * (compact ? 1.63 : 2.18), bridge);
  const slant = (1 - side) * (compact ? .58 : .39) + side - .47 * sweep;
  rings.style.transform = `translateY(${(1 - side) * schoolSize * .21}px)
    rotate(${-22 * flight + 34 * sweep}deg) scale(${(dialSize / 256) * (.52 + tilt * .48)}) scaleY(${slant})`;
  bezel.style.transform = `rotate(${tilt * 102 + side * 190 + close * 205}deg)`;
  // 在侧边完全朝向镜头时交替正反面，避免两种图案重叠。
  const phase = turn + flip;
  const face = Math.round(phase);
  const angle = (phase - face) * 180 + (unfold - 1) * 90;
  const roll = mix(-11 - 14 * flight, 0, flip);
  [badge, question, code].forEach((surface, i) => {
    surface.style.visibility = unfold && i === face ? 'visible' : 'hidden';
    if (i === face) {
      surface.style.transform = `perspective(1100px) rotateZ(${roll}deg) rotateY(${angle}deg) scale(${scale})`;
    }
  });
  const readable = flip === 1;
  code.style.pointerEvents = readable ? 'auto' : 'none';
  if (code.getAttribute('aria-hidden') !== String(!readable)) code.setAttribute('aria-hidden', String(!readable));

  placeSchools(window.scrollY, schoolY, arrive, depart);
  const drift = reducedMotion.matches ? 0 : 1 - side;
  faqBody.style.transform = `translate3d(${compact ? 0 : drift * 9}%, 0, 0)`;
  startCopy.style.transform = `translate3d(${compact || reducedMotion.matches ? 0 : (close - 1) * 12}%, 0, 0)`;
}

function placeSchools(scroll, centerY, arrive, depart) {
  const {bar, height, schoolTop, seal, spread} = geometry;
  const compact = small.matches;
  const expand = ease((arrive - .48) / .38);
  const retract = ease((depart - .115) / .27);
  const lift = reducedMotion.matches ? 0 : (scroll - schoolTop) * ease((arrive - .25) / .33) * (1 - ease((depart - .34) / .28));
  const reveal = reducedMotion.matches ? 1 : expand * (1 - retract);
  schoolStage.style.setProperty('--reveal', reveal);
  schoolStage.style.pointerEvents = reveal > .4 ? 'auto' : 'none';
  schoolStage.style.transform = `translate3d(0,${lift}px,0)`;
  schoolLogos.forEach((item, i) => {
    const near = i >= 2;
    const dir = i % 2 ? 1 : -1;
    const depth = near ? 1 : -1;
    const appear = ease((arrive - .49 - i * .032) / .36);
    const open = reducedMotion.matches ? 1 : appear * (1 - retract);
    const radius = compact ? .269 : near ? .297 : .202;
    const x = spread * radius * dir * (.62 + .38 * open);
    const y = centerY - seal / 2 + (height - bar) * depth * (.83 + .17 * open) * (compact ? .181 : .145);
    const angle = (1 - open) * (near ? 16 : -16);
    item.style.opacity = ease(open * 1.25);
    item.lastElementChild.style.opacity = ease((open - .48) * 2);
    item.style.transform = `translate(-50%,0) translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(${.38 + open * .62})`;
  });
}
// 为每个页面选一处真实内容，周程与时间线的镜头对准同一节课。
function composeShot({shot, screen}, view) {
  const {width, height, bar, frameWidth, dockTop} = view;
  const {side, size, roll, yaw, pitch, crop} = shot;
  const round = crop[2] === crop[3];
  const portrait = small.matches;
  const anchor = portrait ? Math.min(width * .055, 36) : frameWidth * .253;
  const phoneWidth = portrait
    ? Math.min(width * .739, (height - bar) * size * .84, 420)
    : Math.min(frameWidth * .487, height * size, 720);
  const top = portrait ? view.mobileTop + Math.max(0, shot.top * height * .23) : bar + shot.top * (height - bar);
  const lensWidth = portrait
    ? round ? Math.min(width * .436, height * .204) : Math.min(width * .84, 410, height * .47)
    : round ? Math.min(frameWidth * .232, height * .31) : Math.min(frameWidth * .435, height * .61);
  const lensHeight = lensWidth * crop[3] / crop[2];
  // 按截图中课程条相对机身旋转中心的距离，求投影后的特写位置。
  const dx = (crop[0] + crop[2] / 2 - 549 / 2) * screenRatio;
  const dy = (crop[1] + crop[3] / 2) * screenRatio + screenTop - pivot;
  const radians = roll * Math.PI / 180;
  const naturalY = top + phoneWidth * (pivot + dy * Math.cos(radians));
  const lensY = Math.min(naturalY - (screen === 'week' ? phoneWidth * .06 : 0),
    dockTop - lensHeight / 2 - (portrait ? 19 : 28));
  const shift = round ? (screen === 'week' ? .408 : .044) : .092;
  const projectedX = side * (anchor - phoneWidth * shift) - dy * phoneWidth * Math.sin(radians);
  const limit = (width - lensWidth) / 2 - 14;
  const lensX = portrait ? Math.min(limit, Math.max(-limit, projectedX))
    : side * Math.max(side * projectedX, lensWidth / 2 - frameWidth * .035);
  return {x: anchor * side, top, w: phoneWidth, roll, yaw, pitch, lensWidth, lensHeight, lensX, lensY, dx, dy};
}

// 首屏三台机身共享同一消失点，两侧相机退场后，中间的周程沿弧线推到眼前。
function opening(entry) {
  const {width, frameWidth, height, bar, cover, heroBottom} = geometry;
  const portrait = small.matches;
  const x = portrait ? 0 : Math.min(frameWidth * .23, 376);
  const top = portrait ? heroBottom + height * .051 : bar + (height - bar - 2.1 * cover) * .49;
  const turn = entry === 1 ? 0 : Math.sin(entry * Math.PI);
  if (entry < .6) flanks.forEach((el, i) => {
    const side = i ? 1 : -1;
    const gap = portrait ? .63 : .615;
    const dx = x + side * (gap + entry * 1.62) * cover;
    const dy = top + cover * (.09 + side * .072 + entry * .55);
    const roll = side * (16 + 27 * entry) - 3;
    const yaw = -side * (23 + 36 * entry);
    el.style.transform = `translate3d(calc(-50% + ${dx}px),calc(${dy}px + var(--lift)),0)
      rotateZ(${roll}deg) rotateY(${yaw}deg) rotateX(5deg) scale(${.843 - .25 * entry})`;
  });
  return {
    x: x * (1 - entry) - turn * Math.min(width * .158, 285),
    top: (top - geometry.start) * (1 - entry) - turn * cover * (portrait ? .53 : .34),
    zoom: turn * (portrait ? .47 : .52),
    roll: -6 * (1 - entry) - 12 * turn,
    yaw: -14 * (1 - entry) - 24 * turn,
    pitch: 5 * (1 - entry) + 7 * turn,
  };
}

// 玻璃特写先贴回原图，在镜面高光掠过时切换，再从新界面抬起。
function moveDetail(active, alpha, camera) {
  loupe.style.visibility = alpha > 0 ? 'visible' : 'hidden';
  if (!alpha) return;
  const {lensWidth: width, lensHeight: height, lensX, lensY, dx, dy} = active.pose;
  const round = height === width;
  const x = geometry.width / 2 + mix(camera.x, lensX, alpha) - width / 2;
  const y = mix(camera.y, lensY, alpha) - height / 2;
  if (active.pose !== detailPose) {
    detailPose = active.pose;
    loupe.style.width = width + 'px';
    loupe.style.height = height + 'px';
    loupe.style.borderRadius = round ? '50%' : width * .043 + 'px';
    loupe.classList.toggle('optical', round);
    for (const slide of screens) slide.detail.hidden = slide !== active;
  }
  // 从当前机身的旋转中心投影到裁切位置，收拢时回到屏幕原角度和比例。
  const back = 1 - alpha;
  const offset = back * camera.w;
  const scale = mix(active.shot.crop[2] * screenRatio * camera.w / width, 1, alpha);
  loupe.style.opacity = ease(alpha * 4);
  loupe.style.transform = alpha === 1
    ? `translate(${Math.round(x)}px, ${Math.round(y)}px)`
    : `translate3d(${x}px,${y}px,0) rotateZ(${camera.roll * back}deg) rotateY(${camera.yaw * back}deg)
       rotateX(${camera.pitch * back}deg) translate(${dx * offset}px,${dy * offset}px) scale(${scale})`;
}

function moveCamera({entry, slide, out, leave, arrive}) {
  const {width, height, start, cover, closeup, closeTop} = geometry;
  const index = Math.floor(slide);
  const first = screens[index];
  const second = screens[Math.min(index + 1, screens.length - 1)];
  const t = slide - index;
  const arc = Math.sin(t * Math.PI);
  const cross = first.shot.side !== second.shot.side;
  const pose = key => mix(first.pose[key], second.pose[key], t);
  const span = arrive ? 0 : entry * (1 - out);
  const introShot = opening(entry);
  const x = pose('x') * span + introShot.x;
  const top = mix(mix(start, pose('top'), entry), closeTop, out) + leave * height * .12 + introShot.top;
  // 过中线时拉远，留在同侧时推近。静止帧用目标宽度，避免图片二次采样。
  const zoomBy = cross ? -.32 : .12;
  const w = mix(mix(cover, pose('w'), entry), closeup, out) * (1 + arc * zoomBy + introShot.zoom) * (1 - leave * .63);
  const basis = entry < 1 ? cover : out || arrive ? closeup : Math.round(first.pose.w);
  const y = top - start + (w - basis) * pivot + arc * height * (cross ? .05 : -.09);
  const roll = (pose('roll') + arc * (cross ? 0 : 4)) * span + introShot.roll;
  const yaw = (pose('yaw') - arc * 11) * span + leave * 90 + introShot.yaw;
  const pitch = (pose('pitch') + arc * (cross ? 10 : -4)) * span + introShot.pitch;
  const light = ease((t - .315) / .37);
  center.style.width = basis + 'px';
  center.style.opacity = 1 - leave ** 3;
  center.style.transform = entry === 1 && !span && !leave
    ? `translate(-50%, ${y}px)`
    : `translate3d(calc(-50% + ${x}px),${y}px,0) rotateZ(${roll}deg) rotateY(${yaw}deg) rotateX(${pitch}deg) scale(${w / basis})`;
  rail.style.transform = `translateX(${-yaw * .115}%)`;
  studio.style.opacity = Math.min(1, span * 1.3 + (1 - entry) * .47);
  const ringX = width / 2 + x * .89;
  const ringY = height * ((small.matches ? .68 : .55) + .06 * arc);
  const angle = slide * 48 + entry * 150 - 88 + out * 30;
  const orbit = `translate3d(calc(-50% + ${ringX}px),calc(-50% + ${ringY}px),0)`;
  dial.style.transform = `${orbit} rotate(${angle}deg) scale(${1.3 - .38 * span + arc * .18 - .53 * (1 - entry)})`;
  daylight.style.transform = orbit;
  const detailAlpha = ease((span - .52) / .48) * ease((Math.abs(.5 - t) - .115) / .31);
  moveDetail(screens[selected], detailAlpha, {x, y: start + y + basis * pivot, w, roll, yaw, pitch});
  studio.style.setProperty('--veil', small.matches ? 0 : x / (geometry.frameWidth * .253));
  // 从下向上用同一条斜线揭开下一屏，不做文字叠化。
  const edge = 110 - light * 120;
  reflection.style.visibility = light > 0 && light < 1 ? 'visible' : 'hidden';
  reflection.style.transform = `translate3d(0,${edge - 50}%,0)`;
  const travel = ease((Math.min(t, 1 - t) - .07) / .2);
  directory.style.setProperty('--marker', 1 - .84 * travel);
  directory.classList.toggle('moving', travel > .58);

  // 页面切换时保持状态栏重合，标题随画面换侧。目录仍然固定，方便跳转。
  const active = screens[selected];
  const flip = active.shot.side === -1 && !small.matches;
  const fade = ease(Math.abs(.5 - t) * 3.6);
  folio.style.opacity = fade;
  folio.style.transform = `translate3d(${flip ? 139 : 0}%, ${(slide - selected) * -76}px, 0)`;
  screens.forEach(({img, article}, i) => {
    article.style.visibility = selected === i ? 'visible' : 'hidden';
    img.style.visibility = i === index || (i === index + 1 && light > 0) ? 'visible' : 'hidden';
    if (i === index || i === index + 1) {
      img.style.clipPath = i === index ? 'none'
        : `polygon(0 ${edge + 5}%,100% ${edge - 5}%,100% 100%,0 100%)`;
    }
  });
}

function drawFrame(time) {
  position = time;
  const entry = ease(time / .9);
  const scroll = time * geometry.step;
  const arrive = ease(1 + (scroll - geometry.schoolTop) / geometry.height);
  mast.style.setProperty('--read', clamp(scroll / geometry.ctaTop).toFixed(5));
  const leave = ease(arrive / .59);
  const out = ease((time - screens.length - .14) / .83) * (1 - leave);
  const turn = Math.min(screens.length - 1, Math.max(0, time - 1));
  const from = Math.floor(turn);
  const fraction = ease((turn - from - .07) / .86);
  const slide = from + fraction;
  const next = Math.round(slide);
  const showing = entry > .72 && out < .33 && arrive === 0;
  if (selected !== next || showing !== exploring) {
    exploring = showing;
    story.classList.toggle('exploring', showing);
    interactive(tour, showing);
    selectScreen(next);
  }
  story.classList.toggle('comparing', out >= .9);
  interactive(compare, out >= .9);
  interactive(intro, entry < .32);
  interactive(center, out < .33 && !arrive);
  interactive(loupe, showing && canOpenDialog);
  for (const phone of flanks) interactive(phone, entry < .48);

  scene.style.setProperty('--p', entry.toFixed(4));
  scene.style.setProperty('--out', out.toFixed(4));
  directory.style.setProperty('--slide', slide.toFixed(4));
  tour.style.opacity = arrive ? 0 : clamp(entry * 2.5 - 1.5) * clamp(1 - out * 2);
  moveCamera({entry, slide, out, leave, arrive});
  revealModes(out);
  if (arrive || endingActive) drawEnding(scroll, arrive);
  endingActive = arrive > 0;
}

// 保留浏览器的滚动惯性及所有原生输入方式。平滑离散滚轮步长，触摸和减少动态效果直接跟手。
const coarse = matchMedia('(pointer: coarse)');
let frame = 0;
let lastTime = 0;
function positionAtScroll() {
  return Math.max(0, window.scrollY / geometry.step);
}
function animate(now) {
  frame = 0;
  trackSection();
  const goal = positionAtScroll();
  const distance = goal - position;
  const immediate = coarse.matches || reducedMotion.matches || Math.abs(distance) > .9 ||
    Math.abs(distance) < .001;
  const weight = immediate ? 1 : 1 - Math.exp(-Math.max(8, Math.min(36, now - lastTime)) / 62);
  lastTime = now;
  if (distance) drawFrame(position + distance * weight);
  if (!immediate) scheduleStage();
}
function scheduleStage() {
  if (!frame) frame = requestAnimationFrame(animate);
}
function refreshStage() {
  measureScene();
  endingActive = true;
  trackSection();
  drawFrame(positionAtScroll());
}
window.addEventListener('scroll', scheduleStage, {passive: true});
window.addEventListener('resize', refreshStage);
if ('ResizeObserver' in window) {
  const observer = new ResizeObserver(refreshStage);
  for (const el of [scene, school, faq, startSection, footer]) observer.observe(el);
}
reducedMotion.addEventListener('change', refreshStage);

function remember(hash) {
  try {
    history.replaceState(null, '', hash);
  } catch { /* 受限 WebView 仍允许浏览界面。 */ }
}
function showTour(hash, instant = false) {
  const index = screens.findIndex(item => item.hash === hash);
  if (index === -1) return false;
  const jump = instant || viewer.open || reducedMotion.matches;
  window.scrollTo({top: (index + 1) * geometry.step, behavior: jump ? 'instant' : 'smooth'});
  if (jump) drawFrame(index + 1);
  return true;
}
function changeScreen(index) {
  const hash = screens[(index + screens.length) % screens.length].hash;
  showTour(hash);
  remember(hash);
}

function openViewer() {
  showOriginal();
  openDialog(viewer);
}
for (const link of [...picker, ...flanks, center]) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (link === center && exploring) {
      if (!canOpenDialog) return;
      event.preventDefault();
      openViewer();
      return;
    }
    event.preventDefault();
    if (showTour(link.hash)) remember(link.hash);
  });
}
document.querySelectorAll('.arrows button:not(.close)').forEach(button => {
  button.addEventListener('click', () => changeScreen(selected + (button.matches('.next') ? 1 : -1)));
});
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.matches('input')) return;
  if (!viewer.open && (!exploring || scene.getBoundingClientRect().bottom < innerHeight / 2 ||
    document.querySelector('dialog[open]') || mast.classList.contains('expanded'))) return;
  if (zoom.getAttribute('aria-pressed') === 'true' && viewer.open) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  changeScreen(selected + (event.key === 'ArrowLeft' ? -1 : 1));
});
for (const surface of [center, loupe, viewport]) {
  let start;
  surface.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  surface.addEventListener('touchend', event => {
    if (!start || event.touches.length || !exploring) return;
    if (viewer.open && zoom.getAttribute('aria-pressed') === 'true') return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(40, Math.abs(end.clientY - start.clientY) * 1.5)) {
      changeScreen(selected + (dx > 0 ? -1 : 1));
    }
  }, {passive: true});
}
zoom.addEventListener('click', event => {
  const rect = zoom.getBoundingClientRect();
  const x = event.detail ? (event.clientX - rect.left) / rect.width : .5;
  const y = event.detail ? (event.clientY - rect.top) / rect.height : .5;
  zoom.setAttribute('aria-pressed', String(zoom.getAttribute('aria-pressed') !== 'true'));
  viewport.scrollTo(x * zoom.offsetWidth - viewport.clientWidth / 2, y * zoom.offsetHeight - viewport.clientHeight / 2);
});
const magnify = document.querySelector('.magnify');
const exampleLink = document.querySelector('.example-link');
magnify.hidden = exampleLink.hidden = !canOpenDialog;
magnify.addEventListener('click', openViewer);
loupe.addEventListener('click', openViewer);
exampleLink.addEventListener('click', () => openDialog(example));

function updateComparison() {
  slider.setAttribute('aria-valuetext', '浅色 ' + slider.value + '%，深色 ' + (100 - slider.valueAsNumber) + '%');
  drawFrame(position);
}
slider.addEventListener('input', updateComparison);

// 仅导出本站示例，时间统一按北京时间转为 UTC。
const download = document.querySelector('.download');
const choices = [...document.querySelectorAll('.choice input')];
function icsTime(date) {
  return date.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
}
function calendarTime(date, time) {
  return icsTime(new Date(date + 'T' + time + ':00+08:00'));
}
function exportSample() {
  const events = [
    ['2026-12-28', '08:00', '09:40', '高等数学(1)', '教3-112'],
    ['2026-12-28', '13:10', '14:50', '交通系统规划', '教7-305'],
    ['2026-12-28', '15:00', '16:40', 'Python 程序设计', '实验楼A-301'],
  ];
  const include = key => choices.some(item => item.checked && item.value === key);
  if (include('exam')) events.push(
    ['2027-01-01', '09:00', '11:00', '高等数学(2) 考试', '教3-205'],
    ['2027-01-07', '14:00', '16:00', '大学物理(1) 考试', '教2-318'],
  );
  if (include('manual')) events.push(['2026-12-26', '12:10', '13:10', '小组讨论', '图书馆3楼讨论间B']);
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//YTX//Campus Demo//ZH'];
  const stamp = icsTime(new Date());
  for (const [date, start, end, name, place] of events) {
    const from = calendarTime(date, start);
    lines.push('BEGIN:VEVENT', 'UID:demo-' + from + '@ytx.example', 'DTSTAMP:' + stamp,
      'DTSTART:' + from, 'DTEND:' + calendarTime(date, end), 'SUMMARY:【示例】' + name,
      'LOCATION:' + place, 'END:VEVENT');
  }
  lines.push('END:VCALENDAR', '');
  download.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.join('\r\n'));
  download.querySelector('output').textContent = events.length;
}
choices.forEach(choice => {
  choice.addEventListener('change', exportSample);
});
exportSample();

function followFragment() {
  if (showTour(location.hash, true)) return;
  const target = document.getElementById(location.hash.slice(1));
  if (!target) return;
  if (target.matches('details')) {
    target.open = true;
    target.scrollIntoView();
  } else if (target.matches('.policy') && canOpenDialog && !target.open) {
    openDialog(target);
  }
}
document.querySelectorAll('a[href="#scope"]').forEach(link => link.addEventListener('click', () => {
  document.querySelector('#scope').open = true;
}));
root.classList.add('js');
setScreenImages();
refreshStage();
updateComparison();
followFragment();
window.addEventListener('hashchange', followFragment);
