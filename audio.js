/*
  Audio mechanic:
  Uses either a built-in music file or browser microphone input to add
  sound-driven ripple and lily movement overlays on top of the base pond.
  This file does not create a canvas and does not define setup() or draw().
*/

const BUILT_IN_AUDIO_PATH = "music/朱婧汐Akini Jing - Peacock Feather Fatality 孔雀翎.mp3";

let audioState = {
  mode: "none",
  mic: null,
  soundFile: null,
  fft: null,
  audioLevel: 0,
  bassEnergy: 0,
  trebleEnergy: 0,
  ripples: [],
  threshold: 0.06,
  cooldownFrames: 10,
  lastTriggerFrame: -999,
  isMicStarted: false,
  isFileLoaded: false,
  isFilePlaying: false,
  controls: null,
  statusLabel: null,
  loadError: null,
  lilyMotion: 0,
  bassMotion: 0,
  trebleMotion: 0
};

const AUDIO_LILY_OVERLAY_POINTS = [
  [0.12, 0.36, 0.9],
  [0.19, 0.42, 0.7],
  [0.25, 0.41, 0.85],
  [0.39, 0.24, 0.65],
  [0.59, 0.29, 0.72],
  [0.69, 0.3, 0.68],
  [0.61, 0.7, 0.75],
  [0.73, 0.69, 0.82],
  [0.85, 0.83, 0.95]
];

function preloadAudioMechanic() {
  audioState.soundFile = loadSound(
    BUILT_IN_AUDIO_PATH,
    function () {
      audioState.isFileLoaded = true;
      audioState.loadError = null;
    },
    function (error) {
      audioState.isFileLoaded = false;
      audioState.loadError = error;
      console.warn(
        "Built-in audio could not load. If the path with spaces/Chinese characters is the issue, rename the file to music/peacock-feather-fatality.mp3 and update BUILT_IN_AUDIO_PATH.",
        error
      );
    }
  );
}

function setupAudioMechanic() {
  audioState.mic = new p5.AudioIn();
  audioState.fft = new p5.FFT(0.86, 256);

  if (audioState.soundFile && audioFileReady()) {
    audioState.soundFile.setVolume(0.72);
  }

  createAudioControls();
  updateAudioControls();
}

function updateAudioMechanic() {
  updateAudioAnalysis();
  maybeTriggerAudioRipple();
  updateAudioRipples();
  updateAudioLilyMovement();

  if (typeof pondState !== "undefined") {
    pondState.audioLevel = audioState.audioLevel;
    pondState.audioEnabled = audioState.mode !== "none";
  }
}

function drawAudioLayer() {
  drawAudioRipples();
  drawAudioLilyMovementLayer();
}

function startBuiltInAudio() {
  if (!audioState.soundFile || !audioFileReady()) {
    audioState.loadError = audioState.loadError || "Audio file is not loaded yet.";
    updateAudioControls();
    console.warn(
      "Built-in audio is unavailable. Current path:",
      BUILT_IN_AUDIO_PATH,
      "If the filename causes loading issues, rename it to music/peacock-feather-fatality.mp3."
    );
    return;
  }

  userStartAudio();

  if (audioState.mic && audioState.isMicStarted) {
    audioState.mic.stop();
    audioState.isMicStarted = false;
  }

  audioState.mode = "file";
  audioState.fft.setInput(audioState.soundFile);

  if (!audioState.soundFile.isPlaying()) {
    audioState.soundFile.loop();
  }

  audioState.isFilePlaying = true;
  updateAudioControls();
}

function pauseBuiltInAudio() {
  if (audioState.soundFile && audioState.soundFile.isPlaying()) {
    audioState.soundFile.pause();
  }

  audioState.isFilePlaying = false;

  if (audioState.mode === "file") {
    audioState.mode = "none";
  }

  updateAudioControls();
}

function startMicrophoneInput() {
  userStartAudio();
  pauseBuiltInAudio();

  if (!audioState.mic) {
    audioState.mic = new p5.AudioIn();
  }

  audioState.mic.start(
    function () {
      audioState.isMicStarted = true;
      audioState.mode = "mic";
      audioState.fft.setInput(audioState.mic);
      updateAudioControls();
    },
    function (error) {
      audioState.isMicStarted = false;
      audioState.mode = "none";
      console.warn("Microphone input could not start. Browser permission may be blocked.", error);
      updateAudioControls();
    }
  );
}

function createAudioRipple(x, y, level, bass, treble) {
  const safeLevel = constrain(level, 0, 1);
  const safeBass = constrain(bass, 0, 1);
  const safeTreble = constrain(treble, 0, 1);
  const rippleColor = lerpColor(color(188, 215, 255), color(255, 232, 184), safeBass);

  audioState.ripples.push({
    x: x,
    y: y,
    radius: 8 + safeLevel * 16,
    maxRadius: 70 + safeLevel * 260 + safeBass * 100,
    speed: 0.7 + safeLevel * 2.2 + safeTreble * 1.4 - safeBass * 0.25,
    alpha: 50 + safeLevel * 150,
    strokeWeight: 0.9 + safeLevel * 4.5 + safeBass * 3 - safeTreble * 0.8,
    colour: {
      r: red(rippleColor),
      g: green(rippleColor),
      b: blue(rippleColor)
    }
  });
}

