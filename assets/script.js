/* UNIVERSUM — Shared storage via JSONBin + interactive hybrid starfield */

/*
  ========== SETUP (required for shared writing) ==========
  1. Go to https://jsonbin.io and create a free account
  2. Create a new bin (empty is fine) → copy the Bin ID
  3. Go to API Keys → copy your Master Key (or Access Key)
  4. Paste them below between the quotes
  5. Push the updated files to GitHub
*/
const JSONBIN_BIN_ID = "6b21f0d426847e55ce5c7d8e";
const JSONBIN_API_KEY = "$2a$10$lJ/DsMzJ5NHj6niHE.5xQO3fuC08.x52TGHSzAsOc2BWuoGJ7B4k2";
// ========================================================

const STORAGE_PREFIX = "universum-";
const CONTENT_KEYS = [
  { key: "memory1", label: "Memory", section: "Memories" },
  { key: "memory2", label: "Memory", section: "Memories" },
  { key: "reasons", label: "Reason", section: "Reasons" },
  { key: "letter", label: "Letter", section: "Letters" },
  { key: "tomorrow", label: "Tomorrow", section: "Tomorrow" }
];

const USE_SHARED = JSONBIN_BIN_ID !== "PASTE_YOUR_BIN_ID_HERE" && JSONBIN_API_KEY !== "PASTE_YOUR_API_KEY_HERE";

document.addEventListener("DOMContentLoaded", async () => {
  // Reveal buttons
  document.querySelectorAll("[data-reveal]").forEach((el) => {
    el.addEventListener("click", () => {
      const target = document.getElementById(el.dataset.reveal);
      if (target) target.classList.toggle("hidden");
    });
  });

  // Load shared (or local) data into textareas
  const data = await loadData();
  document.querySelectorAll("textarea[data-key]").forEach((area) => {
    if (data[area.dataset.key]) area.value = data[area.dataset.key];
  });

  // Save buttons
  document.querySelectorAll("[data-save]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const area = document.getElementById(btn.dataset.save);
      if (!area) return;

      const key = btn.dataset.save;
      const original = btn.textContent;
      btn.textContent = "Saving…";
      btn.disabled = true;

      try {
        const current = await loadData();
        current[key] = area.value;
        await saveData(current);

        // Also keep a local backup
        localStorage.setItem(STORAGE_PREFIX + key, area.value);

        btn.textContent = USE_SHARED ? "Saved for everyone ✓" : "Saved on this device ✓";
        buildInteractiveSky();
      } catch (err) {
        console.error(err);
        btn.textContent = "Save failed — try again";
      }

      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
      }, 2000);
    });
  });

  // Interactive hybrid sky
  buildInteractiveSky();

  // Close bubble on outside click
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".sky-star") && !e.target.closest(".star-bubble")) {
      closeBubble();
    }
  });
});

/* ---------- Shared / Local storage ---------- */

async function loadData() {
  if (!USE_SHARED) {
    // Local-only fallback
    const data = {};
    CONTENT_KEYS.forEach((item) => {
      data[item.key] = localStorage.getItem(STORAGE_PREFIX + item.key) || "";
    });
    return data;
  }

  try {
    const res = await fetch("https://api.jsonbin.io/v3/b/" + JSONBIN_BIN_ID + "/latest", {
      headers: {
        "X-Master-Key": JSONBIN_API_KEY
      }
    });
    if (!res.ok) throw new Error("Load failed: " + res.status);
    const json = await res.json();
    return json.record || {};
  } catch (err) {
    console.warn("Could not load shared data, falling back to localStorage", err);
    const data = {};
    CONTENT_KEYS.forEach((item) => {
      data[item.key] = localStorage.getItem(STORAGE_PREFIX + item.key) || "";
    });
    return data;
  }
}

async function saveData(data) {
  if (!USE_SHARED) {
    Object.keys(data).forEach((key) => {
      localStorage.setItem(STORAGE_PREFIX + key, data[key] || "");
    });
    return;
  }

  const res = await fetch("https://api.jsonbin.io/v3/b/" + JSONBIN_BIN_ID, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Master-Key": JSONBIN_API_KEY
    },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error("Save failed: " + res.status);
}

/* ---------- Interactive Hybrid Starfield ---------- */

