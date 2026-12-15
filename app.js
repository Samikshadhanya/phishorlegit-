// Phish or Legit? - game logic
// Scenarios come from scenarios.js (the SCENARIOS array).

const $ = (id) => document.getElementById(id);

const state = {
  rounds: [],
  index: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  answered: false,
  mistakes: [] // categories the player got wrong
};

// ---------- Helpers ----------

// Escape text so scenario content can never inject HTML into the page.
function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

// Turn [[shown text|real url]] into a safe, non-clickable link that reveals its target.
function renderBody(text) {
  return escapeHtml(text).replace(/\[\[(.+?)\|(.+?)\]\]/g, (_, shown, real) =>
    `<span class="msg-link" tabindex="0" data-target="${real}">${shown}</span>`
  );
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $(id).classList.add("active");
  window.scrollTo(0, 0);
}

// ---------- Rendering each message type ----------

function renderEmail(s) {
  return `
    <article class="email">
      <div class="email-head">
        <div class="email-subject">${escapeHtml(s.subject)}</div>
        <div class="email-meta">
          <div class="avatar">${escapeHtml(s.fromName[0])}</div>
          <div>
            <div class="from-name">${escapeHtml(s.fromName)}</div>
            <div class="from-email">&lt;${escapeHtml(s.fromEmail)}&gt; to ${escapeHtml(s.to)}</div>
          </div>
          <div class="email-time">${escapeHtml(s.time)}</div>
        </div>
      </div>
      <div class="email-body">${renderBody(s.body)}</div>
    </article>`;
}

function renderSms(s) {
  return `
    <article class="phone">
      <div class="phone-sender">${escapeHtml(s.sender)}</div>
      <div class="phone-time">Text Message · ${escapeHtml(s.time)}</div>
      <div class="bubble">${renderBody(s.body)}</div>
    </article>`;
}

function renderLogin(s) {
  const extraFields = s.askOtp
    ? `<label>OTP sent to your mobile</label><div class="fake-input">Enter 6-digit OTP</div>
       <label>Debit card PIN</label><div class="fake-input">••••</div>`
    : "";
  return `
    <article class="browser">
      <div class="browser-bar">
        <div class="dots"><span></span><span></span><span></span></div>
        <div class="address"><span class="lock">${s.secure ? "🔒" : "⚠️"}</span>${escapeHtml(s.url)}</div>
      </div>
      <div class="login-body">
        <div class="login-brand">${escapeHtml(s.brand)}</div>
        <label>User ID</label><div class="fake-input">Enter user ID</div>
        <label>Password</label><div class="fake-input">••••••••</div>
        ${extraFields}
        <div class="fake-submit">Log in</div>
      </div>
    </article>
    <p class="login-note">${escapeHtml(s.note)}</p>`;
}

const RENDERERS = { email: renderEmail, sms: renderSms, login: renderLogin };
const LABELS = { email: "Email", sms: "SMS", login: "Login page" };

// ---------- Game flow ----------

function startGame() {
  state.rounds = shuffle(SCENARIOS);
  state.index = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.mistakes = [];
  $("total").textContent = state.rounds.length;
  showScreen("game-screen");
  showRound();
}

function showRound() {
  const s = state.rounds[state.index];
  state.answered = false;

  $("round").textContent = state.index + 1;
  $("progress-bar").style.width = `${(state.index / state.rounds.length) * 100}%`;
  $("format-label").textContent = LABELS[s.type];
  $("message-card").innerHTML = RENDERERS[s.type](s);
  $("message-card").classList.remove("shake");
  $("link-preview").hidden = true;
  $("feedback").hidden = true;
  document.querySelectorAll("#choices .btn").forEach((b) => (b.disabled = false));

  // Link preview on hover, focus or tap
  document.querySelectorAll(".msg-link").forEach((link) => {
    const show = () => {
      $("link-target").textContent = link.dataset.target;
      $("link-preview").hidden = false;
    };
    link.addEventListener("mouseenter", show);
    link.addEventListener("focus", show);
    link.addEventListener("click", show);
  });
}

