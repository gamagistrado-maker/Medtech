(function (global) {
  "use strict";

  const Cytogen = (global.Cytogen = global.Cytogen || {});

  const STAGE_PRESETS = {
    "tx-tl": {
      label: "DNA / Tx & Tl",
      steps: [
        {
          short: "1. Double Helix",
          title: "DNA Double Helix (Antiparallel Template & Coding Strands)",
          desc: "Template 3'-TAC GGA CTT ACT-5' pairs antiparallel with coding 5'-ATG CCT GAA TGA-3' via complementary A-T and C-G base pairs."
        },
        {
          short: "2. Transcription",
          title: "5'->3' Transcription Bubble (A->U, T->A, C->G, G->C)",
          desc: "RNA polymerase reads the 3'->5' DNA template strand to synthesize 5'-AUG CCU GAA UGA-3' through initiation, elongation, and termination."
        },
        {
          short: "3. Pre-mRNA Splicing",
          title: "Eukaryotic Pre-mRNA Processing & Spliceosome",
          desc: "Pre-mRNA receives a 5' 7-methylguanosine cap and 3' poly-A tail while the spliceosome excises introns and ligates exons (alternative splicing produces multiple isoforms)."
        },
        {
          short: "4. Ribosome A/P/E",
          title: "Ribosome Translation (Small & Large Subunits, A/P/E Sites)",
          desc: "mRNA 5'-AUG CCU GAA UGA-3' moves through the ribosome: initiator tRNA 3'-UAC-5' pairs with AUG at the P site, incoming tRNA enters A, uncharged tRNA exits E, and UGA stops synthesis."
        }
      ]
    },
    "chrom": {
      label: "Chromosomes / Karyotype",
      steps: [
        {
          short: "Normal Pair",
          title: "Normal Metaphase Homologous Pair",
          desc: "Karyotyping aligns metaphase homologous pairs by overall size, G-banding pattern, and centromere position."
        },
        {
          short: "Trisomy 21/18/13",
          title: "Autosomal Trisomy (Down T21, Edwards T18, Patau T13)",
          desc: "Meiotic nondisjunction results in 3 copies of an autosome instead of 2 (shown as 3 banded homologs)."
        },
        {
          short: "Turner 45,X",
          title: "Monosomy X — Turner Syndrome (45,X)",
          desc: "Nondisjunction leaves a single X chromosome without a second sex chromosome partner (total 45 chromosomes)."
        },
        {
          short: "Klinefelter 47,XXY",
          title: "Klinefelter Syndrome (47,XXY)",
          desc: "Presence of two X chromosomes plus one Y chromosome (47 chromosomes total) following nondisjunction."
        },
        {
          short: "Del / Dup",
          title: "Structural: Deletion vs. Duplication",
          desc: "Left: Deletion removes a banded chromosomal segment. Right: Duplication repeats an extra amber copy of a segment."
        },
        {
          short: "Inv / Trans",
          title: "Structural: Inversion (180°) vs. Translocation",
          desc: "Left: Inversion flips an internal segment 180°. Right: Translocation exchanges segments between non-homologous chromosomes."
        }
      ]
    },
    "rdna": {
      label: "Recombinant DNA",
      steps: [
        {
          short: "1. Gene ID",
          title: "Step 1: Gene Identification (Target Gene & Plasmid Vector)",
          desc: "Identify the target human insulin coding sequence (amber) alongside the circular bacterial plasmid vector (cyan)."
        },
        {
          short: "2. Cut (Sticky/Blunt)",
          title: "Step 2: DNA Cutting with Restriction Enzymes ('Molecular Scissors')",
          desc: "Restriction enzymes cleave both vector and insert—producing complementary staggered sticky overhangs (default) or flush blunt ends."
        },
        {
          short: "3. DNA Joining",
          title: "Step 3: Annealing & Covalent Sealing by DNA Ligase",
          desc: "The target gene inserts into the open plasmid and DNA ligase seals the sugar-phosphate backbone into a recombinant plasmid."
        },
        {
          short: "4. Transformation",
          title: "Step 4: Transformation into Bacterial Host Cell",
          desc: "The recombinant plasmid vector enters a bacterial host cell capable of replicating and maintaining the construct."
        },
        {
          short: "5. Select & Express",
          title: "Step 5: Selection & Expression (Recombinant Human Insulin)",
          desc: "Transformed host colonies are selected and express recombinant therapeutic proteins: human insulin, hGH, clotting factors, or vaccine antigens."
        }
      ]
    }
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function createStage3DController() {
    const stageState = {
      mode: "tx-tl",
      step: 0,
      playing: true,
      autoRotate: true,
      rdnaSticky: true,
      time: 0,
      camTheta: 0.45,
      camPhi: 0.35,
      camRadius: 11.5,
      dragging: false,
      lastX: 0,
      lastY: 0,
      engine: "fallback"
    };

    let threeCtx = null;
    let fallbackCanvas = null;
    let fallbackCtx = null;
    let rafId = null;

    function clearThreeGroup(group) {
      if (!group) return;
      while (group.children.length > 0) {
        group.remove(group.children[0]);
      }
    }

    function rebuildThreeScene() {
      if (!threeCtx) return;
      const { THREE, rootGroup } = threeCtx;
      clearThreeGroup(rootGroup);

      const cyanMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35, metalness: 0.18 });
      const tealMat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.35, metalness: 0.18 });
      const amberMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.35, metalness: 0.2 });
      const roseMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.35, metalness: 0.2 });
      const slateMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.55, metalness: 0.1 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, roughness: 0.2 });

      if (stageState.mode === "tx-tl") {
        if (stageState.step === 0 || stageState.step === 1) {
          const rungs = 12;
          const sphereGeo = new THREE.SphereGeometry(0.18, 14, 14);
          const rungGeo = new THREE.CylinderGeometry(0.055, 0.055, 2.2, 8);
          const baseMats = [cyanMat, tealMat, amberMat, roseMat];
          for (let i = 0; i < rungs; i++) {
            const t = (i - (rungs - 1) / 2) * 0.55;
            const angle = i * 0.58;
            const bubbleBoost = (stageState.step === 1 && i >= 3 && i <= 8) ? 1.55 : 1.0;
            const r = 1.15 * bubbleBoost;
            const x1 = Math.cos(angle) * r;
            const z1 = Math.sin(angle) * r;
            const n1 = new THREE.Mesh(sphereGeo, cyanMat);
            n1.position.set(t, x1, z1);
            const n2 = new THREE.Mesh(sphereGeo, slateMat);
            n2.position.set(t, -x1, -z1);
            rootGroup.add(n1, n2);
            if (bubbleBoost === 1.0) {
              const bar = new THREE.Mesh(rungGeo, baseMats[i % 4]);
              bar.position.set(t, 0, 0);
              bar.rotation.z = Math.atan2(2 * x1, 0.0001);
              bar.rotation.x = angle;
              rootGroup.add(bar);
            } else {
              const mrnaNode = new THREE.Mesh(sphereGeo, tealMat);
              mrnaNode.position.set(t, x1 * 0.35, z1 * 0.35 + 0.55);
              rootGroup.add(mrnaNode);
            }
          }
          if (stageState.step === 1) {
            const pol = new THREE.Mesh(new THREE.SphereGeometry(1.45, 20, 18), glassMat);
            pol.position.set(0.2, 0, 0.1);
            rootGroup.add(pol);
          }
        } else if (stageState.step === 2) {
          const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), amberMat);
          cap.position.set(-3.4, 0.3, 0);
          rootGroup.add(cap);
          for (let i = 0; i < 11; i++) {
            const isIntron = i >= 4 && i <= 6;
            const exonNode = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.38, 0.38), isIntron ? roseMat : tealMat);
            exonNode.position.set(-2.6 + i * 0.54, isIntron ? 1.15 : 0.3, isIntron ? 0.5 : 0);
            rootGroup.add(exonNode);
          }
          const spliceRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.12, 12, 28), cyanMat);
          spliceRing.position.set(0.1, 1.0, 0.25);
          rootGroup.add(spliceRing);
          for (let a = 0; a < 4; a++) {
            const polyA = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), amberMat);
            polyA.position.set(3.4 + a * 0.36, 0.3, 0);
            rootGroup.add(polyA);
          }
        } else {
          const largeSub = new THREE.Mesh(new THREE.SphereGeometry(1.9, 22, 18), glassMat);
          largeSub.scale.set(1.35, 0.9, 0.95);
          largeSub.position.set(0, 0.7, 0);
          const smallSub = new THREE.Mesh(new THREE.SphereGeometry(1.55, 20, 16), glassMat);
          smallSub.scale.set(1.4, 0.55, 0.9);
          smallSub.position.set(0, -1.05, 0);
          rootGroup.add(largeSub, smallSub);
          for (let i = -5; i <= 5; i++) {
            const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.25, 0.25), i % 3 === 0 ? amberMat : tealMat);
            base.position.set(i * 0.52, -0.45, 0.2);
            rootGroup.add(base);
          }
          [-1.0, 0.0, 1.0].forEach((sx, idx) => {
            const trna = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.45, 10), [slateMat, tealMat, amberMat][idx]);
            trna.position.set(sx, 0.55, 0.15);
            rootGroup.add(trna);
          });
          for (let p = 0; p < 4; p++) {
            const aa = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), amberMat);
            aa.position.set(-0.2 + p * 0.35, 1.7 + p * 0.36, 0.1);
            rootGroup.add(aa);
          }
        }
      } else if (stageState.mode === "chrom") {
        const buildChrom = (cx, cy, colorMat, scaleY, opts) => {
          const g = new THREE.Group();
          const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.55 * scaleY, 14), colorMat);
          upper.position.set(0, 0.95 * scaleY, 0);
          const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.85 * scaleY, 14), colorMat);
          lower.position.set(0, -1.05 * scaleY, 0);
          const centro = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), amberMat);
          g.add(upper, lower, centro);
          if (opts && opts.dupBand) {
            const dup = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.65, 14), amberMat);
            dup.position.set(0, -0.7, 0);
            g.add(dup);
          }
          if (opts && opts.delGap) {
            lower.scale.y = 0.55;
            lower.position.y = -0.65;
          }
          if (opts && opts.invBand) {
            const inv = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.56), roseMat);
            inv.position.set(0, -0.95, 0);
            inv.rotation.y = 0.6;
            g.add(inv);
          }
          if (opts && opts.transCap) {
            const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.75, 14), opts.transCap);
            cap.position.set(0, -1.9, 0);
            g.add(cap);
          }
          g.position.set(cx, cy, 0);
          return g;
        };
        if (stageState.step === 0) {
          rootGroup.add(buildChrom(-0.85, 0, cyanMat, 1.0), buildChrom(0.85, 0, tealMat, 1.0));
        } else if (stageState.step === 1) {
          rootGroup.add(buildChrom(-1.55, 0, cyanMat, 1.0), buildChrom(0.0, 0, tealMat, 1.0), buildChrom(1.55, 0, amberMat, 1.0));
        } else if (stageState.step === 2) {
          rootGroup.add(buildChrom(0, 0, cyanMat, 1.05));
        } else if (stageState.step === 3) {
          rootGroup.add(buildChrom(-1.5, 0, cyanMat, 1.05), buildChrom(0.0, 0, cyanMat, 1.05), buildChrom(1.45, -0.25, amberMat, 0.62));
        } else if (stageState.step === 4) {
          rootGroup.add(buildChrom(-1.35, 0, roseMat, 1.0, { delGap: true }), buildChrom(1.35, 0, tealMat, 1.0, { dupBand: true }));
        } else {
          rootGroup.add(
            buildChrom(-1.6, 0, cyanMat, 1.0, { invBand: true }),
            buildChrom(0.65, 0, tealMat, 0.9, { transCap: amberMat }),
            buildChrom(1.85, 0, amberMat, 0.85, { transCap: tealMat })
          );
        }
      } else if (stageState.mode === "rdna") {
        const ringGeo = new THREE.TorusGeometry(2.15, 0.16, 16, 48, stageState.step === 1 ? Math.PI * 1.68 : Math.PI * 2);
        const plasmid = new THREE.Mesh(ringGeo, cyanMat);
        plasmid.rotation.z = stageState.step === 1 ? 0.5 : 0;
        rootGroup.add(plasmid);
        const insertGeo = new THREE.TorusGeometry(2.15, 0.2, 16, 18, Math.PI * 0.34);
        if (stageState.step === 0) {
          const targetBar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.4, 14), amberMat);
          targetBar.rotation.z = Math.PI / 2;
          targetBar.position.set(0, 3.1, 0);
          rootGroup.add(targetBar);
        } else if (stageState.step === 1) {
          const cutGene = new THREE.Mesh(insertGeo, amberMat);
          cutGene.position.set(0, 1.15, 0.4);
          cutGene.rotation.z = -0.5;
          rootGroup.add(cutGene);
        } else if (stageState.step >= 2) {
          const joinedGene = new THREE.Mesh(insertGeo, amberMat);
          joinedGene.rotation.z = -0.5;
          rootGroup.add(joinedGene);
          if (stageState.step >= 3) {
            const hostShell = new THREE.Mesh(new THREE.SphereGeometry(3.4, 24, 20), glassMat);
            hostShell.scale.set(1.28, 0.92, 0.92);
            rootGroup.add(hostShell);
          }
          if (stageState.step === 4) {
            for (let m = 0; m < 7; m++) {
              const a = (m / 7) * Math.PI * 2;
              const ins = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), tealMat);
              ins.position.set(Math.cos(a) * 4.1, Math.sin(a) * 2.4, (m % 2 === 0 ? 0.7 : -0.7));
              rootGroup.add(ins);
            }
          }
        }
      }
    }

    function project3D(x, y, z, w, h) {
      const ct = Math.cos(stageState.camTheta);
      const st = Math.sin(stageState.camTheta);
      const cp = Math.cos(stageState.camPhi);
      const sp = Math.sin(stageState.camPhi);
      const rx = x * ct - z * st;
      const rz = x * st + z * ct;
      const ry = y * cp - rz * sp;
      const rz2 = y * sp + rz * cp;
      const dist = stageState.camRadius + rz2;
      const fov = Math.min(w, h) * 1.18;
      const scale = dist > 1.2 ? fov / dist : fov / 1.2;
      return { sx: w * 0.5 + rx * scale, sy: h * 0.5 - ry * scale, depth: dist, scale };
    }

    function renderFallback3D() {
      if (!fallbackCanvas || !fallbackCtx) return;
      const ctx = fallbackCtx;
      const w = fallbackCanvas.width;
      const h = fallbackCanvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.36, 0, Math.PI * 2);
      ctx.stroke();

      const primitives = [];
      const addSphere = (x, y, z, r, color, label) => {
        const p = project3D(x, y, z, w, h);
        primitives.push({ kind: "sphere", p, r: Math.max(2.5, r * p.scale * 0.095), color, label });
      };
      const addLine = (x1, y1, z1, x2, y2, z2, width, color, dash) => {
        const p1 = project3D(x1, y1, z1, w, h);
        const p2 = project3D(x2, y2, z2, w, h);
        primitives.push({ kind: "line", p1, p2, depth: (p1.depth + p2.depth) * 0.5, width, color, dash: !!dash });
      };
      const addText = (x, y, z, text, color) => {
        const p = project3D(x, y, z, w, h);
        primitives.push({ kind: "text", p, text, color });
      };

      const tNow = stageState.time;
      if (stageState.mode === "tx-tl") {
        if (stageState.step === 0 || stageState.step === 1) {
          const templateBases = ["T","A","C","G","G","A","C","T","T","A","C","T"];
          const codingBases   = ["A","T","G","C","C","T","G","A","A","T","G","A"];
          const mrnaBases     = ["A","U","G","C","C","U","G","A","A","U","G","A"];
          let prev1 = null, prev2 = null, prevM = null;
          for (let i = 0; i < 12; i++) {
            const x = (i - 5.5) * 0.68;
            const ang = i * 0.58 + tNow * 0.45;
            const open = (stageState.step === 1 && i >= 2 && i <= 9) ? 1.55 : 1.0;
            const y1 = Math.sin(ang) * 1.15 * open;
            const z1 = Math.cos(ang) * 1.15 * open;
            if (prev1) addLine(prev1.x, prev1.y, prev1.z, x, y1, z1, 3, "#38bdf8");
            if (prev2) addLine(prev2.x, prev2.y, prev2.z, x, -y1, -z1, 2.5, "#64748b");
            if (open === 1.0) {
              addLine(x, y1, z1, x, -y1, -z1, 2.5, i % 2 === 0 ? "#2dd4bf" : "#fbbf24");
            } else {
              const my = y1 * 0.25 + 0.35;
              const mz = z1 * 0.25 + 0.8;
              if (prevM) addLine(prevM.x, prevM.y, prevM.z, x, my, mz, 3.2, "#2dd4bf");
              addSphere(x, my, mz, 1.1, "#2dd4bf", mrnaBases[i]);
              prevM = { x, y: my, z: mz };
            }
            addSphere(x, y1, z1, 1.05, "#38bdf8", templateBases[i]);
            addSphere(x, -y1, -z1, 0.95, "#94a3b8", codingBases[i]);
            prev1 = { x, y: y1, z: z1 };
            prev2 = { x, y: -y1, z: -z1 };
          }
          addText(-3.9, 2.3, 0, "Template 3'->5'", "#38bdf8");
          if (stageState.step === 1) addText(0, -2.35, 0, "RNA Pol -> 5'-AUG CCU GAA UGA-3'", "#2dd4bf");
        } else if (stageState.step === 2) {
          addSphere(-3.6, 0, 0, 1.8, "#fbbf24", "5' Cap");
          addLine(-3.2, 0, 0, -1.2, 0, 0, 6, "#2dd4bf");
          addText(-2.2, -0.55, 0, "Exon 1", "#2dd4bf");
          for (let k = 0; k < 10; k++) {
            const a1 = (k / 10) * Math.PI;
            const a2 = ((k + 1) / 10) * Math.PI;
            addLine(-1.2 + Math.cos(Math.PI - a1) * 1.1 + 1.1, Math.sin(a1) * 1.7, 0.2, -1.2 + Math.cos(Math.PI - a2) * 1.1 + 1.1, Math.sin(a2) * 1.7, 0.2, 3.5, "#fb7185", true);
          }
          addText(0, 2.15, 0.2, "Intron Excised (Spliceosome)", "#fb7185");
          addLine(1.0, 0, 0, 2.9, 0, 0, 6, "#2dd4bf");
          addText(1.95, -0.55, 0, "Exon 2", "#2dd4bf");
          for (let p = 0; p < 4; p++) addSphere(3.25 + p * 0.42, 0, 0, 0.95, "#fbbf24", p === 1 ? "Poly-A" : "A");
        } else {
          addText(0, 2.35, 0, "Large Ribosomal Subunit", "#94a3b8");
          addText(0, -2.3, 0, "Small Subunit | mRNA 5'->3'", "#38bdf8");
          for (let i = -5; i <= 5; i++) addSphere(i * 0.62, -0.85, 0.2, 0.9, i === 0 ? "#34d399" : "#2dd4bf");
          [
            { x: -1.35, name: "E", col: "#64748b", anti: "Exit" },
            { x: 0.0, name: "P", col: "#2dd4bf", anti: "3'-UAC-5'" },
            { x: 1.35, name: "A", col: "#fbbf24", anti: "3'-GGA-5'" }
          ].forEach((s) => {
            addLine(s.x, -0.55, 0.1, s.x, 1.05, 0.1, 8, s.col);
            addText(s.x, 1.45, 0.1, s.name + " site", s.col);
            addText(s.x, -1.45, 0.2, s.anti, s.col);
          });
          ["Met", "Pro", "Glu"].forEach((aa, idx) => {
            addSphere(idx * 0.55, 1.65 + idx * 0.45 + Math.sin(tNow * 2 + idx) * 0.08, 0.3, 1.15, "#fbbf24", aa);
          });
        }
      } else if (stageState.mode === "chrom") {
        const drawChrom = (cx, col, opts) => {
          const topY = 1.85;
          const botY = (opts && opts.shortBottom) ? -1.05 : -1.85;
          addLine(cx, topY, 0, cx, 0.15, 0, 12, col);
          if (opts && opts.inv) {
            addLine(cx, -0.15, 0, cx, -0.85, 0, 12, col);
            addLine(cx, -0.85, 0.15, cx, -1.55, 0.15, 13, "#fb7185");
            addLine(cx, -1.55, 0, cx, botY, 0, 12, col);
          } else if (opts && opts.transColor) {
            addLine(cx, -0.15, 0, cx, -1.1, 0, 12, col);
            addLine(cx, -1.1, 0, cx, botY, 0, 12, opts.transColor);
          } else {
            addLine(cx, -0.15, 0, cx, botY, 0, 12, col);
          }
          addSphere(cx, 0, 0.15, 1.35, "#fbbf24");
          [-1.3, -0.7, 0.7, 1.3].forEach((by) => {
            if (by > botY && by < topY) addLine(cx - 0.24, by, 0.22, cx + 0.24, by, 0.22, 3, "#090d16");
          });
          if (opts && opts.dup) addLine(cx + 0.35, -0.45, 0.2, cx + 0.35, -1.25, 0.2, 9, "#fbbf24");
        };
        if (stageState.step === 0) {
          drawChrom(-1.0, "#38bdf8"); drawChrom(1.0, "#2dd4bf");
          addText(0, -2.55, 0, "Homologous Pair (2n)", "#e2e8f0");
        } else if (stageState.step === 1) {
          drawChrom(-1.7, "#38bdf8"); drawChrom(0, "#2dd4bf"); drawChrom(1.7, "#fbbf24");
          addText(0, -2.55, 0, "Trisomy (3 Copies — Nondisjunction)", "#fbbf24");
        } else if (stageState.step === 2) {
          drawChrom(0, "#38bdf8");
          addText(0, -2.55, 0, "Turner Syndrome: 45,X (Monosomy X)", "#38bdf8");
        } else if (stageState.step === 3) {
          drawChrom(-1.6, "#38bdf8"); drawChrom(0, "#38bdf8"); drawChrom(1.6, "#fbbf24", { shortBottom: true });
          addText(0, -2.55, 0, "Klinefelter Syndrome: 47,XXY", "#fbbf24");
        } else if (stageState.step === 4) {
          drawChrom(-1.4, "#fb7185", { shortBottom: true }); drawChrom(1.4, "#2dd4bf", { dup: true });
          addText(-1.4, -2.4, 0, "Deletion", "#fb7185"); addText(1.4, -2.4, 0, "Duplication", "#fbbf24");
        } else {
          drawChrom(-1.8, "#38bdf8", { inv: true });
          drawChrom(0.7, "#2dd4bf", { transColor: "#fbbf24" });
          drawChrom(2.1, "#fbbf24", { transColor: "#2dd4bf" });
          addText(-1.8, -2.45, 0, "Inversion (180°)", "#fb7185");
          addText(1.4, -2.45, 0, "Translocation", "#2dd4bf");
        }
      } else if (stageState.mode === "rdna") {
        const segs = 36;
        const R = 2.25;
        const gapStart = stageState.step === 1 ? 0.2 : -1;
        const gapEnd = stageState.step === 1 ? 1.15 : -1;
        for (let i = 0; i < segs; i++) {
          const a1 = (i / segs) * Math.PI * 2;
          const a2 = ((i + 1) / segs) * Math.PI * 2;
          const inGap = a1 >= gapStart && a1 <= gapEnd;
          if (stageState.step === 1 && inGap) continue;
          const isInsert = stageState.step >= 2 && inGap;
          addLine(Math.cos(a1) * R, Math.sin(a1) * R, 0, Math.cos(a2) * R, Math.sin(a2) * R, 0, isInsert ? 9 : 6, isInsert ? "#fbbf24" : "#38bdf8");
        }
        if (stageState.step === 0) {
          addLine(-1.3, 3.1, 0, 1.3, 3.1, 0, 8, "#fbbf24");
          addText(0, 3.55, 0, "Target Gene (Human Insulin)", "#fbbf24");
          addText(0, 0, 0, "Plasmid Vector", "#38bdf8");
        } else if (stageState.step === 1) {
          const floatY = 1.45 + Math.sin(tNow * 2) * 0.12;
          addLine(Math.cos(0.25) * R, Math.sin(0.25) * R + floatY, 0, Math.cos(1.1) * R, Math.sin(1.1) * R + floatY, 0, 8, "#fbbf24");
          addText(0, 0.1, 0, stageState.rdnaSticky ? "Sticky Ends (Staggered Cut)" : "Blunt Ends (Flush Cut)", "#fbbf24");
        } else if (stageState.step === 2) {
          addText(0, 0.1, 0, "DNA Ligase Seals rDNA Construct", "#fbbf24");
        } else if (stageState.step >= 3) {
          addText(0, -3.15, 0, "Bacterial Host Cell (Transformed)", "#2dd4bf");
          if (stageState.step === 4) {
            for (let m = 0; m < 6; m++) {
              const a = (m / 6) * Math.PI * 2 + tNow * 0.4;
              addSphere(Math.cos(a) * 3.5, Math.sin(a) * 2.5, 0.4, 1.25, "#2dd4bf", m === 0 ? "Insulin" : "");
            }
          }
        }
      }

      primitives.sort((a, b) => (b.depth !== undefined ? b.depth : b.p.depth) - (a.depth !== undefined ? a.depth : a.p.depth));
      for (let i = 0; i < primitives.length; i++) {
        const pr = primitives[i];
        if (pr.kind === "line") {
          ctx.save();
          ctx.strokeStyle = pr.color;
          ctx.lineWidth = pr.width;
          ctx.lineCap = "round";
          if (pr.dash) ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.moveTo(pr.p1.sx, pr.p1.sy);
          ctx.lineTo(pr.p2.sx, pr.p2.sy);
          ctx.stroke();
          ctx.restore();
        } else if (pr.kind === "sphere") {
          ctx.save();
          ctx.fillStyle = pr.color;
          ctx.beginPath();
          ctx.arc(pr.p.sx, pr.p.sy, pr.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,0.28)";
          ctx.lineWidth = 1;
          ctx.stroke();
          if (pr.label) {
            ctx.fillStyle = "#090d16";
            ctx.font = "bold 10px Consolas, monospace";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(pr.label, pr.p.sx, pr.p.sy);
          }
          ctx.restore();
        } else if (pr.kind === "text") {
          ctx.save();
          ctx.fillStyle = pr.color;
          ctx.font = "600 12px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(pr.text, pr.p.sx, pr.p.sy);
          ctx.restore();
        }
      }
    }

    function renderTick() {
      if (stageState.playing) {
        stageState.time += 0.025;
        if (stageState.autoRotate && !stageState.dragging) {
          stageState.camTheta += 0.008;
        }
      }
      if (threeCtx) {
        const { renderer, scene, camera, rootGroup } = threeCtx;
        const r = stageState.camRadius;
        camera.position.x = r * Math.sin(stageState.camTheta) * Math.cos(stageState.camPhi);
        camera.position.y = r * Math.sin(stageState.camPhi);
        camera.position.z = r * Math.cos(stageState.camTheta) * Math.cos(stageState.camPhi);
        camera.lookAt(0, 0, 0);
        rootGroup.rotation.y = Math.sin(stageState.time * 0.25) * 0.08;
        renderer.render(scene, camera);
      } else {
        renderFallback3D();
      }
    }

    function handleResize() {
      const viewport = document.getElementById("stageViewport");
      if (!viewport) return;
      const w = Math.max(viewport.clientWidth || 340, 260);
      const h = Math.max(viewport.clientHeight || 300, 220);
      if (threeCtx) {
        threeCtx.camera.aspect = w / h;
        threeCtx.camera.updateProjectionMatrix();
        threeCtx.renderer.setSize(w, h);
      } else if (fallbackCanvas) {
        fallbackCanvas.width = w;
        fallbackCanvas.height = h;
      }
      renderTick();
    }

    function updateStageUI() {
      const preset = STAGE_PRESETS[stageState.mode];
      const stepObj = preset.steps[stageState.step];

      document.querySelectorAll(".stage-mode-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-3dmode") === stageState.mode);
      });

      const hud = document.getElementById("stageHudMode");
      if (hud) hud.textContent = preset.label.toUpperCase() + " // STEP " + (stageState.step + 1) + "/" + preset.steps.length;

      const stepPillsEl = document.getElementById("stageStepPills");
      if (stepPillsEl) {
        let html = preset.steps
          .map((s, idx) => `<button class="step-pill ${idx === stageState.step ? "active" : ""}" data-stepidx="${idx}" type="button">${s.short}</button>`)
          .join("");
        if (stageState.mode === "rdna") {
          html += `<button class="step-pill ${stageState.rdnaSticky ? "active" : ""}" id="toggleEndsBtn" type="button">Ends: ${stageState.rdnaSticky ? "Sticky" : "Blunt"}</button>`;
        }
        stepPillsEl.innerHTML = html;
        stepPillsEl.querySelectorAll("[data-stepidx]").forEach((b) => {
          b.addEventListener("click", () => set3DMode(stageState.mode, Number(b.getAttribute("data-stepidx"))));
        });
        const toggleEndsBtn = document.getElementById("toggleEndsBtn");
        if (toggleEndsBtn) {
          toggleEndsBtn.addEventListener("click", () => {
            stageState.rdnaSticky = !stageState.rdnaSticky;
            updateStageUI();
            renderTick();
          });
        }
      }

      const captionEl = document.getElementById("stageCaption");
      if (captionEl && stepObj) {
        captionEl.innerHTML = `<strong>${escapeHtml(stepObj.title)}</strong>${escapeHtml(stepObj.desc)}`;
      }
    }

    function set3DMode(mode, stepIndex) {
      if (!STAGE_PRESETS[mode]) return;
      stageState.mode = mode;
      const maxSteps = STAGE_PRESETS[mode].steps.length;
      stageState.step = Math.max(0, Math.min(typeof stepIndex === "number" ? stepIndex : 0, maxSteps - 1));
      if (threeCtx) rebuildThreeScene();
      updateStageUI();
      renderTick();
    }

    function init() {
      const viewport = document.getElementById("stageViewport");
      const badge = document.getElementById("engineModeBadge");
      if (!viewport) return;

      if (typeof global.THREE !== "undefined") {
        try {
          const THREE = global.THREE;
          const width = Math.max(viewport.clientWidth || 360, 260);
          const height = Math.max(viewport.clientHeight || 300, 220);
          const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
          renderer.setSize(width, height);
          renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
          viewport.innerHTML = "";
          viewport.appendChild(renderer.domElement);

          const scene = new THREE.Scene();
          const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
          const ambient = new THREE.AmbientLight(0xdbeafe, 0.72);
          const keyLight = new THREE.DirectionalLight(0x38bdf8, 1.0);
          keyLight.position.set(6, 8, 7);
          const fillLight = new THREE.DirectionalLight(0xfbbf24, 0.65);
          fillLight.position.set(-7, -4, 5);
          scene.add(ambient, keyLight, fillLight);

          const rootGroup = new THREE.Group();
          scene.add(rootGroup);
          threeCtx = { THREE, renderer, scene, camera, rootGroup };
          stageState.engine = "three";
          if (badge) badge.textContent = "WebGL 3D";
          rebuildThreeScene();
        } catch (_err) {
          threeCtx = null;
        }
      }

      if (!threeCtx) {
        stageState.engine = "fallback";
        if (badge) badge.textContent = "Offline 3D Canvas";
        viewport.innerHTML = "";
        fallbackCanvas = document.createElement("canvas");
        fallbackCanvas.width = Math.max(viewport.clientWidth || 360, 280);
        fallbackCanvas.height = Math.max(viewport.clientHeight || 300, 220);
        viewport.appendChild(fallbackCanvas);
        fallbackCtx = fallbackCanvas.getContext ? fallbackCanvas.getContext("2d") : null;
      }

      document.querySelectorAll(".stage-mode-btn").forEach((btn) => {
        btn.addEventListener("click", () => set3DMode(btn.getAttribute("data-3dmode"), 0));
      });

      const playPauseBtn = document.getElementById("playPauseBtn");
      if (playPauseBtn) {
        playPauseBtn.addEventListener("click", () => {
          stageState.playing = !stageState.playing;
          playPauseBtn.textContent = stageState.playing ? "Pause" : "Play";
          playPauseBtn.classList.toggle("active", stageState.playing);
        });
      }

      const autoRotateBtn = document.getElementById("autoRotateBtn");
      if (autoRotateBtn) {
        autoRotateBtn.addEventListener("click", () => {
          stageState.autoRotate = !stageState.autoRotate;
          autoRotateBtn.textContent = "Auto-Orbit: " + (stageState.autoRotate ? "On" : "Off");
          autoRotateBtn.classList.toggle("active", stageState.autoRotate);
        });
      }

      const resetCamBtn = document.getElementById("resetCamBtn");
      if (resetCamBtn) {
        resetCamBtn.addEventListener("click", () => {
          stageState.camTheta = 0.45;
          stageState.camPhi = 0.35;
          stageState.camRadius = 11.5;
          renderTick();
        });
      }

      const zoomInBtn = document.getElementById("zoomInBtn");
      const zoomOutBtn = document.getElementById("zoomOutBtn");
      if (zoomInBtn) zoomInBtn.addEventListener("click", () => { stageState.camRadius = Math.max(5.5, stageState.camRadius - 1.4); renderTick(); });
      if (zoomOutBtn) zoomOutBtn.addEventListener("click", () => { stageState.camRadius = Math.min(20, stageState.camRadius + 1.4); renderTick(); });

      const prevStepBtn = document.getElementById("prevStepBtn");
      const nextStepBtn = document.getElementById("nextStepBtn");
      if (prevStepBtn) {
        prevStepBtn.addEventListener("click", () => {
          const len = STAGE_PRESETS[stageState.mode].steps.length;
          set3DMode(stageState.mode, (stageState.step - 1 + len) % len);
        });
      }
      if (nextStepBtn) {
        nextStepBtn.addEventListener("click", () => {
          const len = STAGE_PRESETS[stageState.mode].steps.length;
          set3DMode(stageState.mode, (stageState.step + 1) % len);
        });
      }

      const shell = document.getElementById("canvasShell");
      if (shell) {
        shell.addEventListener("pointerdown", (e) => {
          stageState.dragging = true;
          stageState.lastX = e.clientX || 0;
          stageState.lastY = e.clientY || 0;
        });
        global.addEventListener("pointermove", (e) => {
          if (!stageState.dragging) return;
          const dx = (e.clientX || 0) - stageState.lastX;
          const dy = (e.clientY || 0) - stageState.lastY;
          stageState.lastX = e.clientX || 0;
          stageState.lastY = e.clientY || 0;
          stageState.camTheta += dx * 0.01;
          stageState.camPhi = Math.max(-1.15, Math.min(1.15, stageState.camPhi + dy * 0.01));
          renderTick();
        });
        global.addEventListener("pointerup", () => { stageState.dragging = false; });
        shell.addEventListener("wheel", (e) => {
          if (typeof e.preventDefault === "function") e.preventDefault();
          stageState.camRadius = Math.max(5.5, Math.min(20, stageState.camRadius + (e.deltaY > 0 ? 0.9 : -0.9)));
          renderTick();
        }, { passive: false });
      }

      if (typeof global.ResizeObserver === "function") {
        try {
          new global.ResizeObserver(handleResize).observe(viewport);
        } catch (_err) {
          // Ignore
        }
      }
      global.addEventListener("resize", handleResize);

      updateStageUI();
      if (typeof global.requestAnimationFrame === "function") {
        const loop = () => {
          renderTick();
          rafId = global.requestAnimationFrame(loop);
        };
        if (!rafId) rafId = global.requestAnimationFrame(loop);
      } else {
        renderTick();
      }
    }

    return { init, set3DMode, handleResize, getState: () => stageState };
  }

  Cytogen.Stage3D = {
    STAGE_PRESETS,
    createStage3DController
  };
})(window);