function getSavedStarsFromDOM() {
  // Prefer current textarea values if present, else from last known localStorage
  const stars = [];
  CONTENT_KEYS.forEach((item) => {
    let text = "";
    const area = document.getElementById(item.key);
    if (area && area.value.trim()) {
      text = area.value.trim();
    } else {
      text = (localStorage.getItem(STORAGE_PREFIX + item.key) || "").trim();
    }
    if (text.length > 0) {
      const seed = hashString(item.key);
      const x = 8 + ((seed * 17) % 84);
      const y = 12 + ((seed * 31) % 70);
      stars.push({
        id: item.key,
        text,
        label: item.label,
        section: item.section,
        x,
        y
      });
    }
  });
  return stars;
}

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function buildInteractiveSky() {
  const old = document.getElementById("interactive-sky");
  if (old) old.remove();

  const layer = document.createElement("div");
  layer.id = "interactive-sky";
  layer.className = "interactive-sky";
  document.body.appendChild(layer);

  const saved = getSavedStarsFromDOM();

  // Random faint stars
  for (let i = 0; i < 50; i++) {
    const star = document.createElement("div");
    star.className = "sky-star faint";
    const size = 1 + Math.random() * 2.2;
    star.style.width = size + "px";
    star.style.height = size + "px";
    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";
    star.style.opacity = 0.15 + Math.random() * 0.4;
    star.style.animationDelay = Math.random() * 5 + "s";
    layer.appendChild(star);
  }

  // Bright content stars
  const contentStars = [];
  saved.forEach((s) => {
    const star = document.createElement("button");
    star.type = "button";
    star.className = "sky-star bright";
    star.setAttribute("aria-label", "Open " + s.label + " from " + s.section);
    star.style.left = s.x + "%";
    star.style.top = s.y + "%";

    const size = 7 + Math.min(s.text.length / 40, 6);
    star.style.width = size + "px";
    star.style.height = size + "px";

    star.addEventListener("click", (e) => {
      e.stopPropagation();
      openBubble(star, s);
    });

    layer.appendChild(star);
    contentStars.push({ el: star, ...s });
  });

  // Constellation lines
  if (contentStars.length >= 2) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "constellation-lines");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.style.position = "absolute";
    svg.style.inset = "0";
    svg.style.pointerEvents = "none";

    for (let i = 0; i < contentStars.length - 1; i++) {
      drawLine(svg, contentStars[i], contentStars[i + 1]);
    }
    if (contentStars.length >= 3) {
      drawLine(svg, contentStars[0], contentStars[Math.floor(contentStars.length / 2)]);
    }
    if (contentStars.length >= 4) {
      drawLine(svg, contentStars[1], contentStars[contentStars.length - 1]);
    }

    layer.appendChild(svg);
  }
}

function drawLine(svg, a, b) {
  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  line.setAttribute("x1", a.x + "%");
  line.setAttribute("y1", a.y + "%");
  line.setAttribute("x2", b.x + "%");
  line.setAttribute("y2", b.y + "%");
  line.setAttribute("class", "constellation-line");
  svg.appendChild(line);
}

/* ---------- Star-shaped bubble ---------- */

function openBubble(starEl, data) {
  closeBubble();

  const bubble = document.createElement("div");
  bubble.className = "star-bubble";
  bubble.innerHTML =
    '<div class="bubble-glow"></div>' +
    '<div class="bubble-inner">' +
      '<div class="bubble-meta">' + escapeHtml(data.section) + " · " + escapeHtml(data.label) + "</div>" +
      '<div class="bubble-text">' + escapeHtml(data.text) + "</div>" +
      '<button type="button" class="bubble-close" aria-label="Close">✕</button>' +
    "</div>";

  const rect = starEl.getBoundingClientRect();
  const bx = Math.min(Math.max(rect.left + rect.width / 2, 140), window.innerWidth - 140);
  const by = Math.min(Math.max(rect.top + rect.height / 2, 120), window.innerHeight - 120);

  bubble.style.left = bx + "px";
  bubble.style.top = by + "px";

  document.body.appendChild(bubble);
  requestAnimationFrame(function () { bubble.classList.add("open"); });

  bubble.querySelector(".bubble-close").addEventListener("click", function (e) {
    e.stopPropagation();
    closeBubble();
  });
}

function closeBubble() {
  const existing = document.querySelector(".star-bubble");
  if (existing) {
    existing.classList.remove("open");
    setTimeout(function () { existing.remove(); }, 280);
  }
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
