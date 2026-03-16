//POST-ASTROLOGY
//Yutong Du
//15.3.2025

// Project Description:
// This project visualises semantic relationships between texts as a constellation
// of stars. A transformer embedding model converts text into vector space and UMAP
// maps the data into a 2D layout. When a user enters a concept, the system searches
// for the most similar texts and highlights them as a constellation while generating
// an ambient soundscape based on similarity values.

//Instructions: Type a sign, belief, or concept into the text box and press "Interpret".
//The system searches the dataset and highlights related texts as a constellation of stars.
//Hover over a star to reveal the corresponding text, and listen to the generated soundscape.

//Acknowledgment: p5.js Reference. https://p5js.org/
//Acknowledgment: p5.sound Library. https://p5js.org/reference/#/libraries/p5.sound
//Acknowledgment: Transformers.js Documentation. https://huggingface.co/docs/transformers.js
//Acknowledgment: HuggingFace ONNX embedding model. https://huggingface.co/onnx-community/embeddinggemma-300m-ONNX
//Acknowledgment: UMAP-js Library. https://github.com/PAIR-code/umap-js
//Acknowledgment: Rebecca Aston, Workshops in Creative Coding 2 (course materials)

/*jshint esversion: 11 */

// random seed used for consistent star behaviour
let starSeed = 12345;

// audio
let audioReady = false;
let droneOsc, supportOsc, starOsc;
let droneEnv, starEnv;
let reverb;

// transformers
let autoTokenizer, autoModel, matmul;
let loaded = false;

// data storage
let lines = [];
let points = [];
let corpusEmbeddings = [];

let inputField, button;
let hoverText = "";

let topK = 10;
let topIndices = [];

// load data
// preload loads the text dataset before the sketch starts
function preload() {
  lines = loadStrings("words.txt");
}

function setup() {
  createCanvas(600, 600);
  textSize(12);
  randomSeed(starSeed);
  noiseSeed(starSeed);

  inputField = createElement("textarea");
  inputField.style("width", width - 6 + "px");
  inputField.attribute("placeholder", "Enter a sign, belief, or concept...");

  button = createButton("Interpret");
  button.style("display", "block");
  button.attribute("disabled", true);
  button.mousePressed(onSearchPressed);

  // --- Post-Astrology audio system ---
  droneOsc = new p5.Oscillator("sine");
  supportOsc = new p5.Oscillator("triangle");
  starOsc = new p5.Oscillator("sine");

  droneEnv = new p5.Envelope();
  starEnv = new p5.Envelope();

  // slow deep tone
  droneEnv.setADSR(0.05, 0.5, 0.3, 3.5);
  droneEnv.setRange(0.35, 0);

  // lighter star tones
  starEnv.setADSR(0.01, 0.2, 0.1, 1.2);
  starEnv.setRange(0.25, 0);

  droneOsc.start(); supportOsc.start(); starOsc.start();
  droneOsc.amp(0); supportOsc.amp(0); starOsc.amp(0);

  reverb = new p5.Reverb();
  reverb.process(droneOsc, 8, 0.8);
  reverb.process(supportOsc, 6, 0.7);
  reverb.process(starOsc, 6, 0.75);

  loadTransformers();
}

// user research
async function onSearchPressed() {
  // browser audio must be unlocked by user interaction
  if (!audioReady) {
    await userStartAudio();
    audioReady = true;

    // short sound confirms audio activation
    starOsc.freq(midiToFreq(48));
    starEnv.play(starOsc);
  }

  await runSearch();
  playPostAstrologySound();
}

// draw loop
function draw() {
  drawNightBackground();
  
// show loading message while model loads
  if (!loaded) {
    fill(255);
    textAlign(LEFT, TOP);
    text("Loading…", 12, 10);
    return;
  }

  drawConstellation();

  if (hoverText) {
    fill(255, 220);
    textAlign(CENTER, CENTER);
    text(hoverText, mouseX, mouseY - 14);
  }
}

// semantic search

// converts text into embeddings and calculates similarity
async function runSearch() {
  if (!autoModel) return;

  const query = inputField.value().trim();
  if (!query) return;

  const prefixes = {
    query: "task: search result | query: ",
    line: "title: none | text: ",
  };

  const allTexts = [prefixes.query + query, ...lines.map(s => prefixes.line + s)];

  const inputs = await autoTokenizer(allTexts, { padding: true, truncation: true });
  const output = await autoModel(inputs);

  const allEmbeddings = output.sentence_embedding;

  // similarity matrix
  const scores = await matmul(allEmbeddings, allEmbeddings.transpose(1, 0));
  const similarities = scores.tolist()[0].slice(1);

  // store similarity values
  for (let i = 0; i < points.length; i++) {
    points[i].similarity = similarities[i];
  }

  // select most similar texts
  topIndices = similarities
    .map((s, i) => ({ s, i }))
    .sort((a, b) => b.s - a.s)
    .slice(0, topK)
    .map(obj => obj.i);
}


