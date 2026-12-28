const $ = (s) => document.querySelector(s),
  steps = [
    "Welcome",
    "Your mix",
    "Episode length",
    "Playback",
    "Voice & tone",
    "Preview",
    "All set",
  ];
const art = `<svg viewBox="0 0 330 258" xmlns="http://www.w3.org/2000/svg"><path fill="#d2c6ff" d="M0 0H330V258H0z"/><g stroke="#20201e" stroke-width="3.6" stroke-linecap="round" fill="none"><path d="M28 73h22m-11-11v22m229 39h28m-14-14v28M242 35h14m-7-7v14"/><path d="M62 124v-26l-17 5v22m17-20-17 5"/><g fill="#20201e"><ellipse cx="40" cy="125" rx="6" ry="4"/><ellipse cx="57" cy="124" rx="6" ry="4"/></g><path d="M80 149C53 4 260 3 249 146" stroke-width="14"/><path d="M80 149C53 4 260 3 249 146" stroke="#fffdf7" stroke-width="6"/><circle cx="165" cy="159" r="84" fill="#ff763f"/><g fill="#20201e"><ellipse cx="145" cy="139" rx="4" ry="11"/><ellipse cx="184" cy="139" rx="4" ry="11"/></g><path d="M139 164q25 37 52 0"/><g fill="#222"><rect x="67" y="123" width="30" height="62" rx="14" transform="rotate(-10 82 154)"/><rect x="233" y="123" width="30" height="62" rx="14" transform="rotate(10 248 154)"/></g><path fill="#fffdf7" d="M-5 184Q48 168 152 216T340 198V270H-5Z"/><path fill="#c1dd87" d="M-10 249Q58 254 169 213T340 186V266H-10Z"/><path d="M20 205l66 13m156 5 60-14m-43 24 37-12"/></g></svg>`;
// Onboarding preferences and sample content
let page = 0,
  student = "",
  mix = [0, 1, 2],
  minutes = 8,
  cap = true,
  trigger = 2,
  delay = 10,
  place = "Leaving home",
  voice = 0,
  tone = 0,
  playing = false,
  finished = false;
const sources = [
  [
    "Calendar",
    "▦",
    "Classes and events",
    "Your first class is psychology at ten in Baker Hall.",
  ],
  [
    "Canvas",
    "▤",
    "Deadlines and announcements",
    "Your sociology reflection is due at six tonight.",
  ],
  [
    "Weather",
    "☼",
    "Local forecast",
    "Expect rain around noon. Pack an umbrella.",
  ],
  [
    "Email",
    "✉",
    "Important emails",
    "Your professor moved office hours to three.",
  ],
  [
    "Messages",
    "◌",
    "Selected chats",
    "Maya asked if you’re still on for lunch.",
  ],
  ["Reminders", "✓", "Personal to-dos", "Remember to bring Sam’s pen back."],
  ["Health", "♡", "Choose what to share", ""],
  [
    "News",
    "◎",
    "Headlines",
    "The campus paper reports that the library is extending finals week hours.",
  ],
  [
    "Music",
    "♫",
    "Listening suggestions",
    "Try a mellow instrumental playlist for your walk to class.",
  ],
];
let options = {
    3: ["Gmail", "Outlook"],
    4: ["iMessage", "WhatsApp", "GroupMe", "Instagram"],
    6: ["Sleep", "Workouts", "Cycle"],
    7: ["Campus", "Sports", "Tech"],
  },
  picks = { 3: [0], 4: [0], 6: [0], 7: [0] };
const triggers = [
    "When I dismiss my alarm",
    "After I wake up",
    "When I press play",
    "By location or movement",
  ],
  voices = ["Avery", "Jordan", "Riley"],
  tones = ["Casual", "Straight to it", "Hype", "Calm"];