function updateAudioRipples() {
  for (let i = audioState.ripples.length - 1; i >= 0; i--) {
    const ripple = audioState.ripples[i];
    ripple.radius += ripple.speed;
    ripple.alpha -= 1.35 + ripple.radius / ripple.maxRadius;

    if (ripple.alpha <= 0 || ripple.radius > ripple.maxRadius) {
      audioState.ripples.splice(i, 1);
    }
  }
}

function drawAudioRipples() {
  push();
  noFill();
  blendMode(SCREEN);

  for (let ripple of audioState.ripples) {
    stroke(ripple.colour.r, ripple.colour.g, ripple.colour.b, ripple.alpha);
    strokeWeight(max(0.7, ripple.strokeWeight));
    ellipse(ripple.x, ripple.y, ripple.radius * 2, ripple.radius * 0.78);

    stroke(ripple.colour.r, ripple.colour.g, ripple.colour.b, ripple.alpha * 0.38);
    strokeWeight(max(0.4, ripple.strokeWeight * 0.45));
    ellipse(ripple.x, ripple.y, ripple.radius * 2.45, ripple.radius * 0.95);
  }

  blendMode(BLEND);
  pop();
}

function updateAudioLilyMovement() {
  const targetMotion = constrain(audioState.audioLevel * 4.5, 0, 1);
  audioState.lilyMotion = lerp(audioState.lilyMotion, targetMotion, 0.14);
  audioState.bassMotion = lerp(audioState.bassMotion, audioState.bassEnergy, 0.1);
  audioState.trebleMotion = lerp(audioState.trebleMotion, audioState.trebleEnergy, 0.18);
}

function drawAudioLilyMovementLayer() {
  if (audioState.lilyMotion < 0.01) {
    return;
  }

  const artBox = getAudioArtBox();
  const slowAmp = artBox.w * (0.002 + audioState.bassMotion * 0.012) * audioState.lilyMotion;
  const fastAmp = artBox.w * audioState.trebleMotion * 0.006 * audioState.lilyMotion;
  const highlightAlpha = 14 + audioState.lilyMotion * 42;
  const shadowAlpha = 10 + audioState.bassMotion * 28;

  push();
  noFill();

  for (let i = 0; i < AUDIO_LILY_OVERLAY_POINTS.length; i++) {
    const point = AUDIO_LILY_OVERLAY_POINTS[i];
    const baseX = artBox.x + artBox.w * point[0];
    const baseY = artBox.y + artBox.h * point[1];
    const size = artBox.w * 0.055 * point[2];
    const slow = sin(frameCount * (0.018 + audioState.bassMotion * 0.018) + i * 1.7);
    const fast = sin(frameCount * (0.09 + audioState.trebleMotion * 0.16) + i * 2.3);
    const dx = slow * slowAmp + fast * fastAmp;
    const dy = cos(frameCount * 0.02 + i) * slowAmp * 0.45;
    const rot = sin(frameCount * 0.025 + i) * audioState.lilyMotion * 0.16;

    push();
    translate(baseX + dx, baseY + dy);
    rotate(rot);

    stroke(22, 34, 52, shadowAlpha);
    strokeWeight(max(0.8, size * 0.035));
    ellipse(size * 0.08, size * 0.08, size * 1.15, size * 0.42);

    blendMode(SCREEN);
    stroke(230, 248, 204, highlightAlpha);
    strokeWeight(max(0.7, size * 0.018));
    arc(0, 0, size, size * 0.42, PI * 1.08, TWO_PI * 0.96);

    if (audioState.trebleMotion > 0.18) {
      stroke(235, 245, 255, highlightAlpha * 0.55);
      strokeWeight(0.8);
      line(-size * 0.25, -size * 0.04, size * 0.28, size * 0.02);
    }

    blendMode(BLEND);
    pop();
  }

  pop();
}

function updateAudioAnalysis() {
  if (!audioState.fft || audioState.mode === "none") {
    audioState.audioLevel = lerp(audioState.audioLevel, 0, 0.08);
    audioState.bassEnergy = lerp(audioState.bassEnergy, 0, 0.08);
    audioState.trebleEnergy = lerp(audioState.trebleEnergy, 0, 0.08);
    audioState.isFilePlaying = false;
    return;
  }

  if (audioState.mode === "file") {
    if (!audioState.soundFile || !audioState.soundFile.isPlaying()) {
      audioState.isFilePlaying = false;
      audioState.mode = "none";
      updateAudioControls();
      return;
    }

    audioState.isFilePlaying = true;
  }

  audioState.fft.analyze();

  let level = getFftRmsLevel();
  if (audioState.mode === "mic" && audioState.mic) {
    level = max(level, audioState.mic.getLevel());
  }

  audioState.audioLevel = lerp(audioState.audioLevel, constrain(level * 1.8, 0, 1), 0.22);
  audioState.bassEnergy = lerp(audioState.bassEnergy, audioState.fft.getEnergy("bass") / 255, 0.18);
  audioState.trebleEnergy = lerp(audioState.trebleEnergy, audioState.fft.getEnergy("treble") / 255, 0.22);
}

