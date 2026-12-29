/* Scroll-driven bubblegum transition: hero character -> bubble fills the screen -> pop -> Work. Needs gsap, ScrollTrigger, character-gum.js */
(() => {
const root = document.documentElement, $ = s => document.querySelector(s);
const show = $('#show'), desk = $('#desk'), home = $('#home'), title = $('#work h1');
if (!root.classList.contains('gs')) return;                       // reduced motion or no WebGL: plain page
if (!window.gsap || !window.ScrollTrigger || !window.Gum) { root.classList.remove('gs'); return; }
gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ignoreMobileResize: true});
const Gum = window.Gum;
const bubble = {v: 0};
let quiet = Date.now() + 900, armed = false, batch = [];          // quiet: jumps by link, reload or Back never play the pop

/* the heading is split into words so they can arrive one by one */
title.setAttribute('aria-label', title.textContent);
title.innerHTML = title.textContent.split(' ').map(w => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
const words = gsap.utils.toArray('#work h1 .w>span'), cards = () => gsap.utils.toArray('#every a');

const plain = () => { batch.forEach(t => t.kill()); batch = []; armed = false; gsap.killTweensOf([...words, '#sift', ...cards()]); gsap.set([...words, '#sift', ...cards()], {clearProps: 'all'}); };
const arm = () => { if (armed) return; armed = true; gsap.set(words, {yPercent: 115, rotation: 5}); gsap.set('#sift', {opacity: 0, y: 34}); gsap.set(cards(), {opacity: 0, y: 110, scale: .95}); };
const reveal = () => { arm();
  gsap.to(words, {yPercent: 0, rotation: 0, duration: .95, ease: 'back.out(1.5)', stagger: .032, delay: .16, clearProps: 'transform'});
  gsap.to('#sift', {opacity: 1, y: 0, duration: .8, ease: 'power3.out', delay: .62, clearProps: 'all'});
  batch = ScrollTrigger.batch(cards(), {start: 'top bottom+=60', once: true, interval: .08, onEnter: b =>
    gsap.to(b, {opacity: 1, y: 0, scale: 1, duration: 1, ease: 'back.out(1.25)', stagger: .14, delay: .1, clearProps: 'all'})}); };

const cleared = v => { desk.classList.toggle('popped', v); tone(!v && bubble.v > .88); };
const tone = pink => { if (pink === ('pink' in root.dataset)) return; if (pink) root.dataset.pink = ''; else delete root.dataset.pink; dispatchEvent(new Event('pink')); };   // menu text is black only on pink
const finish = () => { Gum.gone(); cleared(true); desk.classList.add('gone'); plain(); };
addEventListener('gumpop', () => { cleared(true); reveal(); });
addEventListener('gumgone', () => desk.classList.add('gone'));

const hold = () => $('#work .lead').offsetHeight - $('#work .intro').offsetHeight;
const calm = () => Date.now() < quiet;
const tl = gsap.timeline({defaults: {ease: 'none'}, scrollTrigger: {
  trigger: show, start: 'top top', end: () => '+=' + (show.offsetHeight - desk.offsetHeight - hold()), scrub: true, invalidateOnRefresh: true,
  onUpdate: s => { if (home.hidden || home.classList.contains('solo')) return; if (s.progress > .55 && s.progress < 1 && !calm()) arm(); },
  onLeave: s => { if (home.hidden || home.classList.contains('solo')) return;
    if (calm() || !Gum.ready || scrollY > s.end + innerHeight * 1.2) finish(); else Gum.pop(); },
  onEnterBack: () => { if (home.hidden || home.classList.contains('solo')) return;
    const soft = Gum.mode !== 'scene' && !calm(); desk.classList.remove('gone'); cleared(false); Gum.back(1);
    if (soft) gsap.fromTo(desk, {opacity: 0}, {opacity: 1, duration: .35, ease: 'power1.out', clearProps: 'opacity'}); },
  onLeaveBack: () => plain()
}});
tl.to(bubble, {v: 1, duration: .94, onUpdate: () => { Gum.set(bubble.v);
  tone(bubble.v > .88 && !desk.classList.contains('popped')); }}, .03);   // menu text turns black on pink
tl.to('#shy .l', {x: () => -innerWidth*.16, duration: .45, ease: 'power2.in'}, .4).to('#shy .r', {x: () => innerWidth*.16, duration: .45, ease: 'power2.in'}, .4);
tl.to('#cube', {x: () => innerWidth*.45, y: () => (innerWidth/innerHeight < .9 ? .2 : -.3)*innerHeight, rotation: 70, duration: .42, ease: 'power2.in'}, .42);   // the bubble pushes the cube away
tl.to({}, {duration: .001}, .999);

/* other views, filters and in-page links */
document.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) quiet = Date.now() + 1600; }, true);
addEventListener('hashchange', () => { quiet = Date.now() + 1600; }, true);
/* after a jump, match the hero to where the page now is */
const sync = () => { const t = tl.scrollTrigger; if (home.hidden || home.classList.contains('solo') || !Gum.ready) return;
  const p = (scrollY - t.start)/Math.max(1, t.end - t.start);
  if (p >= 1) { if (Gum.mode === 'scene' && calm()) finish(); }
  else if (Gum.mode !== 'scene') { desk.classList.remove('gone'); cleared(false); Gum.back(Math.max(0, bubble.v)); plain(); } };
document.addEventListener('viewchange', () => { quiet = Date.now() + 700; plain(); ScrollTrigger.refresh(); requestAnimationFrame(sync); });
let still; addEventListener('scroll', () => { clearTimeout(still); still = setTimeout(sync, 180); }, {passive: true});
addEventListener('gumready', () => { if (tl.scrollTrigger.progress >= 1) finish(); else Gum.set(bubble.v); });
addEventListener('gumfail', () => { root.classList.remove('gs'); desk.classList.remove('popped', 'gone'); plain(); tl.scrollTrigger.kill(); });
$('#kinds').addEventListener('click', () => requestAnimationFrame(() => ScrollTrigger.refresh()));
})();
