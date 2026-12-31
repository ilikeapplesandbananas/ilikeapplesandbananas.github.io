(function () {
  "use strict";

  const state = {
    data: null,
    topic: "All",
    cite: "All",
    query: ""
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function renderPreprints() {
    const grid = document.getElementById("preprints-grid");
    grid.replaceChildren();
    for (const p of state.data.preprints) {
      const card = el("article", "preprint-card");

      const meta = el("div", "preprint-meta");
      meta.appendChild(el("span", "", "PREPRINT"));
      meta.appendChild(el("span", "", p.date));
      card.appendChild(meta);

      const h3 = el("h3", "preprint-title");
      const titleLink = el("a", "", p.title);
      titleLink.href = p.page_url;
      titleLink.target = "_blank";
      titleLink.rel = "noopener noreferrer";
      h3.appendChild(titleLink);
      card.appendChild(h3);

      card.appendChild(el("div", "preprint-scope", p.scope));
      card.appendChild(el("p", "preprint-summary", p.summary));

      const ul = el("ul", "preprint-points");
      for (const item of p.highlights) {
        ul.appendChild(el("li", "", item));
      }
      card.appendChild(ul);

      const row = el("div", "btn-row");
      const btnPdf = el("a", "btn btn-wine btn-compact", "Paper PDF ↗");
      btnPdf.href = p.pdf_url;
      btnPdf.target = "_blank";
      btnPdf.rel = "noopener noreferrer";

      const btnPage = el("a", "btn btn-outline btn-compact", "Project Page ↗");
      btnPage.href = p.page_url;
      btnPage.target = "_blank";
      btnPage.rel = "noopener noreferrer";

      const btnRepo = el("a", "btn btn-outline btn-compact", "Code & Data ↗");
      btnRepo.href = p.repo_url;
      btnRepo.target = "_blank";
      btnRepo.rel = "noopener noreferrer";

      row.appendChild(btnPdf);
      row.appendChild(btnPage);
      row.appendChild(btnRepo);
      card.appendChild(row);
      grid.appendChild(card);
    }
  }

  function renderTopicChips() {
    const bar = document.getElementById("topic-filters");
    bar.replaceChildren();
    const counts = {};
    for (const p of state.data.reading_list) {
      counts[p.topic] = (counts[p.topic] || 0) + 1;
    }
    const topics = ["All", ...Object.keys(counts).sort()];
    for (const topic of topics) {
      const n = topic === "All" ? state.data.reading_list.length : counts[topic];
      const btn = el("button", topic === state.topic ? "chip active" : "chip", topic + " (" + n + ")");
      btn.type = "button";
      btn.setAttribute("data-topic", topic);
      btn.addEventListener("click", () => {
        state.topic = topic;
        bar.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
        btn.classList.add("active");
        renderReadingList();
      });
      bar.appendChild(btn);
    }
  }

  function renderReadingList() {
    const tbody = document.getElementById("reading-body");
    const empty = document.getElementById("empty-state");
    const countEl = document.getElementById("paper-count");
    tbody.replaceChildren();

    const q = state.query.trim().toLowerCase();
    const rows = state.data.reading_list.filter((p) => {
      if (state.topic !== "All" && p.topic !== state.topic) return false;
      if (state.cite !== "All" && !p.cited_in.includes(state.cite)) return false;
      if (q) {
        const hay = [p.title, p.authors, p.venue, p.note, p.topic, String(p.year)].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    countEl.textContent = "Showing " + rows.length + " of " + state.data.reading_list.length + " papers";
    empty.classList.toggle("is-hidden", rows.length > 0);

    for (const p of rows) {
      const tr = el("tr");

      const tdPaper = el("td", "col-paper");
      const link = el("a", "paper-link", p.title + " ↗");
      link.href = p.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      tdPaper.appendChild(link);
      tdPaper.appendChild(el("div", "paper-authors", p.authors));
      if (p.venue) tdPaper.appendChild(el("div", "paper-venue", p.venue));
      if (p.note) tdPaper.appendChild(el("p", "paper-note", p.note));
      tr.appendChild(tdPaper);

      const tdTopic = el("td", "col-topic");
      tdTopic.appendChild(el("span", "tag-pill", p.topic));
      tr.appendChild(tdTopic);

      const tdCited = el("td", "col-cited");
      for (const src of p.cited_in) {
        tdCited.appendChild(el("span", "tag-pill tag-cite", src));
      }
      tr.appendChild(tdCited);

      tr.appendChild(el("td", "col-year num", String(p.year)));
      tbody.appendChild(tr);
    }
  }

  function bindEvents() {
    document.querySelectorAll("[data-cite]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-cite]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.cite = btn.getAttribute("data-cite") || "All";
        renderReadingList();
      });
    });

    document.getElementById("search-input").addEventListener("input", (ev) => {
      state.query = ev.target.value || "";
      renderReadingList();
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    bindEvents();
    const resp = await fetch("data.json", { cache: "no-store" });
    state.data = await resp.json();
    renderPreprints();
    renderTopicChips();
    renderReadingList();
  });
})();