function answer(choice) {
  if (state.answered) return;
  state.answered = true;

  const s = state.rounds[state.index];
  const correct = choice === s.answer;

  if (correct) {
    state.score++;
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
  } else {
    state.streak = 0;
    state.mistakes.push(s.category);
    $("message-card").classList.add("shake");
  }

  $("score").textContent = state.score;
  $("streak").textContent = state.streak;
  document.querySelectorAll("#choices .btn").forEach((b) => (b.disabled = true));

  // Reveal the real destination of any link in the message
  const firstLink = document.querySelector(".msg-link");
  if (firstLink) {
    $("link-target").textContent = firstLink.dataset.target;
    $("link-preview").hidden = false;
  }

  const verdict = s.answer === "phish" ? "It was a PHISH 🎣" : "It was LEGIT ✅";
  $("feedback-title").textContent = `${correct ? "Correct!" : "Not quite."} ${verdict}`;
  $("feedback-category").textContent = s.answer === "phish" ? `Trick: ${s.category}` : `Type: ${s.category}`;

  const list = $("clue-list");
  list.className = `clue-list ${s.answer}`;
  list.innerHTML = s.clues.map((c) => `<li>${escapeHtml(c)}</li>`).join("");

  const box = $("feedback");
  box.className = `feedback ${correct ? "correct" : "wrong"}`;
  box.hidden = false;
  $("next-btn").textContent = state.index === state.rounds.length - 1 ? "See my results →" : "Next round →";
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function nextRound() {
  state.index++;
  if (state.index < state.rounds.length) {
    showRound();
  } else {
    showResults();
  }
}

// ---------- Results ----------

function rankFor(percent) {
  if (percent === 100) return "Cyber Sherlock 🕵️";
  if (percent >= 80) return "Scam Spotter 🛡️";
  if (percent >= 60) return "Cautious Clicker 🤔";
  if (percent >= 40) return "Easy Bait 🪱";
  return "Scam Magnet 🧲";
}

function showResults() {
  const total = state.rounds.length;
  const percent = Math.round((state.score / total) * 100);

  $("progress-bar").style.width = "100%";
  $("result-title").textContent = rankFor(percent);
  $("result-score").textContent = `${state.score} / ${total} correct (${percent}%)`;
  $("result-summary").textContent = `Best streak: ${state.bestStreak} in a row.`;

  const weak = $("weak-spots");
  if (state.mistakes.length === 0) {
    weak.innerHTML = "<h2>No weak spots</h2><p>You caught every trick. Share the game with someone who needs it.</p>";
  } else {
    const items = [...new Set(state.mistakes)].map((m) => `<li>${escapeHtml(m)}</li>`).join("");
    weak.innerHTML = `<h2>Tricks that fooled you</h2><ul>${items}</ul>`;
  }

  try {
    const best = Number(localStorage.getItem("pol-best") || 0);
    if (state.score > best) localStorage.setItem("pol-best", state.score);
    $("result-summary").textContent += ` All-time best score: ${Math.max(best, state.score)}.`;
  } catch (e) {
    // localStorage can be unavailable (private mode); the game still works without it.
  }

  showScreen("result-screen");
}

// ---------- Events ----------

$("start-btn").addEventListener("click", startGame);
$("restart-btn").addEventListener("click", startGame);
$("next-btn").addEventListener("click", nextRound);
document.querySelectorAll("#choices .btn").forEach((btn) =>
  btn.addEventListener("click", () => answer(btn.dataset.choice))
);

// Keyboard shortcuts: P = phish, L = legit, Enter = next
document.addEventListener("keydown", (e) => {
  if (!$("game-screen").classList.contains("active")) return;
  const key = e.key.toLowerCase();
  if (key === "p") answer("phish");
  if (key === "l") answer("legit");
  if (key === "enter" && state.answered) nextRound();
});
