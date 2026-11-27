(function (global) {
  "use strict";

  const Cytogen = (global.Cytogen = global.Cytogen || {});

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function createMindMapController(options) {
    const data = Cytogen.Data;
    const tree = data.MIND_MAP_TREE;
    const isNarrowDefault = typeof global.innerWidth === "number" && global.innerWidth < 640;

    const mmState = {
      viewMode: isNarrowDefault ? "outline" : "graph",
      expandedModules: new Set(["disorders", "lab", "rdna", "txtl"]),
      selectedNodeId: "central-dogma",
      zoom: 1,
      panX: 0,
      panY: 0,
      dragging: false,
      lastX: 0,
      lastY: 0
    };

    function computeGraphLayout() {
      const nodes = [];
      const edges = [];
      const rootX = 110;
      const rootY = 360;
      nodes.push({
        id: "root",
        kind: "root",
        label: "Cytogenetics Core",
        x: rootX,
        y: rootY,
        w: 170,
        h: 48,
        color: "#CB7087"
      });

      const branchX = 360;
      const leafX = 690;
      const visibleBranches = tree.branches;
      let cursorY = 70;

      visibleBranches.forEach((branch) => {
        const isOpen = mmState.expandedModules.has(branch.id);
        const leafCount = isOpen ? branch.leaves.length : 1;
        const blockHeight = Math.max(70, leafCount * 48);
        const branchY = cursorY + blockHeight / 2 - 20;

        nodes.push({
          id: "mod:" + branch.id,
          kind: "branch",
          moduleId: branch.id,
          label: `${isOpen ? "−" : "+"} ${branch.shortLabel} (${branch.leaves.length})`,
          x: branchX,
          y: branchY,
          w: 195,
          h: 40,
          color: branch.color
        });
        edges.push({ x1: rootX + 85, y1: rootY, x2: branchX - 97, y2: branchY, color: branch.color });

        if (isOpen) {
          branch.leaves.forEach((leaf, lIdx) => {
            const ly = cursorY + lIdx * 48;
            nodes.push({
              id: leaf.id,
              kind: "leaf",
              moduleId: branch.id,
              card: leaf,
              label: leaf.title.length > 32 ? leaf.title.slice(0, 30) + "…" : leaf.title,
              x: leafX,
              y: ly,
              w: 255,
              h: 36,
              color: branch.color
            });
            edges.push({ x1: branchX + 97, y1: branchY, x2: leafX - 127, y2: ly, color: branch.color });
          });
        }
        cursorY += blockHeight + 24;
      });

      return { nodes, edges, totalHeight: Math.max(680, cursorY + 40) };
    }

    function selectNode(nodeId) {
      if (nodeId.startsWith("mod:")) {
        const modId = nodeId.replace("mod:", "");
        if (mmState.expandedModules.has(modId)) mmState.expandedModules.delete(modId);
        else mmState.expandedModules.add(modId);
        render();
        return;
      }
      if (nodeId === "root") return;
      mmState.selectedNodeId = nodeId;
      render();
    }

    function fitReset() {
      mmState.zoom = 1;
      mmState.panX = 0;
      mmState.panY = 0;
      applySvgTransform();
    }

    function applySvgTransform() {
      const vp = document.getElementById("mmViewportGroup");
      if (vp) {
        vp.setAttribute("transform", `translate(${mmState.panX}, ${mmState.panY}) scale(${mmState.zoom})`);
      }
    }

    function renderInspector(appState) {
      const insp = document.getElementById("mmInspectorMount");
      if (!insp) return;
      const card = data.STUDY_CARDS.find((c) => c.id === mmState.selectedNodeId) || data.STUDY_CARDS[0];
      const rating = (appState.cardRatings && appState.cardRatings[card.id]) || "unseen";
      insp.innerHTML = `
        <div class="glass-panel mindmap-inspector">
          <div class="card-meta">
            <span class="module-tag">${escapeHtml(card.moduleLabel)}</span>
            <div class="card-badges">
              <span class="gene-pill">Status: ${escapeHtml(rating)}</span>
              ${card.examTrap ? '<span class="badge-trap">Exam Trap</span>' : ""}
            </div>
          </div>
          <h3 class="card-title">${escapeHtml(card.title)}</h3>
          <p class="card-summary">${escapeHtml(card.summary)}</p>
          <div class="gene-row">
            ${card.genes.map((g) => `<span class="gene-pill">${escapeHtml(g)}</span>`).join("")}
          </div>
          <div class="control-group" style="padding-top:4px;">
            <button class="btn-primary" id="mmJumpReviewerBtn" type="button">Review This Step</button>
            <button class="btn-secondary" id="mmSync3DBtn" type="button">Sync 3D Visual</button>
          </div>
        </div>
      `;

      const jumpBtn = insp.querySelector("#mmJumpReviewerBtn");
      if (jumpBtn) {
        jumpBtn.addEventListener("click", () => {
          if (options && typeof options.onOpenInReviewer === "function") {
            options.onOpenInReviewer(card.id);
          }
        });
      }
      const syncBtn = insp.querySelector("#mmSync3DBtn");
      if (syncBtn) {
        syncBtn.addEventListener("click", () => {
          if (options && typeof options.onSync3D === "function") {
            options.onSync3D(card.stage.mode, card.stage.step);
          }
        });
      }
    }

    function render() {
      const mount = document.getElementById("mindmapContentMount");
      if (!mount) return;
      const appState = options.getState();

      const graphBtn = document.getElementById("mmModeGraphBtn");
      const outlineBtn = document.getElementById("mmModeOutlineBtn");
      const graphTools = document.getElementById("mmGraphTools");
      if (graphBtn) graphBtn.classList.toggle("active", mmState.viewMode === "graph");
      if (outlineBtn) outlineBtn.classList.toggle("active", mmState.viewMode === "outline");
      if (graphTools) graphTools.classList.toggle("is-hidden", mmState.viewMode === "outline");

      if (mmState.viewMode === "outline") {
        mount.innerHTML = `
          <div class="outline-list">
            ${tree.branches.map((br) => {
              const isOpen = mmState.expandedModules.has(br.id);
              return `
                <div class="glass-panel outline-branch">
                  <button class="outline-branch-head" data-branchtoggle="${br.id}" type="button" aria-expanded="${isOpen}">
                    <span>${escapeHtml(br.title)} (${br.leaves.length})</span>
                    <span class="mono">${isOpen ? "Hide −" : "Show +"}</span>
                  </button>
                  ${isOpen ? `
                    <div class="outline-children">
                      ${br.leaves.map((leaf) => {
                        const r = (appState.cardRatings && appState.cardRatings[leaf.id]) || "unseen";
                        const active = mmState.selectedNodeId === leaf.id;
                        return `
                          <button class="outline-leaf-btn ${active ? "active" : ""}" data-leafid="${leaf.id}" type="button">
                            <span>${escapeHtml(leaf.title)}</span>
                            <span class="gene-pill">${escapeHtml(r === "mastered" ? "✓" : r === "needs-review" ? "!" : "›")}</span>
                          </button>
                        `;
                      }).join("")}
                    </div>
                  ` : ""}
                </div>
              `;
            }).join("")}
          </div>
        `;

        mount.querySelectorAll("[data-branchtoggle]").forEach((btn) => {
          btn.addEventListener("click", () => selectNode("mod:" + btn.getAttribute("data-branchtoggle")));
        });
        mount.querySelectorAll("[data-leafid]").forEach((btn) => {
          btn.addEventListener("click", () => selectNode(btn.getAttribute("data-leafid")));
        });
      } else {
        const layout = computeGraphLayout();
        const ratings = appState.cardRatings || {};
        mount.innerHTML = `
          <div class="mindmap-canvas-wrap" id="mmCanvasWrap">
            <svg class="mindmap-svg" viewBox="0 0 900 ${Math.min(760, layout.totalHeight)}" aria-label="Interactive Cytogenetics Mind Map">
              <g id="mmViewportGroup" transform="translate(${mmState.panX}, ${mmState.panY}) scale(${mmState.zoom})">
                ${layout.edges.map((e) => {
                  const mx = (e.x1 + e.x2) / 2;
                  return `<path d="M ${e.x1} ${e.y1} C ${mx} ${e.y1}, ${mx} ${e.y2}, ${e.x2} ${e.y2}" fill="none" stroke="${e.color}" stroke-opacity="0.55" stroke-width="2" />`;
                }).join("")}
                ${layout.nodes.map((n) => {
                  const isSel = n.id === mmState.selectedNodeId;
                  const r = n.kind === "leaf" ? (ratings[n.id] || "unseen") : "";
                  const isRoot = n.kind === "root";
                  const isBranch = n.kind === "branch";
                  const fill = isRoot ? "#CB7087" : isSel ? "#FFD6DC" : isBranch ? "#FFD6DC" : "#FFF9F4";
                  const stroke = isRoot ? "#CB7087" : isSel ? "#CB7087" : "#EDBECA";
                  const textColor = isRoot ? "#FFF9F4" : "#2E1A21";
                  return `
                    <g class="mm-node" data-mmnode="${escapeHtml(n.id)}" tabindex="0" role="button" aria-label="${escapeHtml(n.label)}">
                      <rect x="${n.x - n.w / 2}" y="${n.y - n.h / 2}" width="${n.w}" height="${n.h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${isSel ? 2.5 : 1.5}" />
                      <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="${textColor}" font-size="11.5" font-weight="${n.kind === "leaf" ? "600" : "700"}" font-family="Inter, sans-serif">${escapeHtml(n.label)}</text>
                      ${r === "mastered" ? `<circle cx="${n.x + n.w / 2 - 12}" cy="${n.y}" r="5" fill="#1F5E3B" />` : r === "needs-review" ? `<circle cx="${n.x + n.w / 2 - 12}" cy="${n.y}" r="5" fill="#962744" />` : ""}
                    </g>
                  `;
                }).join("")}
              </g>
            </svg>
          </div>
        `;

        const wrap = document.getElementById("mmCanvasWrap");
        if (wrap) {
          wrap.addEventListener("pointerdown", (e) => {
            if (e.target && e.target.closest && e.target.closest(".mm-node")) return;
            mmState.dragging = true;
            mmState.lastX = e.clientX || 0;
            mmState.lastY = e.clientY || 0;
          });
          wrap.addEventListener("pointermove", (e) => {
            if (!mmState.dragging) return;
            const dx = (e.clientX || 0) - mmState.lastX;
            const dy = (e.clientY || 0) - mmState.lastY;
            mmState.lastX = e.clientX || 0;
            mmState.lastY = e.clientY || 0;
            mmState.panX += dx;
            mmState.panY += dy;
            applySvgTransform();
          });
          wrap.addEventListener("pointerup", () => { mmState.dragging = false; });
          wrap.addEventListener("wheel", (e) => {
            if (typeof e.preventDefault === "function") e.preventDefault();
            mmState.zoom = Math.max(0.55, Math.min(2.0, mmState.zoom + (e.deltaY > 0 ? -0.1 : 0.1)));
            applySvgTransform();
          }, { passive: false });
        }

        mount.querySelectorAll("[data-mmnode]").forEach((nodeEl) => {
          const nid = nodeEl.getAttribute("data-mmnode");
          nodeEl.addEventListener("click", () => selectNode(nid));
          nodeEl.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              if (typeof e.preventDefault === "function") e.preventDefault();
              selectNode(nid);
            }
          });
        });
      }

      renderInspector(appState);
    }

    function bindToolbar() {
      const bindClick = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("click", fn);
      };
      bindClick("mmModeGraphBtn", () => { mmState.viewMode = "graph"; render(); });
      bindClick("mmModeOutlineBtn", () => { mmState.viewMode = "outline"; render(); });
      bindClick("mmZoomInBtn", () => { mmState.zoom = Math.min(2.0, mmState.zoom + 0.15); applySvgTransform(); });
      bindClick("mmZoomOutBtn", () => { mmState.zoom = Math.max(0.55, mmState.zoom - 0.15); applySvgTransform(); });
      bindClick("mmFitBtn", () => fitReset());
      bindClick("mmExpandAllBtn", () => {
        mmState.expandedModules = new Set(["disorders", "lab", "rdna", "txtl"]);
        render();
      });
      bindClick("mmCollapseAllBtn", () => {
        mmState.expandedModules = new Set();
        render();
      });
    }

    return {
      render,
      bindToolbar,
      selectNode,
      setViewMode: (m) => { mmState.viewMode = m; render(); },
      getState: () => mmState
    };
  }

  Cytogen.MindMap = {
    createMindMapController
  };
})(window);