// draw constellation
function drawConstellation() {
  hoverText = "";
  const t = frameCount * 0.02;

  // background stars
  for (let i = 0; i < points.length; i++) {
    if (topIndices.includes(i)) continue;

    const p = points[i];
    const tw = noise(p.x * 0.01, p.y * 0.01, t);

    drawStar(p.x, p.y, 3, tw, 0.2);

    if (dist(mouseX, mouseY, p.x, p.y) < 10) hoverText = p.text;
  }

  drawConstellationLines();

  // draw highlighted stars
  for (let k = 0; k < topIndices.length; k++) {
    const i = topIndices[k];
    const p = points[i];

    const tw = noise(p.x * 0.01, p.y * 0.01, t);
    const size = 10 + 3 * sin(frameCount * 0.05 + i);

    drawStar(p.x, p.y, size, tw, 1.2);

    if (dist(mouseX, mouseY, p.x, p.y) < 16) hoverText = p.text;
  }
}

// connect top results as constellation lines
function drawConstellationLines() {
  if (topIndices.length < 2) return;

  blendMode(ADD);
  stroke(200, 220, 255, 90);
  strokeWeight(1.2);

  for (let i = 0; i < topIndices.length - 1; i++) {
    const a = points[topIndices[i]];
    const b = points[topIndices[i + 1]];
    line(a.x, a.y, b.x, b.y);
  }

  blendMode(BLEND);
  noStroke();
}

// star drawing

// draws glowing star shapes
function drawStar(x, y, baseSize, twinkle, glowStrength) {
  blendMode(ADD);
  noStroke();

  const coreA = 150 + 90 * twinkle;
  fill(255, coreA);
  circle(x, y, baseSize);

  for (let i = 1; i <= 4; i++) {
    const r = baseSize + i * baseSize * 1.15;
    const a = (55 / i) * glowStrength * (0.6 + 0.7 * twinkle);
    fill(200, 220, 255, a);
    circle(x, y, r);
  }

  blendMode(BLEND);
}

// BACKGROUND
// generates a night sky gradient and distant stars
function drawNightBackground() {
  for (let y = 0; y < height; y++) {
    let inter = map(y, 0, height, 0, 1);
    let c = lerpColor(color(2, 4, 12), color(8, 12, 28), inter);
    stroke(c);
    line(0, y, width, y);
  }

  noStroke();
  for (let i = 0; i < 80; i++) {
    fill(200, 220, 255, random(5, 20));
    circle(random(width), random(height), random(1, 2));
  }
}

// NORMALIZE POINTS
// scales UMAP coordinates to canvas space
function normalizePoints() {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;

  for (let p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  for (let p of points) {
    p.x = map(p.x, minX, maxX, 60, width - 60);
    p.y = map(p.y, minY, maxY, 80, height - 60);
  }
}

// SOUND GENERATION
// converts semantic similarity into layered ambient tones
function playPostAstrologySound() {
  if (!audioReady || topIndices.length === 0) return;

  const top1 = points[topIndices[0]].similarity;
  const top2 = topIndices[1] ? points[topIndices[1]].similarity : top1;

   // deep drone tones
  const droneMidi = map(top1, 0, 1, 32, 44);
  const supportMidi = map(top2, 0, 1, 36, 52);

  droneOsc.freq(midiToFreq(droneMidi));
  supportOsc.freq(midiToFreq(supportMidi));

  droneEnv.play(droneOsc);
  droneEnv.play(supportOsc);

  // higher star tones
  const starCount = min(6, topIndices.length);

  for (let i = 2; i < starCount; i++) {
    const s = points[topIndices[i]].similarity;
    const midi = map(s, 0, 1, 60, 78);

    setTimeout(() => {
      starOsc.freq(midiToFreq(midi));
      starEnv.play(starOsc);
    }, i * 180);
  }
}

// LOAD TRANSFORMERS + UMAP
async function loadTransformers() {
  const transformers = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers");

  autoTokenizer = await transformers.AutoTokenizer.from_pretrained("onnx-community/embeddinggemma-300m-ONNX");
  autoModel = await transformers.AutoModel.from_pretrained(
    "onnx-community/embeddinggemma-300m-ONNX",
    { device: "webgpu", dtype: "fp32" }
  );

  matmul = transformers.matmul;

  await computeCorpusUMAP();

  loaded = true;
  button.removeAttribute("disabled");
}

// UMAP projection
async function computeCorpusUMAP() {
  const prefixes = { line: "title: none | text: " };
  const formatted = lines.map(s => prefixes.line + s);

  const inputs = await autoTokenizer(formatted, { padding: true, truncation: true });
  const output = await autoModel(inputs);

  corpusEmbeddings = output.sentence_embedding.tolist();

  const umap = new UMAP.UMAP({ nComponents: 2, nNeighbors: 10, minDist: 0.1 });
  const embedding2D = umap.fit(corpusEmbeddings);

  points = [];
  for (let i = 0; i < lines.length; i++) {
    points.push({
      x: embedding2D[i][0],
      y: embedding2D[i][1],
      similarity: 0,
      text: lines[i],
    });
  }

  normalizePoints();
}