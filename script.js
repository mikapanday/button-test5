/* Effects are opt-in via data-effect on each button:
   - ripple: click ripple
   - magnetic: subtle pointer pull
   - sparkles: click spark burst
   - glitch: click/hover glitch pulse
   - liquid: adds extra "stir" on hover
   - sheen/shimmer/press: mostly CSS-driven; JS only enhances accessibility/timing
*/

const prefersReducedMotion =
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function onPointerDownRipple(btn, e) {
  if (prefersReducedMotion) return;
  const rect = btn.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const el = document.createElement("span");
  el.className = "ripple";
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  btn.appendChild(el);
  window.setTimeout(() => el.remove(), 700);
}

function burstSparkles(btn, e) {
  if (prefersReducedMotion) return;
  const rect = btn.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const count = 10;

  for (let i = 0; i < count; i += 1) {
    const s = document.createElement("span");
    s.className = "spark";
    const angle = (i / count) * Math.PI * 2;
    const dist = 22 + Math.random() * 20;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;
    s.style.left = `${x}px`;
    s.style.top = `${y}px`;
    s.style.setProperty("--dx", `${dx.toFixed(2)}px`);
    s.style.setProperty("--dy", `${dy.toFixed(2)}px`);
    s.style.opacity = `${0.55 + Math.random() * 0.35}`;
    s.style.width = `${4 + Math.random() * 5}px`;
    s.style.height = `${4 + Math.random() * 5}px`;
    btn.appendChild(s);
    window.setTimeout(() => s.remove(), 700);
  }
}

function glitchPulse(btn) {
  if (prefersReducedMotion) return;
  btn.classList.remove("glitching");
  // force reflow so the animation can retrigger
  void btn.offsetWidth;
  btn.classList.add("glitching");
  window.setTimeout(() => btn.classList.remove("glitching"), 320);
}

function attachMagnetic(btn) {
  if (prefersReducedMotion) return;

  const strength = 12; // px
  const onMove = (e) => {
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const nx = clamp(dx / (rect.width / 2), -1, 1);
    const ny = clamp(dy / (rect.height / 2), -1, 1);
    btn.style.setProperty("--mx", `${nx * strength}px`);
    btn.style.setProperty("--my", `${ny * strength}px`);
    btn.dataset.magnetic = "on";
  };

  const onLeave = () => {
    btn.dataset.magnetic = "off";
    btn.style.setProperty("--mx", `0px`);
    btn.style.setProperty("--my", `0px`);
  };

  btn.addEventListener("pointermove", onMove);
  btn.addEventListener("pointerleave", onLeave);
  btn.addEventListener("blur", onLeave);
}

function attachLiquidStir(btn) {
  if (prefersReducedMotion) return;
  btn.addEventListener("pointermove", (e) => {
    const rect = btn.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    btn.style.filter = `hue-rotate(${(x - 0.5) * 18}deg) saturate(${
      1.05 + y * 0.18
    })`;
  });
  btn.addEventListener("pointerleave", () => {
    btn.style.filter = "";
  });
}

function main() {
  const buttons = document.querySelectorAll("button.btn");
  for (const btn of buttons) {
    const effect = btn.dataset.effect || "";

    if (effect === "ripple") {
      btn.addEventListener("pointerdown", (e) => onPointerDownRipple(btn, e));
    }

    if (effect === "sparkles") {
      btn.addEventListener("pointerdown", (e) => burstSparkles(btn, e));
    }

    if (effect === "magnetic") {
      attachMagnetic(btn);
    }

    if (effect === "glitch") {
      btn.addEventListener("pointerdown", () => glitchPulse(btn));
      btn.addEventListener("pointerenter", () => glitchPulse(btn));
    }

    if (effect === "liquid") {
      attachLiquidStir(btn);
    }

    // keyboard parity for clicky effects
    btn.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      if (effect === "ripple") {
        const rect = btn.getBoundingClientRect();
        onPointerDownRipple(btn, {
          clientX: rect.left + rect.width / 2,
          clientY: rect.top + rect.height / 2,
        });
      }
      if (effect === "sparkles") {
        const rect = btn.getBoundingClientRect();
        burstSparkles(btn, {
          clientX: rect.left + rect.width / 2,
          clientY: rect.top + rect.height / 2,
        });
      }
      if (effect === "glitch") {
        glitchPulse(btn);
      }
    });
  }
}

main();


