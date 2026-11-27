(function (global) {
  "use strict";

  const Cytogen = (global.Cytogen = global.Cytogen || {});

  /**
   * @typedef {Object} StudyCard
   * @property {string} id
   * @property {'disorders'|'lab'|'rdna'|'txtl'} module
   * @property {string} moduleLabel
   * @property {string} title
   * @property {string} summary
   * @property {string[]} bullets
   * @property {string[]} genes
   * @property {string} examTrap
   * @property {string} recallPrompt
   * @property {string} recallHint
   * @property {{ mode: string, step: number }} stage
   */

  /** @type {StudyCard[]} */
  const STUDY_CARDS = [
    // --- MODULE 1: GENETIC DISORDERS (8) ---
    {
      id: "central-dogma",
      module: "disorders",
      moduleLabel: "Genetic Disorders",
      title: "Central Dogma & Molecular Basis of Disease",
      summary: "Genetic information flows from DNA to RNA (transcription) and from RNA to protein (translation); alterations at any step can produce disease.",
      bullets: [
        "DNA stores heritable sequence instructions; RNA carries transcript copies; proteins execute cellular structure and enzymatic function.",
        "Sequence changes in DNA alter mRNA codons or splicing, leading to absent, reduced, or misfolded proteins.",
        "Clinical severity depends on whether protein function is lost, altered, or produced in abnormal amounts."
      ],
      genes: ["HBB", "CFTR"],
      examTrap: "Central Dogma explains how a single DNA nucleotide change (e.g., HBB codon 6) propagates through mRNA to alter protein structure and clinical phenotype.",
      recallPrompt: "Trace the Central Dogma pathway and explain how a DNA change produces a clinical disorder.",
      recallHint: "Think DNA -> RNA (transcription) -> Protein (translation) and what happens to protein function.",
      stage: { mode: "tx-tl", step: 0 }
    },
    {
      id: "inherited-vs-denovo",
      module: "disorders",
      moduleLabel: "Genetic Disorders",
      title: "Genetic vs. Inherited & De Novo Variants",
      summary: "All inherited disorders are genetic, but not all genetic disorders are inherited from a parent.",
      bullets: [
        "Inherited disorder: pathogenic variant is transmitted from one or both parents (e.g., sickle cell disease via HBB).",
        "De novo variant: a new genetic change arising spontaneously in a germ cell or early embryo with unaffected parents (e.g., most cases of achondroplasia via FGFR3).",
        "Somatic mutations affect body tissues and are not passed to offspring, whereas germline variants can be transmitted."
      ],
      genes: ["HBB", "FGFR3"],
      examTrap: "Exam Trap — Genetic vs. Inherited: 'Genetic' means caused by a DNA/chromosomal change; 'Inherited' specifically means passed down from parent(s). A de novo FGFR3 mutation is genetic even when neither parent carries it.",
      recallPrompt: "How can a child have a genetic disorder when neither biological parent carries the mutation? Give one inherited example and one de novo example.",
      recallHint: "Contrast sickle cell disease (HBB) with achondroplasia (FGFR3).",
      stage: { mode: "chrom", step: 0 }
    },
    {
      id: "mendelian-inheritance",
      module: "disorders",
      moduleLabel: "Genetic Disorders",
      title: "Single-Gene Mendelian Inheritance Patterns",
      summary: "Single-gene disorders follow predictable autosomal dominant, autosomal recessive, or X-linked transmission ratios.",
      bullets: [
        "Autosomal Dominant (Hh × hh): 50% affected (Hh), 50% unaffected (hh); one mutant allele suffices (e.g., Huntington disease / HTT; achondroplasia / FGFR3).",
        "Autosomal Recessive (Aa × Aa): 25% affected (aa), 50% carrier (Aa), 25% unaffected non-carrier (AA); e.g., cystic fibrosis (CFTR), sickle cell disease (HBB), PAH, TYR.",
        "X-Linked (e.g., hemophilia A / F8; Duchenne muscular dystrophy / DMD): males (XY) are hemizygous and express the condition from a single X-linked variant; females are typically carriers."
      ],
      genes: ["HTT", "FGFR3", "CFTR", "HBB", "PAH", "TYR", "F8", "DMD"],
      examTrap: "Exam Trap — Autosomal Recessive Carriers: In Aa × Aa, 50% of ALL offspring are Aa carriers, and 2/3 of clinically unaffected offspring are carriers.",
      recallPrompt: "Compare offspring ratios for Hh × hh (Autosomal Dominant) vs. Aa × Aa (Autosomal Recessive), and name two X-linked genes.",
      recallHint: "Recall 50% Hh vs. 25% aa / 50% Aa / 25% AA, plus F8 and DMD.",
      stage: { mode: "chrom", step: 0 }
    },
    {
      id: "penetrance-expressivity",
      module: "disorders",
      moduleLabel: "Genetic Disorders",
      title: "Genotype, Phenotype, Penetrance & Expressivity",
      summary: "Genotype does not always map one-to-one onto clinical appearance due to penetrance and variable expressivity.",
      bullets: [
        "Genotype: an individual's specific allele combination (e.g., AA, Aa, aa, or Hh).",
        "Phenotype: observable biochemical, physical, or clinical traits resulting from genotype and environment.",
        "Penetrance: proportion of individuals with a disease genotype who show ANY clinical features (all-or-none frequency across a group).",
        "Expressivity: degree or severity of clinical features among affected individuals who carry the same genotype."
      ],
      genes: ["HTT", "FGFR3"],
      examTrap: "Exam Trap — Penetrance vs. Expressivity: Penetrance asks 'Does the phenotype appear at all?' (percentage of carriers affected). Expressivity asks 'How mild or severe is it in those who express it?'",
      recallPrompt: "Distinguish penetrance from expressivity when two individuals carry the exact same disease genotype.",
      recallHint: "One asks 'whether any trait appears' (frequency), the other asks 'how severe' (degree).",
      stage: { mode: "tx-tl", step: 3 }
    },
    {
      id: "gene-mutations",
      module: "disorders",
      moduleLabel: "Genetic Disorders",
      title: "Point, Insertion, Deletion & Frameshift Mutations",
      summary: "Small DNA sequence variants alter codons differently depending on whether the triplet reading frame stays intact.",
      bullets: [
        "Point mutation (base substitution): replaces a single nucleotide; may cause a missense change (e.g., HBB Glu -> Val), nonsense stop, or silent codon.",
        "Insertion or deletion (indel): adds or removes nucleotides in DNA.",
        "Frameshift mutation: insertion or deletion of nucleotides NOT in a multiple of 3, shifting every downstream triplet codon and typically producing a nonfunctional protein or premature stop."
      ],
      genes: ["HBB", "CFTR", "DMD"],
      examTrap: "Exam Trap — Frameshift vs. Point Mutation: A single-base substitution (point mutation) changes at most one codon; a 1- or 2-base insertion/deletion shifts the entire downstream reading frame.",
      recallPrompt: "Why does inserting or deleting 1 or 2 nucleotides have a vastly different effect on codons than a point substitution?",
      recallHint: "Codons are read in triplets; consider what happens when an indel is not a multiple of 3.",
      stage: { mode: "tx-tl", step: 3 }
    },
    {
      id: "numerical-aneuploidy",
      module: "disorders",
      moduleLabel: "Genetic Disorders",
      title: "Numerical Chromosomal Abnormalities (Aneuploidy)",
      summary: "Nondisjunction during cell division produces gametes or cells with an extra chromosome (trisomy) or a missing chromosome (monosomy).",
      bullets: [
        "Nondisjunction: failure of homologous chromosomes or sister chromatids to separate properly.",
        "Autosomal trisomies: Down syndrome (Trisomy 21), Edwards syndrome (Trisomy 18), Patau syndrome (Trisomy 13).",
        "Sex chromosome aneuploidies: Turner syndrome (45,X — monosomy X) and Klinefelter syndrome (47,XXY)."
      ],
      genes: ["45,X", "47,XXY", "T21", "T18", "T13"],
      examTrap: "Exam Trap — Turner vs. Klinefelter: Turner syndrome is 45,X (monosomy X, total 45 chromosomes), whereas Klinefelter syndrome is 47,XXY (trisomy sex chromosome complement, total 47).",
      recallPrompt: "Name the mechanism behind aneuploidy, list the three autosomal trisomies, and write the karyotype notations for Turner and Klinefelter syndromes.",
      recallHint: "Nondisjunction -> T21, T18, T13; 45,X and 47,XXY.",
      stage: { mode: "chrom", step: 1 }
    },
    {
      id: "structural-rearrangements",
      module: "disorders",
      moduleLabel: "Genetic Disorders",
      title: "Structural Chromosomal Rearrangements",
      summary: "Chromosomal breakage and rejoining can lose, repeat, flip, or relocate chromosome segments.",
      bullets: [
        "Deletion: loss of a chromosomal segment, causing missing genetic material.",
        "Duplication: repetition of a chromosomal segment, causing copy-number gain.",
        "Inversion: a chromosome segment breaks out, flips 180 degrees, and reinserts in reverse orientation.",
        "Translocation: exchange or transfer of segments between non-homologous chromosomes."
      ],
      genes: ["Del", "Dup", "Inv", "Trans"],
      examTrap: "Exam Trap — Balanced vs. Copy-Number Change: Deletions and duplications change total DNA copy number; inversions and balanced translocations rearrange segment order/location.",
      recallPrompt: "Define the four structural rearrangements: deletion, duplication, inversion, and translocation.",
      recallHint: "Loss, repeat, 180-degree flip, and exchange between non-homologous chromosomes.",
      stage: { mode: "chrom", step: 4 }
    },
    {
      id: "multifactorial-disorders",
      module: "disorders",
      moduleLabel: "Genetic Disorders",
      title: "Multifactorial (Complex) Disorders",
      summary: "Multifactorial disorders arise from the combined interaction of multiple genes and environmental factors rather than a single Mendelian locus.",
      bullets: [
        "Do not follow simple 25% or 50% single-gene Mendelian ratios.",
        "Clinical examples: type 2 diabetes, hypertension, congenital heart defects, and some cancers.",
        "Family clustering occurs, yet lifestyle and environmental exposures strongly influence onset and severity."
      ],
      genes: ["Polygenic", "Env"],
      examTrap: "Exam Trap — Single-Gene vs. Multifactorial: Type 2 diabetes and hypertension show familial risk without simple autosomal dominant/recessive ratios because multiple genes + environment act together.",
      recallPrompt: "What causes multifactorial disorders, and what are the four clinical examples from our Cytogenetics lecture?",
      recallHint: "Multiple genes + environment; diabetes, hypertension, heart defects, some cancers.",
      stage: { mode: "chrom", step: 0 }
    },

    // --- MODULE 2: LAB DIAGNOSTICS (5) ---
    {
      id: "lab-karyotyping",
      module: "lab",
      moduleLabel: "Lab Diagnostics",
      title: "Karyotyping (Metaphase Cytogenetics)",
      summary: "Karyotyping arrests dividing cells in metaphase to arrange homologous chromosome pairs by size, banding pattern, and centromere position.",
      bullets: [
        "Requires actively dividing cells cultured and arrested at metaphase when chromosomes are maximally condensed.",
        "Homologous pairs are matched by overall size, characteristic G-banding pattern, and centromere position.",
        "Ideal for numerical aneuploidies (Trisomy 21, 18, 13; 45,X; 47,XXY) and large structural rearrangements.",
        "Limitation: cannot resolve single-base point mutations or very small microdeletions below microscopic banding resolution."
      ],
      genes: ["Metaphase", "Banding"],
      examTrap: "Exam Trap — Karyotype Scope: A normal karyotype rules out whole-chromosome aneuploidy, NOT single-gene variants like CFTR, HBB, or HTT.",
      recallPrompt: "Which cell-cycle stage is required for karyotyping, what three features match homologous pairs, and what is its key limitation?",
      recallHint: "Metaphase; size, banding pattern, centromere position; misses single-gene mutations.",
      stage: { mode: "chrom", step: 0 }
    },
    {
      id: "lab-fish",
      module: "lab",
      moduleLabel: "Lab Diagnostics",
      title: "FISH (Fluorescence In Situ Hybridization)",
      summary: "FISH hybridizes fluorescently labeled DNA probes to complementary target sequences on metaphase chromosomes or interphase nuclei.",
      bullets: [
        "Works on both metaphase spreads AND non-dividing interphase nuclei (faster turnaround without cell culture for metaphase).",
        "Detects targeted chromosome counts, specific locus deletions/duplications, or probe-spanning rearrangements.",
        "Targeted limitation: FISH only answers whether the specific probe region is present, duplicated, deleted, or rearranged—it does not scan the whole genome."
      ],
      genes: ["FISH", "Probe"],
      examTrap: "Exam Trap — FISH Limitation: Because FISH uses locus-specific probes, a negative FISH result only excludes abnormalities at that targeted probe site, not elsewhere in the genome.",
      recallPrompt: "Why can FISH give faster results than karyotyping on non-dividing cells, and what is its major diagnostic limitation?",
      recallHint: "Interphase nuclei vs. metaphase; locus-specific fluorescent probes only check the targeted region.",
      stage: { mode: "chrom", step: 4 }
    },
    {
      id: "lab-dna-assays",
      module: "lab",
      moduleLabel: "Lab Diagnostics",
      title: "PCR, DNA Sequencing & Chromosomal Microarray",
      summary: "Molecular DNA diagnostics resolve targeted amplification, exact nucleotide order, and genome-wide copy-number changes.",
      bullets: [
        "PCR: rapidly amplifies a specific target DNA region for downstream analysis or targeted variant detection.",
        "DNA Sequencing: determines exact nucleotide sequence to detect point mutations, small indels, frameshifts, and HBB splice-site variants.",
        "Chromosomal Microarray (CMA): detects genome-wide submicroscopic copy-number gains (duplications) and losses (deletions) at much higher resolution than karyotyping."
      ],
      genes: ["PCR", "DNA Seq", "CMA"],
      examTrap: "Exam Trap — Karyotype vs. CMA vs. Sequencing: Use karyotyping for aneuploidy/balanced rearrangements, CMA for genome-wide copy-number gains/losses, and DNA sequencing for single-base/splice mutations.",
      recallPrompt: "Match the right assay to the goal: (a) amplify a target region, (b) read exact nucleotides/splice variants, (c) detect genome-wide submicroscopic copy-number gains/losses.",
      recallHint: "PCR, DNA sequencing, and Chromosomal Microarray (CMA).",
      stage: { mode: "chrom", step: 5 }
    },
    {
      id: "lab-rna-assays",
      module: "lab",
      moduleLabel: "Lab Diagnostics",
      title: "RT-PCR (cDNA), qPCR & RNA Sequencing",
      summary: "RNA-based molecular assays measure gene expression, reverse-transcribe mRNA into cDNA, and inspect transcript splicing.",
      bullets: [
        "RT-PCR: uses reverse transcriptase to convert mRNA into complementary DNA (cDNA) prior to PCR amplification.",
        "qPCR (Quantitative PCR): monitors amplification in real time to quantify target nucleic acid / transcript abundance.",
        "RNA Sequencing: profiles transcriptome-wide RNA expression levels and detects altered splicing patterns (such as exon skipping or intron retention)."
      ],
      genes: ["RT-PCR", "cDNA", "qPCR", "RNA-seq"],
      examTrap: "Exam Trap — RT-PCR vs. qPCR: RT-PCR stands for Reverse Transcription PCR (RNA -> cDNA); qPCR is quantitative real-time measurement. Both can be combined when quantifying mRNA.",
      recallPrompt: "Distinguish RT-PCR, qPCR, and RNA sequencing—what intermediate molecule does RT-PCR produce?",
      recallHint: "RNA -> cDNA via reverse transcriptase; real-time quantification; transcriptome & splicing.",
      stage: { mode: "tx-tl", step: 2 }
    },
    {
      id: "lab-qa-controls",
      module: "lab",
      moduleLabel: "Lab Diagnostics",
      title: "Quality Assurance, Controls & Clinical Context",
      summary: "Reliable cytogenetic and molecular reporting requires validated specimens, run controls, and correlation with clinical findings.",
      bullets: [
        "Specimen & pre-analytical integrity: correct sample type, sterile/viable cells for metaphase karyotyping, and intact nucleic acids for PCR/RNA tests.",
        "Assay controls: positive controls verify reagent/probe performance, negative/no-template controls detect contamination, and internal controls confirm sample amplification/hybridization.",
        "Clinical context: laboratory findings must be interpreted alongside phenotype, family history, and inheritance pattern."
      ],
      genes: ["QA", "Controls"],
      examTrap: "Exam Trap — No-Template Negative Control: Signal appearing in a negative (no-template) PCR control indicates contamination and invalidates the run.",
      recallPrompt: "What are the roles of positive, negative (no-template), and internal controls, and what happens if a negative control amplifies?",
      recallHint: "Reagent check, contamination check, sample integrity check -> invalidates run.",
      stage: { mode: "rdna", step: 4 }
    },

    // --- MODULE 3: GENETIC ENGINEERING & rDNA (6) ---
    {
      id: "ge-vs-rdna",
      module: "rdna",
      moduleLabel: "Genetic Eng & rDNA",
      title: "Genetic Engineering vs. Recombinant DNA Technology",
      summary: "Genetic engineering is the broader deliberate modification of an organism's DNA, whereas recombinant DNA (rDNA) technology specifically joins DNA from different sources.",
      bullets: [
        "Genetic Engineering: overarching discipline of intentionally altering genetic material to add, remove, or modify traits or product synthesis.",
        "Recombinant DNA (rDNA) Technology: laboratory method that combines DNA sequences from two different sources (e.g., human gene + bacterial plasmid) into one construct.",
        "rDNA serves as a foundational toolkit within genetic engineering."
      ],
      genes: ["rDNA", "GE"],
      examTrap: "Exam Trap — Genetic Engineering vs. rDNA: Do not treat them as strictly identical; genetic engineering is the broad modification goal, while rDNA specifically creates a hybrid DNA molecule from distinct sources.",
      recallPrompt: "How does 'genetic engineering' differ from 'recombinant DNA (rDNA) technology'?",
      recallHint: "Broad deliberate DNA modification discipline vs. joining DNA from different sources.",
      stage: { mode: "rdna", step: 0 }
    },
    {
      id: "rdna-enzymes",
      module: "rdna",
      moduleLabel: "Genetic Eng & rDNA",
      title: "Restriction Enzymes & DNA Ligase",
      summary: "Restriction enzymes act as 'molecular scissors' at specific recognition sites, and DNA ligase covalently seals the cut fragments.",
      bullets: [
        "Restriction Enzymes ('molecular scissors'): recognize specific DNA sequences and cleave sugar-phosphate backbones.",
        "Sticky Ends: staggered cuts leaving short single-stranded overhangs that base-pair specifically with complementary overhangs.",
        "Blunt Ends: straight flush cuts across both strands with no single-stranded overhang.",
        "DNA Ligase: catalyzes phosphodiester bond formation to join insert DNA and cut vector into one stable molecule."
      ],
      genes: ["Restriction", "Ligase"],
      examTrap: "Exam Trap — Sticky vs. Blunt Ends & Ligase Role: Restriction enzymes only cut DNA (they never join); sticky overhangs anneal transiently by hydrogen bonds until DNA ligase permanently seals the backbone.",
      recallPrompt: "Contrast sticky ends vs. blunt ends, and state what DNA ligase specifically catalyzes after base pairing.",
      recallHint: "Staggered overhangs vs. flush cuts; covalent phosphodiester bond sealing.",
      stage: { mode: "rdna", step: 1 }
    },
    {
      id: "plasmid-vs-vector",
      module: "rdna",
      moduleLabel: "Genetic Eng & rDNA",
      title: "Plasmids, Vectors, Host Cells & Selection",
      summary: "Plasmids are circular bacterial DNA molecules commonly used as vectors to deliver, replicate, and express target genes inside host cells.",
      bullets: [
        "Plasmid: small, circular, extrachromosomal DNA molecule found naturally in bacteria that replicates independently.",
        "Vector: functional carrier DNA vehicle engineered to transport a foreign gene into a host cell (a plasmid is one common type of vector).",
        "Host Cell & Transformation: recipient cell (e.g., bacterium) takes up the recombinant plasmid.",
        "Selection & Expression: selectable markers isolate transformed host cells so only vector-bearing colonies transcribe and translate the target protein."
      ],
      genes: ["Plasmid", "Vector", "Host"],
      examTrap: "Exam Trap — Plasmid vs. Vector: Every cloning plasmid used to carry an insert functions as a vector, but 'vector' is the broader functional role (carrier vehicle), whereas 'plasmid' is a circular DNA structure.",
      recallPrompt: "Distinguish a plasmid from a vector, and define transformation and selection in host cells.",
      recallHint: "Circular extrachromosomal DNA vs. carrier role; uptake vs. isolating transformed cells.",
      stage: { mode: "rdna", step: 3 }
    },
    {
      id: "rdna-5steps",
      module: "rdna",
      moduleLabel: "Genetic Eng & rDNA",
      title: "The 5-Step Recombinant DNA Workflow",
      summary: "Producing a recombinant protein follows five sequential laboratory stages from target gene isolation to verified expression.",
      bullets: [
        "Step 1 — Gene Identification: isolate or obtain the target coding sequence (e.g., human insulin gene).",
        "Step 2 — DNA Cutting: cleave both target DNA and plasmid vector with compatible restriction enzymes.",
        "Step 3 — DNA Joining: anneal insert into vector and seal covalently with DNA ligase.",
        "Step 4 — Transformation: introduce the recombinant plasmid into competent host cells.",
        "Step 5 — Selection & Expression: screen/select transformed colonies and express/harvest the recombinant protein."
      ],
      genes: ["Step 1-5", "Insulin"],
      examTrap: "Exam Trap — Workflow Order: DNA cutting (Step 2) and DNA ligase joining (Step 3) must happen BEFORE transformation (Step 4) and selection/expression (Step 5).",
      recallPrompt: "Recite all 5 steps of the recombinant DNA workflow in exact laboratory order.",
      recallHint: "Identification -> Cutting -> Joining -> Transformation -> Selection & expression.",
      stage: { mode: "rdna", step: 2 }
    },
    {
      id: "rdna-applications",
      module: "rdna",
      moduleLabel: "Genetic Eng & rDNA",
      title: "Medical Applications & Recombinant Human Insulin",
      summary: "Recombinant DNA technology enables large-scale, standardized production of human therapeutic proteins and vaccine antigens.",
      bullets: [
        "Recombinant Human Insulin: classic rDNA milestone—human insulin gene cloned into bacterial host cells to produce pure human insulin.",
        "Human Growth Hormone (hGH): recombinant hormone therapy replacing animal/cadaveric extracts.",
        "Recombinant Clotting Factors: safer factor replacement products (relevant to bleeding disorders like hemophilia).",
        "Recombinant Vaccine Antigens: purified surface antigens produced without propagating live infectious pathogens."
      ],
      genes: ["Insulin", "hGH", "Clotting", "Vaccines"],
      examTrap: "Exam Trap — Clinical Scope: Remember the 4 core medical rDNA products in this unit: human insulin, human growth hormone, recombinant clotting factors, and recombinant vaccine antigens.",
      recallPrompt: "List the 4 medical applications of recombinant DNA technology covered in this Cytogenetics course.",
      recallHint: "Insulin, growth hormone, clotting factors, and vaccine antigens.",
      stage: { mode: "rdna", step: 4 }
    },
    {
      id: "rdna-safety-ethics",
      module: "rdna",
      moduleLabel: "Genetic Eng & rDNA",
      title: "rDNA Limitations, Biosafety & Ethics",
      summary: "Host biology constraints, laboratory containment, and ethical oversight govern responsible recombinant DNA use.",
      bullets: [
        "Technical Limitations: bacterial host cells lack spliceosomes to remove eukaryotic introns and may lack complex eukaryotic post-translational modifications.",
        "Biosafety & Containment: physical and biological containment prevents unintended release of modified organisms or resistance markers.",
        "Ethics & Oversight: equitable therapeutic access, informed consent, and responsible clinical boundaries."
      ],
      genes: ["cDNA", "Biosafety"],
      examTrap: "Exam Trap — Why Bacteria Need Intron-Free Coding DNA: Prokaryotic hosts lack eukaryotic splicing machinery, so eukaryotic genes expressed in bacteria must lack introns (such as cDNA derived from mature mRNA).",
      recallPrompt: "Why can't bacterial hosts directly express an intron-rich human genomic gene, and what safety/ethical controls apply?",
      recallHint: "Bacteria lack spliceosomes -> use intron-free cDNA; physical/biological containment & ethics.",
      stage: { mode: "rdna", step: 4 }
    },

    // --- MODULE 4: TRANSCRIPTION & TRANSLATION (8) ---
    {
      id: "tx-strands-direction",
      module: "txtl",
      moduleLabel: "Transcription & Translation",
      title: "Template vs. Coding Strand & Base Pairing Rules",
      summary: "RNA polymerase reads the 3'->5' DNA template strand to synthesize a complementary 5'->3' RNA strand.",
      bullets: [
        "Template strand (3'->5'): read directly by RNA polymerase as the complementary pattern.",
        "Coding strand (5'->3'): shares the same nucleotide sequence and polarity as the resulting mRNA, except DNA has T where RNA has U.",
        "RNA synthesis always proceeds 5'->3' using pairing rules: DNA A -> RNA U, DNA T -> RNA A, DNA C -> RNA G, DNA G -> RNA C.",
        "Lecture Example: Template 3'-TAC GGA CTT ACT-5' -> Coding 5'-ATG CCT GAA TGA-3' -> mRNA 5'-AUG CCU GAA UGA-3'."
      ],
      genes: ["3'->5'", "5'->3'", "A->U"],
      examTrap: "Exam Trap — Template vs. Coding Strand: Never complement the coding strand to get mRNA! Complement the 3'->5' template strand (A->U, T->A); the 5'->3' coding strand already matches mRNA with T replaced by U.",
      recallPrompt: "Transcribe template 3'-TAC GGA CTT ACT-5' into 5'->3' mRNA and explain how it relates to the 5'->3' coding strand.",
      recallHint: "Complement 3'->5' template using A->U, T->A, C->G, G->C.",
      stage: { mode: "tx-tl", step: 1 }
    },
    {
      id: "tx-stages-prok-euk",
      module: "txtl",
      moduleLabel: "Transcription & Translation",
      title: "Transcription Stages & Prokaryotes vs. Eukaryotes",
      summary: "Transcription proceeds through initiation, elongation, and termination, with key compartmental differences between prokaryotes and eukaryotes.",
      bullets: [
        "Three stages: Initiation (polymerase binding & strand opening), Elongation (5'->3' RNA synthesis), and Termination (transcript release).",
        "Prokaryotes: lack a nucleus, so transcription and translation occur simultaneously (coupled) in the cytoplasm without intron splicing.",
        "Eukaryotes: transcription and pre-mRNA processing occur inside the nucleus before mature mRNA exports to cytoplasmic ribosomes."
      ],
      genes: ["Prok", "Euk", "Nucleus"],
      examTrap: "Exam Trap — Coupled Expression: Only prokaryotes couple transcription and translation at the same time in the cytoplasm; eukaryotes separate nuclear transcription/processing from cytoplasmic translation.",
      recallPrompt: "Name the 3 stages of transcription and explain why prokaryotes can couple transcription and translation while eukaryotes cannot.",
      recallHint: "Initiation, elongation, termination; absence vs. presence of a nuclear envelope.",
      stage: { mode: "tx-tl", step: 1 }
    },
    {
      id: "tx-splicing",
      module: "txtl",
      moduleLabel: "Transcription & Translation",
      title: "Eukaryotic Pre-mRNA Processing & Alternative Splicing",
      summary: "Eukaryotic pre-mRNA undergoes 5' capping, 3' polyadenylation, and spliceosome-mediated intron removal before nuclear export.",
      bullets: [
        "5' 7-Methylguanosine Cap: protects the 5' end from degradation and aids ribosome recognition.",
        "3' Poly-A Tail: stabilizes the transcript and assists export from the nucleus.",
        "Splicing (Spliceosome): excises noncoding introns and ligates coding exons into mature mRNA.",
        "Alternative Splicing: joins different combinations of exons from one pre-mRNA to generate multiple distinct protein isoforms."
      ],
      genes: ["5' Cap", "Poly-A", "Spliceosome"],
      examTrap: "Exam Trap — Introns vs. Exons: INtrons stay IN the nucleus (removed); EXons are EXpressed/EXported in mature mRNA.",
      recallPrompt: "List the 3 eukaryotic pre-mRNA modifications and explain how alternative splicing expands protein diversity.",
      recallHint: "5' 7-methylguanosine cap, 3' poly-A tail, spliceosome removing introns/joining exons.",
      stage: { mode: "tx-tl", step: 2 }
    },
    {
      id: "genetic-code",
      module: "txtl",
      moduleLabel: "Transcription & Translation",
      title: "The 64-Codon Genetic Code (Start & Stop Codons)",
      summary: "Triplet mRNA codons total 64 combinations: 61 sense codons specify amino acids and 3 stop codons terminate translation.",
      bullets: [
        "64 total codons (4^3): 61 sense codons encode amino acids; 3 stop codons terminate polypeptide synthesis.",
        "Start codon: AUG (specifies Methionine and sets the translation reading frame).",
        "Stop codons: UAA, UAG, and UGA—they do NOT encode any amino acid and have no matching tRNA anticodon.",
        "Degeneracy/Redundancy: multiple codons can specify the same amino acid, buffering some third-base changes."
      ],
      genes: ["AUG", "UAA", "UAG", "UGA"],
      examTrap: "Exam Trap — Stop Codons Are Not Amino Acids: UAA, UAG, and UGA signal translation termination; they do NOT add an amino acid and are never counted in peptide length.",
      recallPrompt: "Out of 64 codons, how many encode amino acids, what does AUG encode, and what are the 3 stop codons?",
      recallHint: "61 sense codons + 3 stop codons (UAA, UAG, UGA); AUG = Methionine.",
      stage: { mode: "tx-tl", step: 3 }
    },
    {
      id: "trna-wobble",
      module: "txtl",
      moduleLabel: "Transcription & Translation",
      title: "Codon–Anticodon Pairing & Wobble Base Pairing",
      summary: "tRNA brings the matching amino acid via antiparallel codon–anticodon base pairing, with flexible 'wobble' at the third codon base.",
      bullets: [
        "Antiparallel alignment: mRNA codon 5'-AUG-3' pairs with tRNA anticodon 3'-UAC-5'.",
        "Lecture chain example: mRNA 5'-AUG CCU GAA UGA-3' pairs with tRNA anticodons 3'-UAC-5' (Met), 3'-GGA-5' (Pro), 3'-CUU-5' (Glu), then terminates at UGA.",
        "Wobble pairing: relaxed base-pairing rules at the 3rd nucleotide of the mRNA codon (5' position of the tRNA anticodon) allow one tRNA to recognize synonymous codons."
      ],
      genes: ["tRNA", "Wobble", "3'-UAC-5'"],
      examTrap: "Exam Trap — Polarity Flip: Always write mRNA codon 5'->3' and tRNA anticodon antiparallel 3'->5' (e.g., 5'-AUG-3' pairs with 3'-UAC-5').",
      recallPrompt: "Write the antiparallel tRNA anticodons for 5'-AUG CCU GAA UGA-3' and define wobble base pairing.",
      recallHint: "3'-UAC-5', 3'-GGA-5', 3'-CUU-5', and stop at UGA; wobble occurs at the 3rd codon base.",
      stage: { mode: "tx-tl", step: 3 }
    },
    {
      id: "tl-ribosome",
      module: "txtl",
      moduleLabel: "Transcription & Translation",
      title: "Ribosome Subunits & A / P / E Sites",
      summary: "Translation occurs on ribosomes composed of small and large subunits housing the A, P, and E tRNA binding sites.",
      bullets: [
        "Small subunit: binds mRNA and coordinates accurate codon–anticodon decoding.",
        "Large subunit: catalyzes peptide bond formation between amino acids.",
        "P (Peptidyl) site: holds the tRNA carrying the growing polypeptide chain (and receives initiator Met-tRNA at start).",
        "A (Aminoacyl) site: receives the incoming charged aminoacyl-tRNA; E (Exit) site releases the uncharged tRNA."
      ],
      genes: ["A-site", "P-site", "E-site"],
      examTrap: "Exam Trap — Initiator Site Exception: Every regular incoming aminoacyl-tRNA enters at the A site, EXCEPT the initiator tRNA (Met) at AUG, which starts directly in the P site.",
      recallPrompt: "Contrast the roles of the small and large ribosomal subunits and the A, P, and E tRNA sites.",
      recallHint: "Small = decoding, Large = peptide bond; Aminoacyl, Peptidyl, Exit.",
      stage: { mode: "tx-tl", step: 3 }
    },
    {
      id: "protein-structure",
      module: "txtl",
      moduleLabel: "Transcription & Translation",
      title: "Four Levels of Protein Structure",
      summary: "Polypeptide chains fold through primary, secondary, tertiary, and quaternary hierarchy to achieve biological function.",
      bullets: [
        "Primary structure: linear sequence of amino acids linked by peptide bonds (directly set by mRNA codons).",
        "Secondary structure: local repeating folding patterns stabilized by backbone hydrogen bonds.",
        "Tertiary structure: overall three-dimensional folding of a single polypeptide chain.",
        "Quaternary structure: assembly of two or more folded polypeptide subunits into a functional complex (e.g., multi-subunit hemoglobin)."
      ],
      genes: ["Primary", "Quaternary"],
      examTrap: "Exam Trap — Primary Drives Higher Folding: Changing a single amino acid in primary structure (e.g., HBB Glu -> Val) can disrupt higher-order folding and subunit interactions.",
      recallPrompt: "Summarize primary, secondary, tertiary, and quaternary protein structure levels.",
      recallHint: "Linear sequence -> local H-bonded folding -> 3D single chain -> multi-subunit assembly.",
      stage: { mode: "tx-tl", step: 3 }
    },
    {
      id: "clinical-hbb",
      module: "txtl",
      moduleLabel: "Transcription & Translation",
      title: "Clinical Cases: Sickle Cell Disease & Beta-Thalassemia (HBB)",
      summary: "Distinct mutations in the beta-globin gene (HBB) illustrate how missense coding changes and splice-site defects produce different hematologic disorders.",
      bullets: [
        "Sickle Cell Disease (HBB): single-base point substitution changes amino acid 6 from glutamic acid (Glu) to valine (Val), generating abnormal HbS.",
        "Beta-Thalassemia (HBB): splice-site variants disrupt normal intron removal / exon joining during pre-mRNA splicing, reducing functional beta-globin synthesis.",
        "Both involve HBB yet occur at different Central Dogma steps (coding missense vs. pre-mRNA splicing)."
      ],
      genes: ["HBB", "HbS", "Glu6Val"],
      examTrap: "Exam Trap — Sickle Cell vs. Beta-Thalassemia: Both map to HBB, but sickle cell is a codon-6 missense change (Glu -> Val -> HbS), whereas beta-thalassemia commonly arises from splice-site variants disrupting mRNA processing.",
      recallPrompt: "Compare the molecular defect in sickle cell disease vs. beta-thalassemia within the HBB gene.",
      recallHint: "Amino acid 6 Glu -> Val (HbS) vs. splice-site variant affecting pre-mRNA splicing.",
      stage: { mode: "tx-tl", step: 2 }
    }
  ];

  const MODULES_META = [
    { id: "disorders", label: "Genetic Disorders", shortLabel: "Disorders", color: "#CB7087" },
    { id: "lab", label: "Lab Diagnostics", shortLabel: "Diagnostics", color: "#2C6B66" },
    { id: "rdna", label: "Genetic Eng & rDNA", shortLabel: "rDNA Tech", color: "#9E5C1B" },
    { id: "txtl", label: "Transcription & Translation", shortLabel: "Tx & Tl", color: "#2E6648" }
  ];

  const CODON_TABLE = {
    UUU: "Phenylalanine (Phe)", UUC: "Phenylalanine (Phe)",
    UUA: "Leucine (Leu)", UUG: "Leucine (Leu)",
    CUU: "Leucine (Leu)", CUC: "Leucine (Leu)", CUA: "Leucine (Leu)", CUG: "Leucine (Leu)",
    AUU: "Isoleucine (Ile)", AUC: "Isoleucine (Ile)", AUA: "Isoleucine (Ile)",
    AUG: "Methionine (Met) — START",
    GUU: "Valine (Val)", GUC: "Valine (Val)", GUA: "Valine (Val)", GUG: "Valine (Val)",
    UCU: "Serine (Ser)", UCC: "Serine (Ser)", UCA: "Serine (Ser)", UCG: "Serine (Ser)",
    CCU: "Proline (Pro)", CCC: "Proline (Pro)", CCA: "Proline (Pro)", CCG: "Proline (Pro)",
    ACU: "Threonine (Thr)", ACC: "Threonine (Thr)", ACA: "Threonine (Thr)", ACG: "Threonine (Thr)",
    GCU: "Alanine (Ala)", GCC: "Alanine (Ala)", GCA: "Alanine (Ala)", GCG: "Alanine (Ala)",
    UAU: "Tyrosine (Tyr)", UAC: "Tyrosine (Tyr)",
    UAA: "STOP (No amino acid)", UAG: "STOP (No amino acid)",
    CAU: "Histidine (His)", CAC: "Histidine (His)",
    CAA: "Glutamine (Gln)", CAG: "Glutamine (Gln)",
    AAU: "Asparagine (Asn)", AAC: "Asparagine (Asn)",
    AAA: "Lysine (Lys)", AAG: "Lysine (Lys)",
    GAU: "Aspartic acid (Asp)", GAC: "Aspartic acid (Asp)",
    GAA: "Glutamic acid (Glu)", GAG: "Glutamic acid (Glu)",
    UGU: "Cysteine (Cys)", UGC: "Cysteine (Cys)",
    UGA: "STOP (No amino acid)",
    UGG: "Tryptophan (Trp)",
    CGU: "Arginine (Arg)", CGC: "Arginine (Arg)", CGA: "Arginine (Arg)", CGG: "Arginine (Arg)",
    AGU: "Serine (Ser)", AGC: "Serine (Ser)",
    AGA: "Arginine (Arg)", AGG: "Arginine (Arg)",
    GGU: "Glycine (Gly)", GGC: "Glycine (Gly)", GGA: "Glycine (Gly)", GGG: "Glycine (Gly)"
  };

  const STOP_CODONS = new Set(["UAA", "UAG", "UGA"]);

  const QUIZ_BANK = [
    {
      id: "q1",
      module: "disorders",
      conceptId: "inherited-vs-denovo",
      type: "mcq",
      typeLabel: "Exam Trap MCQ",
      isTrap: true,
      prompt: "A child is diagnosed with achondroplasia due to a confirmed FGFR3 mutation, yet neither biological parent carries the variant. Which classification is most accurate?",
      options: [
        "Genetic disorder arising from a de novo mutation (not inherited from parents)",
        "Non-genetic congenital disorder because both parents are unaffected",
        "Multifactorial disorder caused only by environmental exposure",
        "Autosomal recessive carrier state inherited from both parents"
      ],
      correctIndex: 0,
      correctDisplay: "Genetic disorder arising from a de novo mutation (not inherited from parents)",
      explanation: "Achondroplasia (FGFR3) commonly arises from a spontaneous de novo germline mutation. Every inherited disorder is genetic, but de novo genetic disorders are not inherited from affected parents.",
      examTrap: "Genetic vs. Inherited: 'Genetic' refers to DNA causation, whereas 'inherited' specifically means transmitted from parent(s)."
    },
    {
      id: "q2",
      module: "disorders",
      conceptId: "mendelian-inheritance",
      type: "probability",
      typeLabel: "Inheritance Probability",
      isTrap: true,
      prompt: "Two unaffected carrier parents (Aa × Aa) for cystic fibrosis (CFTR, autosomal recessive) plan a pregnancy. What are the exact Mendelian offspring probabilities?",
      options: [
        "25% affected (aa), 50% carrier (Aa), 25% unaffected non-carrier (AA)",
        "50% affected (aa), 50% carrier (Aa), 0% unaffected non-carrier (AA)",
        "25% affected (aa), 25% carrier (Aa), 50% unaffected non-carrier (AA)",
        "75% affected (Aa/aa), 25% unaffected non-carrier (AA)"
      ],
      correctIndex: 0,
      correctDisplay: "25% affected (aa), 50% carrier (Aa), 25% unaffected non-carrier (AA)",
      explanation: "Crossing Aa × Aa yields 1 AA (25% unaffected non-carrier) : 2 Aa (50% carrier) : 1 aa (25% affected).",
      examTrap: "Do not confuse the 50% autosomal recessive carrier fraction (Aa in Aa × Aa) with the 50% affected risk in autosomal dominant Hh × hh crosses."
    },
    {
      id: "q3",
      module: "disorders",
      conceptId: "mendelian-inheritance",
      type: "probability",
      typeLabel: "Inheritance Probability",
      isTrap: false,
      prompt: "One parent has Huntington disease (heterozygous Hh, autosomal dominant, HTT) and the other parent is unaffected (hh). What percentage of their children are expected to inherit the disease allele?",
      options: [
        "50% (Hh affected) and 50% (hh unaffected)",
        "25% (Hh affected) and 75% (hh unaffected)",
        "100% affected because dominant alleles always transmit",
        "25% affected, 50% unaffected carriers, 25% non-carriers"
      ],
      correctIndex: 0,
      correctDisplay: "50% (Hh affected) and 50% (hh unaffected)",
      explanation: "An Hh × hh cross produces 50% Hh (affected) and 50% hh (unaffected). Autosomal dominant conditions do not have silent recessive 'carriers' in the classic Aa sense.",
      examTrap: ""
    },
    {
      id: "q4",
      module: "disorders",
      conceptId: "mendelian-inheritance",
      type: "mcq",
      typeLabel: "Single-Gene Concept",
      isTrap: false,
      prompt: "Which pair of conditions exemplifies X-linked inheritance where hemizygous XY males express the phenotype from a single altered X-linked allele?",
      options: [
        "Hemophilia A (F8) and Duchenne muscular dystrophy (DMD)",
        "Huntington disease (HTT) and achondroplasia (FGFR3)",
        "Cystic fibrosis (CFTR) and sickle cell disease (HBB)",
        "Type 2 diabetes and hypertension"
      ],
      correctIndex: 0,
      correctDisplay: "Hemophilia A (F8) and Duchenne muscular dystrophy (DMD)",
      explanation: "F8 (hemophilia A) and DMD (Duchenne muscular dystrophy) are classic X-linked single-gene disorders; males carry one X chromosome (hemizygous XY).",
      examTrap: ""
    },
    {
      id: "q5",
      module: "disorders",
      conceptId: "penetrance-expressivity",
      type: "mcq",
      typeLabel: "Exam Trap MCQ",
      isTrap: true,
      prompt: "Several relatives carry the exact same disease-causing genotype, yet one has mild symptoms while another has severe clinical manifestations. Which term describes this difference in severity?",
      options: [
        "Variable expressivity",
        "Incomplete penetrance",
        "Chromosomal nondisjunction",
        "Wobble base pairing"
      ],
      correctIndex: 0,
      correctDisplay: "Variable expressivity",
      explanation: "Expressivity measures the degree/severity of clinical features among affected individuals sharing a genotype, whereas penetrance measures the proportion of genotype carriers who manifest any phenotype at all.",
      examTrap: "Penetrance vs. Expressivity: Penetrance = all-or-none frequency across carriers; Expressivity = range of severity in affected carriers."
    },
    {
      id: "q6",
      module: "disorders",
      conceptId: "gene-mutations",
      type: "mcq",
      typeLabel: "Exam Trap MCQ",
      isTrap: true,
      prompt: "Why does deleting a single nucleotide inside a coding exon typically cause a much more drastic protein defect than a single-base substitution?",
      options: [
        "A 1-base deletion is not a multiple of 3, causing a frameshift that alters every downstream codon",
        "A 1-base deletion converts the DNA template strand into 5'->3' polarity",
        "Single-base substitutions can never change an amino acid",
        "Deletions automatically produce trisomy 21"
      ],
      correctIndex: 0,
      correctDisplay: "A 1-base deletion is not a multiple of 3, causing a frameshift that alters every downstream codon",
      explanation: "Insertions or deletions not divisible by 3 shift the triplet reading frame (frameshift mutation), altering all downstream codons and often introducing a premature stop codon.",
      examTrap: "Frameshift vs. Point Mutation: A point substitution modifies at most one codon; a non-multiple-of-3 indel shifts the entire reading frame downstream."
    },
    {
      id: "q7",
      module: "disorders",
      conceptId: "numerical-aneuploidy",
      type: "short-answer",
      typeLabel: "Short-Answer Recall",
      isTrap: false,
      prompt: "Write the standard cytogenetic chromosome notation for Turner syndrome (monosomy X) and Klinefelter syndrome (both notations, e.g., 45,X and 47,XXY).",
      acceptedAnswers: ["45,X and 47,XXY", "45,X / 47,XXY", "45,X, 47,XXY", "45,X 47,XXY"],
      validator: function (val) {
        const clean = val.toUpperCase().replace(/\s+/g, "");
        return clean.includes("45,X") && clean.includes("47,XXY");
      },
      correctDisplay: "45,X (Turner syndrome) and 47,XXY (Klinefelter syndrome)",
      explanation: "Nondisjunction of sex chromosomes produces Turner syndrome (45,X — missing one sex chromosome) and Klinefelter syndrome (47,XXY — one extra X chromosome).",
      examTrap: "Remember total chromosome counts: Turner = 45,X (monosomy); Klinefelter = 47,XXY."
    },
    {
      id: "q8",
      module: "disorders",
      conceptId: "structural-rearrangements",
      type: "mcq",
      typeLabel: "Cytogenetics Concept",
      isTrap: false,
      prompt: "A chromosome undergoes two breaks and the intervening segment flips 180 degrees before rejoining the same chromosome. What structural rearrangement occurred?",
      options: [
        "Inversion",
        "Translocation",
        "Duplication",
        "Nondisjunction"
      ],
      correctIndex: 0,
      correctDisplay: "Inversion",
      explanation: "An inversion reverses a segment 180 degrees within the same chromosome. Translocation exchanges segments between non-homologous chromosomes.",
      examTrap: ""
    },
    {
      id: "q9",
      module: "disorders",
      conceptId: "multifactorial-disorders",
      type: "mcq",
      typeLabel: "Classification MCQ",
      isTrap: false,
      prompt: "Which group consists solely of multifactorial disorders driven by multiple genes interacting with environmental factors?",
      options: [
        "Type 2 diabetes, hypertension, congenital heart defects, and some cancers",
        "Sickle cell disease (HBB), cystic fibrosis (CFTR), and PAH deficiency",
        "Down syndrome (Trisomy 21), Edwards syndrome (Trisomy 18), and Patau syndrome (Trisomy 13)",
        "Hemophilia A (F8) and Duchenne muscular dystrophy (DMD)"
      ],
      correctIndex: 0,
      correctDisplay: "Type 2 diabetes, hypertension, congenital heart defects, and some cancers",
      explanation: "Multifactorial disorders reflect polygenic susceptibility plus environmental triggers, unlike single-gene Mendelian or whole-chromosome aneuploidy disorders.",
      examTrap: ""
    },
    {
      id: "q10",
      module: "lab",
      conceptId: "lab-karyotyping",
      type: "lab-scenario",
      typeLabel: "Lab-Selection Scenario",
      isTrap: true,
      prompt: "A newborn presents with clinical features suggestive of Edwards syndrome (Trisomy 18). Which test pairs homologous chromosomes by size, banding pattern, and centromere position during metaphase to confirm whole-chromosome trisomy?",
      options: [
        "Karyotyping",
        "RT-PCR converting mRNA to cDNA",
        "DNA ligase restriction assay",
        "Single-codon DNA sequencing alone"
      ],
      correctIndex: 0,
      correctDisplay: "Karyotyping",
      explanation: "Karyotyping arrests dividing cells in metaphase and organizes homologous pairs by size, banding pattern, and centromere position to detect numerical aneuploidies (T21, T18, T13, 45,X, 47,XXY) and large structural changes.",
      examTrap: "Karyotyping requires dividing cells in metaphase and cannot detect single-nucleotide mutations."
    },
    {
      id: "q11",
      module: "lab",
      conceptId: "lab-fish",
      type: "lab-scenario",
      typeLabel: "Lab-Selection Scenario",
      isTrap: true,
      prompt: "A clinician needs rapid detection of a specific targeted chromosome locus without waiting for cells to divide into metaphase. Which assay uses fluorescent probes and works on interphase nuclei?",
      options: [
        "FISH (Fluorescence In Situ Hybridization)",
        "Conventional metaphase karyotyping",
        "Bacterial plasmid transformation",
        "Spliceosome intron excision"
      ],
      correctIndex: 0,
      correctDisplay: "FISH (Fluorescence In Situ Hybridization)",
      explanation: "FISH hybridizes fluorescent DNA probes directly to complementary sequences in either metaphase chromosomes or non-dividing interphase nuclei.",
      examTrap: "FISH Targeted Limitation: FISH only evaluates the exact locus targeted by the chosen fluorescent probe—it does not provide a genome-wide scan."
    },
    {
      id: "q12",
      module: "lab",
      conceptId: "lab-dna-assays",
      type: "lab-scenario",
      typeLabel: "Lab-Selection Scenario",
      isTrap: false,
      prompt: "A patient has a normal karyotype, but the physician suspects submicroscopic chromosomal copy-number gains or losses across the genome. Which molecular cytogenetic assay is best suited?",
      options: [
        "Chromosomal microarray (CMA)",
        "RT-PCR for cDNA synthesis",
        "Restriction enzyme blunt-end digestion",
        "Metaphase G-band karyotyping repeat"
      ],
      correctIndex: 0,
      correctDisplay: "Chromosomal microarray (CMA)",
      explanation: "Chromosomal microarray detects genome-wide copy-number gains (duplications) and losses (deletions) that fall below the resolution of light-microscopy karyotyping.",
      examTrap: ""
    },
    {
      id: "q13",
      module: "lab",
      conceptId: "lab-rna-assays",
      type: "lab-scenario",
      typeLabel: "Lab-Selection Scenario",
      isTrap: false,
      prompt: "A lab technologist wants to convert patient mRNA into complementary DNA (cDNA) and then quantify transcript abundance in real time. Which workflow matches this goal?",
      options: [
        "RT-PCR (for cDNA synthesis) coupled with qPCR (for real-time quantification)",
        "Karyotyping followed by metaphase arrest",
        "Blunt-end plasmid ligation without reverse transcription",
        "FISH on genomic DNA without RNA extraction"
      ],
      correctIndex: 0,
      correctDisplay: "RT-PCR (for cDNA synthesis) coupled with qPCR (for real-time quantification)",
      explanation: "RT-PCR uses reverse transcriptase to generate cDNA from RNA; qPCR quantifies target amplification in real time. RNA sequencing can additionally profile transcriptome splicing.",
      examTrap: ""
    },
    {
      id: "q14",
      module: "lab",
      conceptId: "lab-qa-controls",
      type: "lab-scenario",
      typeLabel: "Lab QA Scenario",
      isTrap: true,
      prompt: "During a diagnostic PCR run for CFTR, the patient sample amplifies, the positive control amplifies, and the negative (no-template) control ALSO shows a positive amplification curve. What should the MedTech do?",
      options: [
        "Reject/invalidate the run due to suspected reagent or workspace contamination and repeat with fresh controls",
        "Report the patient result as positive because the positive control worked",
        "Report the patient result as negative to be conservative",
        "Re-score the run as an autosomal dominant inheritance pattern"
      ],
      correctIndex: 0,
      correctDisplay: "Reject/invalidate the run due to suspected reagent or workspace contamination and repeat with fresh controls",
      explanation: "Quality assurance requires negative/no-template controls to remain negative. Amplification in a negative control signals contamination and invalidates patient reporting.",
      examTrap: "Never release patient results from a run with failed negative controls, even if the positive control passed."
    },
    {
      id: "q15",
      module: "rdna",
      conceptId: "ge-vs-rdna",
      type: "mcq",
      typeLabel: "Exam Trap MCQ",
      isTrap: true,
      prompt: "How does recombinant DNA (rDNA) technology differ from the broader term 'genetic engineering'?",
      options: [
        "Genetic engineering is the broad deliberate modification of DNA, whereas rDNA specifically joins DNA from different sources",
        "rDNA only applies to human karyotyping, whereas genetic engineering only applies to ribosomes",
        "Genetic engineering uses DNA ligase, whereas rDNA cannot use restriction enzymes",
        "They refer exclusively to eukaryotic mRNA 5' capping"
      ],
      correctIndex: 0,
      correctDisplay: "Genetic engineering is the broad deliberate modification of DNA, whereas rDNA specifically joins DNA from different sources",
      explanation: "Genetic engineering encompasses deliberate genetic modification broadly; recombinant DNA technology is the specific method of combining DNA segments from distinct sources (e.g., human gene + plasmid).",
      examTrap: "Genetic Engineering vs. rDNA: rDNA is a specific DNA-joining methodology inside the broader field of genetic engineering."
    },
    {
      id: "q16",
      module: "rdna",
      conceptId: "rdna-enzymes",
      type: "mcq",
      typeLabel: "rDNA Enzymology",
      isTrap: true,
      prompt: "In recombinant DNA cloning, what are the distinct roles of restriction enzymes ('molecular scissors') and DNA ligase?",
      options: [
        "Restriction enzymes cut DNA at specific sequences (producing sticky or blunt ends); DNA ligase covalently seals the DNA backbones together",
        "DNA ligase cuts sticky ends; restriction enzymes covalently join plasmids to host chromosomes",
        "Restriction enzymes synthesize 5'->3' mRNA; DNA ligase translates codons at the ribosome",
        "Both enzymes cut DNA indiscriminately without forming covalent bonds"
      ],
      correctIndex: 0,
      correctDisplay: "Restriction enzymes cut DNA at specific sequences (producing sticky or blunt ends); DNA ligase covalently seals the DNA backbones together",
      explanation: "Restriction enzymes cleave DNA at recognition sites creating staggered sticky ends or flush blunt ends; DNA ligase forms phosphodiester bonds to permanently join the insert and vector.",
      examTrap: "Sticky ends only base-pair weakly via hydrogen bonds—DNA ligase is mandatory to seal the sugar-phosphate backbone."
    },
    {
      id: "q17",
      module: "rdna",
      conceptId: "plasmid-vs-vector",
      type: "mcq",
      typeLabel: "Exam Trap MCQ",
      isTrap: true,
      prompt: "Which statement accurately distinguishes a plasmid from a vector in recombinant DNA technology?",
      options: [
        "A plasmid is a small circular bacterial DNA molecule; a vector is any carrier DNA vehicle used to deliver foreign DNA into a host cell (plasmids are commonly used as vectors)",
        "A vector is an enzyme that cuts DNA, while a plasmid is a ribosomal subunit",
        "Plasmids exist only in human nuclei, whereas vectors exist only in ribosomes",
        "Vectors can never carry selectable markers, whereas plasmids lack DNA"
      ],
      correctIndex: 0,
      correctDisplay: "A plasmid is a small circular bacterial DNA molecule; a vector is any carrier DNA vehicle used to deliver foreign DNA into a host cell",
      explanation: "Plasmid describes the circular extrachromosomal DNA structure; vector describes the functional role of carrying recombinant DNA into a host cell for transformation, selection, and expression.",
      examTrap: "Plasmid vs. Vector: Plasmid = structural circular DNA; Vector = functional delivery vehicle."
    },
    {
      id: "q18",
      module: "rdna",
      conceptId: "rdna-5steps",
      type: "short-answer",
      typeLabel: "Workflow Ordering",
      isTrap: false,
      prompt: "Name the 5 ordered steps of the recombinant DNA workflow (gene identification, DNA cutting, DNA joining, transformation, selection & expression).",
      acceptedAnswers: ["gene identification, DNA cutting, DNA joining, transformation, selection and expression"],
      validator: function (val) {
        const s = val.toLowerCase();
        const i1 = s.indexOf("ident");
        const i2 = s.indexOf("cut");
        const i3 = s.indexOf("join");
        const i4 = s.indexOf("transform");
        const i5 = s.indexOf("select");
        return i1 >= 0 && i2 > i1 && i3 > i2 && i4 > i3 && i5 > i4;
      },
      correctDisplay: "1. Gene identification -> 2. DNA cutting -> 3. DNA joining -> 4. Transformation -> 5. Selection & expression",
      explanation: "The 5-step rDNA workflow moves sequentially: (1) Gene identification, (2) DNA cutting with restriction enzymes, (3) DNA joining with DNA ligase, (4) Transformation into host cells, and (5) Selection & expression.",
      examTrap: ""
    },
    {
      id: "q19",
      module: "rdna",
      conceptId: "rdna-applications",
      type: "mcq",
      typeLabel: "Medical Applications",
      isTrap: false,
      prompt: "Which set lists the four medical applications of recombinant DNA technology covered in our Cytogenetics module?",
      options: [
        "Human insulin, human growth hormone, recombinant clotting factors, and recombinant vaccine antigens",
        "Metaphase karyotyping, FISH probes, amniocentesis needles, and G-banding dye",
        "Ribosomal A/P/E sites, 5' 7-methylguanosine caps, introns, and poly-A tails",
        "Trisomy 21, Trisomy 18, Trisomy 13, and Turner syndrome"
      ],
      correctIndex: 0,
      correctDisplay: "Human insulin, human growth hormone, recombinant clotting factors, and recombinant vaccine antigens",
      explanation: "Recombinant DNA technology produces therapeutic human insulin, human growth hormone, recombinant clotting factors, and recombinant vaccine antigens.",
      examTrap: ""
    },
    {
      id: "q20",
      module: "rdna",
      conceptId: "rdna-safety-ethics",
      type: "mcq",
      typeLabel: "Limitations & Safety",
      isTrap: true,
      prompt: "Why is an unprocessed human genomic gene containing introns difficult to express directly in a bacterial host cell?",
      options: [
        "Bacterial hosts lack eukaryotic spliceosomes to excise introns from pre-mRNA",
        "Bacteria cannot perform translation because they lack ribosomes",
        "Bacterial plasmids cannot be cut by restriction enzymes",
        "Human DNA uses uracil instead of thymine"
      ],
      correctIndex: 0,
      correctDisplay: "Bacterial hosts lack eukaryotic spliceosomes to excise introns from pre-mRNA",
      explanation: "A key limitation of bacterial rDNA expression systems is the absence of eukaryotic intron splicing and certain post-translational processing pathways, alongside biosafety and ethical containment considerations.",
      examTrap: "Remember rDNA host limitations: prokaryotes lack spliceosomes, so intron-containing genomic DNA fails to yield the correct mature protein in bacteria."
    },
    {
      id: "q21",
      module: "txtl",
      conceptId: "tx-strands-direction",
      type: "sequence",
      typeLabel: "Sequence & Directionality",
      isTrap: true,
      prompt: "Given the lecture DNA template strand 3'-TAC GGA CTT ACT-5', what is the exact synthesized mRNA transcript (including 5'/3' polarity)?",
      acceptedAnswers: ["5'-AUG CCU GAA UGA-3'", "5'-AUGCCUGAAUGA-3'", "AUG CCU GAA UGA", "AUGCCUGAAUGA"],
      validator: function (val) {
        const cleaned = val.toUpperCase().replace(/5'|3'|-|\s+|->|→/g, "");
        if (cleaned !== "AUGCCUGAAUGA") return false;
        if (val.includes("3'") && val.includes("5'")) {
          return val.indexOf("5'") < val.indexOf("3'");
        }
        return true;
      },
      correctDisplay: "5'-AUG CCU GAA UGA-3'",
      explanation: "Reading the 3'-TAC GGA CTT ACT-5' template strand 3'->5' with A->U, T->A, C->G, G->C yields 5'-AUG CCU GAA UGA-3'.",
      examTrap: "Template vs. Coding Direction: RNA synthesis is ALWAYS 5'->3' antiparallel to the 3'->5' template strand."
    },
    {
      id: "q22",
      module: "txtl",
      conceptId: "tx-strands-direction",
      type: "sequence",
      typeLabel: "Sequence & Directionality",
      isTrap: true,
      prompt: "A DNA CODING strand reads 5'-ATG CCT GAA TGA-3'. What is the matching 5'->3' mRNA sequence?",
      options: [
        "5'-AUG CCU GAA UGA-3' (same sequence & polarity as coding strand, with T replaced by U)",
        "5'-UAC GGA CUU ACU-3' (complement of the coding strand)",
        "3'-AUG CCU GAA UGA-5'",
        "5'-AGT TCA GGT CAT-3'"
      ],
      correctIndex: 0,
      correctDisplay: "5'-AUG CCU GAA UGA-3'",
      explanation: "Because the 5'->3' coding strand is complementary to the 3'->5' template strand, mRNA has the exact same 5'->3' sequence as the coding strand with U replacing T.",
      examTrap: "Never complement the coding strand! Only the template strand (3'->5') is complemented during transcription."
    },
    {
      id: "q23",
      module: "txtl",
      conceptId: "tx-stages-prok-euk",
      type: "mcq",
      typeLabel: "Prokaryote vs. Eukaryote",
      isTrap: true,
      prompt: "Which feature distinguishes transcription and translation in prokaryotes from eukaryotes?",
      options: [
        "In prokaryotes, transcription and translation are coupled in the cytoplasm; in eukaryotes, nuclear transcription and pre-mRNA processing precede cytoplasmic translation",
        "Prokaryotes splice out introns with a nuclear spliceosome before translation",
        "Eukaryotes synthesize mRNA in the 3'->5' direction while prokaryotes synthesize 5'->3'",
        "Prokaryotes add a 5' 7-methylguanosine cap and 3' poly-A tail"
      ],
      correctIndex: 0,
      correctDisplay: "In prokaryotes, transcription and translation are coupled in the cytoplasm; in eukaryotes, nuclear transcription and pre-mRNA processing precede cytoplasmic translation",
      explanation: "Prokaryotes lack a nuclear envelope, allowing ribosomes to translate mRNA while transcription is still occurring. Eukaryotes separate nuclear transcription/capping/splicing/polyadenylation from cytoplasmic translation.",
      examTrap: ""
    },
    {
      id: "q24",
      module: "txtl",
      conceptId: "tx-splicing",
      type: "mcq",
      typeLabel: "RNA Processing MCQ",
      isTrap: false,
      prompt: "Which set of modifications converts eukaryotic pre-mRNA into mature mRNA ready for translation, and how can one gene yield multiple protein isoforms?",
      options: [
        "5' 7-methylguanosine cap, 3' poly-A tail, spliceosome removal of introns (joining exons), plus alternative splicing for multiple isoforms",
        "DNA ligase joining of sticky ends and plasmid transformation",
        "3' 7-methylguanosine cap, 5' poly-A tail, and removal of exons",
        "Reverse transcription into cDNA inside the ribosome A site"
      ],
      correctIndex: 0,
      correctDisplay: "5' 7-methylguanosine cap, 3' poly-A tail, spliceosome removal of introns (joining exons), plus alternative splicing",
      explanation: "Eukaryotic pre-mRNA receives a 5' 7-methylguanosine cap, a 3' poly-A tail, and spliceosome-mediated intron excision/exon joining. Alternative splicing joins different exon sets to produce distinct protein isoforms.",
      examTrap: ""
    },
    {
      id: "q25",
      module: "txtl",
      conceptId: "genetic-code",
      type: "short-answer",
      typeLabel: "Short-Answer Recall",
      isTrap: true,
      prompt: "Out of the 64 genetic code codons, how many encode amino acids, what is the start codon (and its amino acid), and what are the 3 stop codons?",
      acceptedAnswers: ["61 amino acids, AUG methionine, UAA UAG UGA"],
      validator: function (val) {
        const u = val.toUpperCase();
        return u.includes("61") && u.includes("AUG") && u.includes("METHIONINE") && u.includes("UAA") && u.includes("UAG") && u.includes("UGA");
      },
      correctDisplay: "61 sense codons (amino acids); Start: AUG (Methionine); 3 Stop codons: UAA, UAG, UGA",
      explanation: "The 64-codon table comprises 61 codons specifying amino acids (beginning with AUG = Methionine) and 3 stop codons (UAA, UAG, UGA) that terminate translation without adding an amino acid.",
      examTrap: "61 (not 64) codons specify amino acids because UAA, UAG, and UGA are stop signals."
    },
    {
      id: "q26",
      module: "txtl",
      conceptId: "trna-wobble",
      type: "sequence",
      typeLabel: "Sequence & Directionality",
      isTrap: true,
      prompt: "For the mRNA start codon 5'-AUG-3', what is the antiparallel tRNA anticodon (write with 3'/5' polarity)?",
      acceptedAnswers: ["3'-UAC-5'", "3'-UAC-5", "3'UAC5'", "UAC"],
      validator: function (val) {
        const s = val.toUpperCase().replace(/\s+/g, "");
        if (s === "3'-UAC-5'" || s === "3'UAC5'" || s === "3-UAC-5") return true;
        return s.replace(/3'|5'|-/g, "") === "UAC" && s.indexOf("3'") < s.indexOf("5'");
      },
      correctDisplay: "3'-UAC-5'",
      explanation: "Codon–anticodon pairing is antiparallel: mRNA 5'-AUG-3' pairs base-for-base with tRNA anticodon 3'-UAC-5'. At the 3rd codon position, wobble base pairing provides flexibility.",
      examTrap: "Polarity trap: Writing 5'-UAC-3' reverses the antiparallel direction; the anticodon reads 3'-UAC-5' against 5'-AUG-3'."
    },
    {
      id: "q27",
      module: "txtl",
      conceptId: "tl-ribosome",
      type: "mcq",
      typeLabel: "Ribosome Mechanics",
      isTrap: false,
      prompt: "During translation elongation, what is the correct functional match for the ribosomal A, P, and E sites?",
      options: [
        "A = incoming aminoacyl-tRNA; P = peptidyl-tRNA holding the growing chain; E = exit site for uncharged tRNA",
        "A = anticodon synthesis; P = poly-A tailing; E = exon splicing",
        "A = exit site; P = incoming aminoacyl-tRNA; E = elongation stop site",
        "A = small subunit DNA binding; P = plasmid replication; E = enzyme cleavage"
      ],
      correctIndex: 0,
      correctDisplay: "A = incoming aminoacyl-tRNA; P = peptidyl-tRNA holding the growing chain; E = exit site for uncharged tRNA",
      explanation: "The small subunit aligns mRNA and tRNA while the large subunit forms peptide bonds across A (aminoacyl), P (peptidyl), and E (exit) sites.",
      examTrap: ""
    },
    {
      id: "q28",
      module: "txtl",
      conceptId: "protein-structure",
      type: "mcq",
      typeLabel: "Protein Folding",
      isTrap: false,
      prompt: "Which level of protein structure represents the assembly of multiple folded polypeptide subunits into one functional complex?",
      options: [
        "Quaternary structure",
        "Primary structure",
        "Secondary structure",
        "Tertiary structure"
      ],
      correctIndex: 0,
      correctDisplay: "Quaternary structure",
      explanation: "Primary = linear amino acid sequence; Secondary = local backbone H-bonded folding; Tertiary = 3D fold of one polypeptide; Quaternary = multi-subunit assembly.",
      examTrap: ""
    },
    {
      id: "q29",
      module: "txtl",
      conceptId: "clinical-hbb",
      type: "mcq",
      typeLabel: "Clinical Case MCQ",
      isTrap: true,
      prompt: "How do the molecular defects in sickle cell disease and beta-thalassemia differ even though both affect the HBB gene?",
      options: [
        "Sickle cell disease substitutes amino acid 6 (glutamic acid -> valine, forming HbS); beta-thalassemia commonly involves HBB splice-site variants that disrupt normal mRNA splicing",
        "Sickle cell disease is caused by Trisomy 18, whereas beta-thalassemia is caused by 45,X",
        "Sickle cell disease is a splice-site defect, whereas beta-thalassemia is an X-linked F8 deficiency",
        "Beta-thalassemia alters HBB amino acid 6 from valine to methionine"
      ],
      correctIndex: 0,
      correctDisplay: "Sickle cell disease: HBB codon 6 Glu -> Val (HbS); Beta-thalassemia: HBB splice-site variants disrupting splicing",
      explanation: "Both disorders involve HBB: sickle cell disease is a specific missense substitution at amino acid 6 (Glu -> Val producing HbS), whereas beta-thalassemia illustrates splice-site variants impairing pre-mRNA splicing.",
      examTrap: "Same gene (HBB), different Central Dogma mechanism: missense coding change vs. pre-mRNA splice-site defect."
    },
    {
      id: "q30",
      module: "txtl",
      conceptId: "trna-wobble",
      type: "sequence",
      typeLabel: "Translation Count",
      isTrap: true,
      prompt: "For the lecture mRNA 5'-AUG CCU GAA UGA-3', how many amino acids are incorporated into the polypeptide before translation terminates?",
      options: [
        "3 amino acids (Met - Pro - Glu); UGA is a stop codon and adds no amino acid",
        "4 amino acids because there are 4 triplet codons",
        "12 amino acids, one per nucleotide",
        "2 amino acids because AUG is never translated"
      ],
      correctIndex: 0,
      correctDisplay: "3 amino acids (Met - Pro - Glu); UGA is a stop codon",
      explanation: "AUG (Methionine), CCU (Proline), and GAA (Glutamic acid) encode 3 amino acids; the fourth triplet, UGA, is a stop codon that terminates translation without adding an amino acid.",
      examTrap: "Stop codons (UAA, UAG, UGA) terminate translation and do NOT count as an amino acid."
    }
  ];

  const MIND_MAP_TREE = {
    id: "root",
    title: "BS MedTech Cytogenetics",
    subtitle: "Core Curriculum Concept Tree",
    branches: MODULES_META.map((mod) => ({
      id: mod.id,
      title: mod.label,
      shortLabel: mod.shortLabel,
      color: mod.color,
      leaves: STUDY_CARDS.filter((c) => c.module === mod.id)
    }))
  };

  Cytogen.Data = {
    STUDY_CARDS,
    MODULES_META,
    CODON_TABLE,
    STOP_CODONS,
    QUIZ_BANK,
    MIND_MAP_TREE
  };
})(window);