function card(title, sub, on, action, icon = "") {
  return `<button class="card ${on ? "selected" : ""}" aria-pressed="${on}" onclick="${action};render(true)">${icon ? "<div class=icon>" + icon + "</div>" : ""}<span><b>${title}</b><small>${sub}</small></span><div class=check>${on ? "✓" : ""}</div></button>`;
}
function pill(t, on, a) {
  return `<button class="pill ${on ? "selected" : ""}" aria-pressed="${on}" onclick="${a};render(true)">${t}</button>`;
}
function toggle(arr, i) {
  arr.includes(i) ? arr.splice(arr.indexOf(i), 1) : arr.push(i);
}
function escapeText(t) {
  return t
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
}
// Build a sample episode from the selected sources.
function script() {
  let n = student.trim() ? ", " + student.trim() : "";
  return (
    [
      "Morning" + n + "! Here’s what’s up today.",
      "Good morning" + n + ". Today’s briefing.",
      "Rise and shine" + n + "! Let’s get moving!",
      "Good morning" + n + ". Take a breath. Let’s ease into today.",
    ][tone] +
    " " +
    mix
      .map((i) =>
        i === 6
          ? picks[6]
              .map(
                (j) =>
                  [
                    "You slept seven hours.",
                    "You logged a run yesterday.",
                    "Your next cycle is estimated to start Friday.",
                  ][j],
              )
              .join(" ")
          : i === 7
            ? picks[7]
                .map(
                  (j) =>
                    [
                      sources[7][3],
                      "The Wildcats won last night by four points.",
                      "The robotics club unveiled a new delivery robot.",
                    ][j],
                )
                .join(" ")
            : sources[i][3],
      )
      .join(" ")
  );
}
function stop() {
  current = null;
  if (playing) window.speechSynthesis?.cancel();
  playing = false;
}
function speak(sample = false) {
  if (playing) {
    stop();
    render(true);
    return;
  }
  if (!window.speechSynthesis) {
    $("#audio").textContent = "Audio unavailable. Read the sample below.";
    return;
  }
  let u = new SpeechSynthesisUtterance(
      sample ? "Good morning! Here’s a quick look at your day." : script(),
    ),
    vs = speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en-US"));
  u.voice = vs[voice] || vs[0] || null;
  u.pitch = [1.05, 0.82, 1.2][voice];
  u.rate = [1, 1.12, 1.08, 0.86][tone];
  playing = true;
  render(true);
  u.onend = u.onerror = (e) => {
    if (current !== u) return;
    playing = false;
    render(true);
    if (e.type === "error" && $("#audio"))
      $("#audio").textContent = "Audio unavailable on this device.";
  };
  current = u;
  speechSynthesis.speak(u);
}
let current;
window.speechSynthesis?.getVoices();
function go(i) {
  stop();
  page = i;
  if (i === 6) finished = true;
  render();
}
// Render the current step and preserve scroll when changing options.
function render(keep = false) {
  let y = $("section").scrollTop,
    valid = mix.length && mix.every((i) => !options[i] || picks[i].length);
  $("aside").innerHTML =
    "<strong>☀ Daybreak</strong><small>Onboarding prototype</small>" +
    steps
      .map(
        (s, i) =>
          `<button class="${i === page ? "active" : ""}" onclick="go(${i})" ${i > 1 && !valid ? "disabled" : ""}><i>${i < page ? "✓" : "0" + (i + 1)}</i>${s}</button>`,
      )
      .join("") +
    '<p>Explore any step. All accounts and personal data are simulated.</p><button class=link onclick="location.reload()">↻ Restart demo</button>';
  $("header").innerHTML =
    `<div class="row spread">${page && page !== 6 ? '<button aria-label="Back" onclick="go(page-1)">←</button>' : ""}<b>☀ Daybreak</b><em>${page && page < 6 ? page + " of 5" : "✦ &nbsp; DEMO"}</em></div>` +
    (page && page < 6
      ? "<div class=bar>" +
        steps
          .slice(0, 5)
          .map(
            (_, i) => '<span class="' + (i < page ? "fill" : "") + '"></span>',
          )
          .join("") +
        "</div>"
      : "");
  let html = "",
    hint = "",
    cta = [
      "Get started",
      "Continue",
      "Continue",
      "Continue",
      "Preview my morning",
      "Finish setup",
      "Edit preferences",
    ][page];
  let title = (a, b) => "<h1>" + a + "</h1><p>" + b + "</p>";
  if (page === 0) {
    html = `<div class=hero>${art}</div><h1 class=big>Your morning,<br>in a podcast.</h1><p class=intro>From deadlines to group chats, get a personal AI rundown before you even get out of bed.</p><label>What should we call you?<input maxlength=32 placeholder="First name (optional)" value="${escapeText(student)}" oninput="student=this.value"></label>`;
    hint = "About 2 minutes · No real accounts needed";
  }
  if (page === 1) {
    html =
      title(
        "What’s in your mix?",
        "Pick what AI can summarize. This demo uses sample data only.",
      ) +
      sources
        .map(
          ([t, ic, d], i) =>
            card(t, d, mix.includes(i), "toggle(mix," + i + ")", ic) +
            (mix.includes(i) && options[i]
              ? '<div class="source-options">' +
                options[i]
                  .map((o, j) =>
                    pill(
                      o,
                      picks[i].includes(j),
                      "toggle(picks[" + i + "]," + j + ")",
                    ),
                  )
                  .join("") +
                "</div>"
              : ""),
        )
        .join("");
    hint = valid
      ? mix.length + " selected · Scroll for more sources"
      : "Pick a source and at least one option for each";
  }
  if (page === 2) {
    html =
      title(
        "How long have you got?",
        "Choose how much of your morning to set aside.",
      ) +
      card(
        "Keep it flexible",
        "As long as it takes to cover my mix.",
        !cap,
        "cap=false",
      ) +
      card(
        "Set a limit",
        "Lead with the essentials and stop at my limit.",
        cap,
        "cap=true",
      ) +
      (cap
        ? `<div class="panel center"><h1 id=min>${minutes} min max</h1><input aria-label="Maximum minutes" type=range min=1 max=60 value=${minutes} oninput="minutes=+this.value;document.getElementById('min').textContent=minutes+' min max'"><div class="row spread">1 min <span>60 min</span></div></div>`
        : "");
  }
  if (page === 3) {
    html =
      title(
        "When should we play?",
        "Choose your cue. Automatic playback is simulated here.",
      ) +
      triggers
        .map(
          (t, i) =>
            card(
              t,
              [
                "Start right away.",
                "Give me a few minutes.",
                "I’ll start it from my lock screen.",
                "Start as I head out.",
              ][i],
              trigger === i,
              "trigger=" + i,
            ) +
            (trigger === i && i === 1
              ? `<label>Minutes after alarm dismissal<select onchange="delay=+this.value">${[1, 5, 10, 15, 20, 30, 45, 60].map((m) => "<option " + (m === delay ? "selected" : "") + ">" + m + "</option>").join("")}</select></label>`
              : trigger === i && i === 3
                ? ["Leaving home", "Arriving on campus", "In transit"]
                    .map((t) => pill(t, place === t, "place='" + t + "'"))
                    .join("")
                : ""),
        )
        .join("") +
      (trigger !== 2
        ? "<div class=panel>Audio may include private details. Check who can hear your speaker.</div>"
        : "");
  }
  if (page === 4) {
    html =
      title("Meet your host.", "Try a voice and choose the vibe.") +
      voices
        .map((v, i) =>
          card(
            v,
            ["Warm and bright", "Low and steady", "Light and upbeat"][i],
            voice === i,
            "stop();voice=" + i,
            "≋",
          ),
        )
        .join("") +
      "<h3>Tone</h3>" +
      tones.map((t, i) => pill(t, tone === i, "stop();tone=" + i)).join("") +
      '<div class=panel><button id=audio onclick="speak(true)">' +
      (playing ? "■ Stop" : "▶ Listen to " + voices[voice]) +
      "</button><p>Demo voices vary by device.</p></div>";
  }
  let cue =
      trigger === 1
        ? delay + " min after alarm"
        : trigger === 3
          ? place
          : triggers[trigger],
    summary = [
      mix.map((i) => sources[i][0]).join(", "),
      cap ? minutes + " min max" : "Flexible length",
      cue,
      voices[voice] + " · " + tones[tone],
    ];
  if (page === 5 || page === 6) {
    html =
      page === 5
        ? title(
            "Your first listen.",
            "A short sample using fictional updates.",
          ) +
          `<div class="cover row"><button aria-label="Play or stop sample" class=play onclick="speak()">${playing ? "■" : "▶"}</button><div><b>Monday morning</b><br><span id=audio>${voices[voice]} · ${tones[tone]}</span></div></div><p class=copy>${escapeText(script())}</p>`
        : title(
            "You’re all set" +
              (student.trim() ? ", " + escapeText(student.trim()) : "") +
              "!",
            "Demo complete. No accounts were connected or playback scheduled.",
          ) +
          "<div class=hero>" +
          art +
          '</div><button id=audio class=cta onclick="speak()">' +
          (playing
            ? "■ Stop sample"
            : trigger === 2
              ? "▶ Play episode"
              : "▶ Simulate · " + cue) +
          "</button>";
    html +=
      "<h3>Your setup</h3>" +
      summary
        .map(
          (s, i) =>
            `<button class=card onclick="go(${i + 1})"><span><b>${steps[i + 1]}</b><small>${s}</small></span>›</button>`,
        )
        .join("");
  }
  $("section").innerHTML = html;
  $("section").scrollTop = keep ? y : 0;
  $("footer").innerHTML =
    `<button class=cta onclick="go(${page === 6 ? 1 : page + 1})" ${page === 1 && !valid ? "disabled" : ""}>${cta}<span>→</span></button>${hint ? "<em>" + hint + "</em>" : ""}`;
}
render();
