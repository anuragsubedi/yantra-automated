import { action, climb, greet } from "./world.js";
import {
  programs,
  run,
  key,
  restore,
  settle,
  spend,
  capacity,
  period,
} from "./power.js";
export function game(s) {
  const el = (id) => document.getElementById(id);
  const dialog = el("panel");
  let messageUntil = 0,
    volatile = false;
  function say(text, duration = 4200) {
    el("note").textContent = text;
    messageUntil = Date.now() + duration;
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(s.power));
    } catch {
      volatile = true;
    }
  }
  function resume() {
    let data;
    try {
      data = localStorage.getItem(key);
    } catch {
      volatile = true;
    }
    s.power = restore(data, Date.now());
    const gained = settle(s.power, Date.now());
    if (gained) say("Pip banked " + gained + " ⚡ while you were away");
    save();
  }
  resume();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) resume();
  });
  window.onpageshow = (e) => {
    if (e.persisted) resume();
  };
  function show(title, hint) {
    el("title").textContent = title;
    el("hint").textContent = hint;
    el("sequence").textContent = "";
    el("choices").replaceChildren();
    dialog.showModal();
  }
  function choice(label, fn) {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = fn;
    el("choices").append(b);
  }
  function help() {
    show(
      "Fern Hollow",
      "Walk with the stick or WASD. Drag to look. Tap the gold action or press E. " +
        (!s.power.powered
          ? "Find Pip beside the path."
          : !s.power.built
            ? "Wind banks one ⚡ every 8 seconds, even away. Climb the ladder and walk left to the press."
            : "Try the far end of the lookout after dark."),
    );
    choice("Reset progress", () => {
      el("hint").textContent = "Erase your saved progress on this device?";
      el("choices").replaceChildren();
      choice("Erase and restart", () => {
        try {
          localStorage.removeItem(key);
        } catch {}
        location.reload();
      });
    });
  }
  function puzzle(index) {
    const prog = programs[index],
      seq = [];
    show(prog.title, prog.hint);
    const display = () =>
      (el("sequence").textContent = seq.join(" → ") || "Tap commands in order");
    display();
    for (const cmd of prog.commands)
      choice(cmd, () => {
        if (seq.length < prog.commands.length && !seq.includes(cmd))
          seq.push(cmd);
        display();
      });
    choice("Clear", () => {
      seq.length = 0;
      display();
      el("hint").textContent = prog.hint;
    });
    choice("Run", () => {
      if (run(seq) !== prog.target) {
        const wanted = prog.target.split(" ");
        const i = wanted.findIndex((cmd, i) => run(seq).split(" ")[i] !== cmd);
        el("hint").textContent =
          "Stopped at step " +
          (i + 1) +
          ". Try “" +
          wanted[i] +
          "” there. " +
          (index ? "Use Repeat for the second board." : "");
        seq.length = 0;
        display();
        return;
      }
      dialog.close();
      const now = Date.now();
      if (index === 0) {
        Object.assign(s.power, { powered: true, tick: now, energy: 1 });
        s.greeting = 2;
        say("Wind online! Climb the ladder to the workshop.", 6000);
      } else if (spend(s.power, now)) {
        s.build = 1.6;
        say("Lookout built! Walk left to the brass bell.");
      }
      save();
    });
  }
  function interact() {
    const a = action(s),
      p = s.power;
    if (a.startsWith("Climb")) {
      climb(s);
      return;
    }
    if (a === "Help Pip") return puzzle(0);
    if (a === "Say hello") return greet(s);
    if (a === "Check panel")
      return say("No power. Pip is stranded by the path.");
    if (a.startsWith("Build") && p.energy >= 3) return puzzle(1);
    if (a.startsWith("Call") && p.energy && Date.now() - p.festival >= 12000) {
      spend(p, Date.now());
      save();
      say("The forest answers…");
      return;
    }
    if (a.startsWith("Build") || a.startsWith("Call"))
      say(
        p.energy >= 1 && p.built
          ? "Listen…"
          : "Charging from wind · 1 ⚡ every 8s",
      );
  }
  let wasUp = false;
  function hud() {
    if (wasUp !== s.upstairs) {
      wasUp = s.upstairs;
      if (wasUp)
        say(
          s.power.built ? "← Walk to the bell" : "← Walk left to the workshop",
        );
    }
    const now = Date.now(),
      p = s.power;
    if (settle(p, now)) save();
    const label = action(s);
    const put = (id, t) => {
      if (el(id).textContent !== t) el(id).textContent = t;
    };
    put("action", label);
    el("action").hidden = !label;
    el("keys").hidden = !!label;
    put(
      "charge",
      "⚡ " +
        p.energy +
        "/" +
        capacity +
        (p.powered && p.energy < capacity
          ? " · " + Math.ceil((period - (now - p.tick)) / 1000) + "s"
          : ""),
    );
    el("note").hidden = now >= messageUntil;
    if (volatile && now >= messageUntil)
      say("Saving unavailable on this device");
  }
  return { interact, help, hud };
}
