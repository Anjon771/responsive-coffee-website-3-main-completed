// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  // Ice cubes: x, y, size, turn. They fall in one after the other.
  const ICE = [[92, 770, 190, 12], [250, 740, 180, -18], [70, 580, 200, -14], [262, 550, 200, 22], [54, 380, 210, 8], [266, 350, 210, -12], [130, 180, 220, 20], [280, 150, 190, -24]];
  $("ices").innerHTML = ICE.map(([, , s]) => `<image href="img/ice.webp" width="${s}" height="${s}"/>`).join("");
  const cubes = [...$("ices").children], steps = [...document.querySelectorAll("#steps li")];
  let step = -1;
  function pour(p) {
    cubes.forEach((c, i) => {
      const [x, y, s, r] = ICE[i], t = part(p, 0.01 + i * 0.024, 0.09 + i * 0.024), e = 1 - (1 - t) ** 2;
      c.setAttribute("transform", `translate(${x} ${y - (1 - e) * 1100}) rotate(${r + (1 - e) * 160} ${s / 2} ${s / 2})`);
    });
    $("cof").setAttribute("transform", `translate(0 ${1010 - part(p, 0.29, 0.5) * 800})`);
    $("cof").style.opacity = 1;
    const m = part(p, 0.54, 0.76);
    $("milk").setAttribute("transform", `translate(0 ${190 - (1 - m) * 60}) scale(1 ${m})`); $("milk").style.opacity = Math.min(0.92, m * 2);
    const real = part(p, 0.77, 0.84); $("real").style.opacity = real; $("made").style.opacity = 1 - part(p, 0.81, 0.86);
    const n = p < 0.27 ? 0 : p < 0.52 ? 1 : p < 0.78 ? 2 : 3;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); pour(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Ice and beans follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The glass flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
