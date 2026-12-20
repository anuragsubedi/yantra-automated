import { greet, close } from "./world.js";
export function controls(s, canvas) {
  const find = (q) => document.querySelector(q);
  const stick = find("#stick"),
    button = find("#action"),
    dialog = find("dialog");
  let x = 0,
    z = 0,
    move,
    look;
  const keys = new Set();
  function reset() {
    move = look = null;
    x = z = 0;
    keys.clear();
    find("i").style.transform = "";
  }
  window.onblur = reset;
  find("#help").onclick = () => {
    reset();
    dialog.showModal();
  };
  button.onclick = () => greet(s);
  window.onkeydown = (e) => {
    if (dialog.open) return;
    keys.add(e.code);
    if (e.code === "KeyE" && !e.repeat) greet(s);
  };
  window.onkeyup = (e) => keys.delete(e.code);
  function push(e) {
    const r = stick.getBoundingClientRect();
    x = (e.clientX - r.x - r.width / 2) / 36;
    z = (e.clientY - r.y - r.height / 2) / 36;
    const d = Math.max(1, Math.hypot(x, z));
    x /= d;
    z /= d;
    find("i").style.transform = "translate(" + 36 * x + "px," + 36 * z + "px)";
  }
  stick.onpointerdown = (e) => {
    move = e.pointerId;
    stick.setPointerCapture(move);
    push(e);
  };
  stick.onpointermove = (e) => {
    if (move === e.pointerId) push(e);
  };
  stick.onlostpointercapture = (e) => {
    if (move === e.pointerId) {
      move = null;
      x = z = 0;
      find("i").style.transform = "";
    }
  };
  canvas.onpointerdown = (e) => {
    look = e;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onlostpointercapture = (e) => {
    if (look?.pointerId === e.pointerId) look = null;
  };
  canvas.onpointermove = (e) => {
    if (look?.pointerId !== e.pointerId) return;
    s.yaw -= (e.clientX - look.clientX) * 0.006;
    s.pitch = Math.max(
      0.04,
      Math.min(0.96, s.pitch + (e.clientY - look.clientY) * 0.005),
    );
    look = e;
  };
  const held = (a, b) => keys.has(a) || keys.has(b);
  return () => {
    button.hidden = !close(s);
    const label = s.greeting ? "Beep beep!" : "Say hello";
    if (button.textContent !== label) button.textContent = label;
    find("#keys").hidden = !button.hidden;
    return [
      x + held("KeyD", "ArrowRight") - held("KeyA", "ArrowLeft"),
      z + held("KeyS", "ArrowDown") - held("KeyW", "ArrowUp"),
    ];
  };
}