function maybeTriggerAudioRipple() {
  if (audioState.mode === "none") {
    return;
  }

  const triggerStrength =
    audioState.audioLevel * 0.72 +
    audioState.bassEnergy * 0.22 +
    audioState.trebleEnergy * 0.12;

  if (
    triggerStrength > audioState.threshold &&
    frameCount - audioState.lastTriggerFrame > audioState.cooldownFrames
  ) {
    const position = randomAudioPondPosition();
    createAudioRipple(
      position.x,
      position.y,
      triggerStrength,
      audioState.bassEnergy,
      audioState.trebleEnergy
    );
    audioState.lastTriggerFrame = frameCount;
    audioState.cooldownFrames = floor(map(triggerStrength, 0.06, 0.45, 18, 5, true));
  }
}

function getFftRmsLevel() {
  const waveform = audioState.fft.waveform();
  let sum = 0;

  for (let i = 0; i < waveform.length; i++) {
    sum += waveform[i] * waveform[i];
  }

  return sqrt(sum / waveform.length);
}

function randomAudioPondPosition() {
  const artBox = getAudioArtBox();

  return {
    x: constrain(artBox.x + artBox.w * random(0.06, 0.94), 0, width),
    y: constrain(artBox.y + artBox.h * random(0.18, 0.92), 0, height)
  };
}

function getAudioArtBox() {
  const baseWidth = typeof ART_W !== "undefined" ? ART_W : 1000;
  const baseHeight = typeof ART_H !== "undefined" ? ART_H : 1000;
  const scaleFactor = max(width / baseWidth, height / baseHeight);
  const drawW = baseWidth * scaleFactor;
  const drawH = baseHeight * scaleFactor;

  return {
    x: (width - drawW) * 0.5,
    y: (height - drawH) * 0.5,
    w: drawW,
    h: drawH
  };
}

function createAudioControls() {
  if (audioState.controls) {
    audioState.controls.remove();
  }

  const controls = createDiv();
  controls.id("audio-controls");
  controls.position(18, 18);
  controls.style("display", "flex");
  controls.style("gap", "8px");
  controls.style("align-items", "center");
  controls.style("z-index", "10");
  controls.style("font-family", "Arial, Helvetica, sans-serif");

  const fileButton = createButton("Play audio");
  fileButton.parent(controls);
  fileButton.mousePressed(function () {
    if (audioState.isFilePlaying) {
      pauseBuiltInAudio();
    } else {
      startBuiltInAudio();
    }
  });
  styleAudioButton(fileButton);

  const micButton = createButton("Use mic");
  micButton.parent(controls);
  micButton.mousePressed(startMicrophoneInput);
  styleAudioButton(micButton);

  const statusLabel = createSpan("Audio idle");
  statusLabel.parent(controls);
  statusLabel.style("color", "rgba(242, 239, 224, 0.84)");
  statusLabel.style("font-size", "12px");
  statusLabel.style("text-shadow", "0 1px 4px rgba(0, 0, 0, 0.45)");

  audioState.controls = controls;
  audioState.fileButton = fileButton;
  audioState.micButton = micButton;
  audioState.statusLabel = statusLabel;
}

function styleAudioButton(button) {
  button.style("border", "1px solid rgba(242, 239, 224, 0.38)");
  button.style("background", "rgba(20, 34, 42, 0.58)");
  button.style("color", "#f2efe4");
  button.style("border-radius", "6px");
  button.style("padding", "7px 10px");
  button.style("font-size", "12px");
  button.style("cursor", "pointer");
  button.style("backdrop-filter", "blur(6px)");
}

function updateAudioControls() {
  if (!audioState.controls) {
    return;
  }

  audioState.fileButton.html(audioState.isFilePlaying ? "Pause audio" : "Play audio");

  if (audioState.mode === "file") {
    audioState.statusLabel.html("Built-in audio");
  } else if (audioState.mode === "mic") {
    audioState.statusLabel.html("Microphone");
  } else if (audioState.loadError) {
    audioState.statusLabel.html("Audio file unavailable");
  } else {
    audioState.statusLabel.html("Audio idle");
  }
}

function audioFileReady() {
  return (
    audioState.isFileLoaded ||
    (audioState.soundFile &&
      typeof audioState.soundFile.isLoaded === "function" &&
      audioState.soundFile.isLoaded())
  );
}
