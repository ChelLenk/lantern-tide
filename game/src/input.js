// Lantern Tide — keyboard and mouse, translated into game actions.
// main.js owns the rules; this file only says what the player did.

import { wakeAudio } from "./audio.js";

export function attachInput(canvas, state, actions) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  };
  const hitButton = (p) => (state.buttons || []).find(
    (b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);

  canvas.addEventListener("pointerdown", (event) => {
    wakeAudio();
    canvas.setPointerCapture?.(event.pointerId);
    const p = toGame(event);
    const button = hitButton(p);
    if (button) { actions.button(button.id); return; }
    actions.press(p);
  });
  canvas.addEventListener("pointerup", () => actions.release());
  canvas.addEventListener("pointercancel", () => actions.release());
  canvas.addEventListener("pointermove", (event) => { state.mouse = toGame(event); });

  window.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    wakeAudio();
    const key = event.key.toLowerCase();
    if (key === " " || key === "enter") { event.preventDefault(); actions.press(state.mouse || { x: 760, y: 300 }); }
    else if (key === "1" || key === "2" || key === "3" || key === "4") actions.button(`spot-${Number(key) - 1}`);
    else if (key === "b") actions.button("shop");
    else if (key === "h") actions.button("help");
    else if (key === "escape") actions.escape();
    else if (key === "r" && state.phase === "dayend") actions.button("restart");
  });
  window.addEventListener("keyup", (event) => {
    if (event.key === " " || event.key === "Enter") actions.release();
  });
}
