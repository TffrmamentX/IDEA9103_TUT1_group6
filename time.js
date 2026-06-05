/*
  Time mechanic:
  Adds a subtle time-of-day atmosphere over the coded Water Lilies base image.
  This file does not create a canvas and does not define setup() or draw().
*/

const TIME_CYCLE_DURATION = 60000;

let timeMechanicState = null;

function setupTimeMechanic() {
  timeMechanicState = getTimeBasedState();

  if (typeof pondState !== "undefined") {
    pondState.timePhase = timeMechanicState.cycleProgress;
    pondState.timeMood = timeMechanicState;
  }
}

function updateTimeMechanic() {
  timeMechanicState = getTimeBasedState();

  if (typeof pondState !== "undefined") {
    pondState.timePhase = timeMechanicState.cycleProgress;
    pondState.timeMood = timeMechanicState;
  }
}

function drawTimeLayer() {
  if (!timeMechanicState) {
    updateTimeMechanic();
  }

  const artBox = getTimeLayerArtBox();

  push();
  noStroke();
  drawAtmosphereTint(artBox, timeMechanicState);
  drawSoftLightBeam(artBox, timeMechanicState);
  drawWaterReflection(artBox, timeMechanicState);
  drawLilyLightNotes(artBox, timeMechanicState);

  /*
    Source mechanic also included fish rim lights.
    Keep them disabled for now so the visible result remains only the base
    artwork plus a subtle time-of-day overlay.
  */
  // drawFishRimLights(artBox, timeMechanicState);

  blendMode(BLEND);
  pop();
}

function getCycleProgress() {
  return (millis() % TIME_CYCLE_DURATION) / TIME_CYCLE_DURATION;
}

function getTimeBasedState() {
  const cycleProgress = getCycleProgress();
  const dawn = color(112, 132, 171);
  const day = color(216, 229, 210);
  const sunset = color(220, 130, 104);
  const night = color(31, 38, 76);
  const nextDawn = color(112, 132, 171);

  const phaseColor = timeColorFromStops(cycleProgress, [
    [0, dawn],
    [0.28, day],
    [0.55, sunset],
    [0.78, night],
    [1, nextDawn]
  ]);

  const nightAmount = max(
    timePhaseAmount(cycleProgress, 0.68, 1, 0.84),
    timePhaseAmount(cycleProgress, 0, 0.08, 0.02)
  );
  const daylight = 1 - timePhaseAmount(cycleProgress, 0.62, 0.96, 0.82);
  const warmLight =
    timePhaseAmount(cycleProgress, 0.02, 0.22, 0.1) +
    timePhaseAmount(cycleProgress, 0.45, 0.68, 0.58);
  const dawnAmount = timePhaseAmount(cycleProgress, 0, 0.28, 0.1);
  const noonAmount = timePhaseAmount(cycleProgress, 0.18, 0.44, 0.3);
  const sunsetAmount = timePhaseAmount(cycleProgress, 0.44, 0.7, 0.58);
  const lightX = lerp(-0.12, 1.12, cycleProgress);
  const lightY = 0.28 - sin(cycleProgress * PI) * 0.22;

  return {
    cycleProgress,
    phaseColor,
    nightAmount,
    daylight,
    dawnAmount,
    noonAmount,
    sunsetAmount,
    warmLight: constrain(warmLight, 0, 1),
    lightX,
    lightY
  };
}

function getTimeLayerArtBox() {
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

function drawAtmosphereTint(artBox, state) {
  const tintAlpha =
    18 +
    state.dawnAmount * 10 +
    state.noonAmount * 7 +
    state.sunsetAmount * 20 +
    state.nightAmount * 48;

  fill(red(state.phaseColor), green(state.phaseColor), blue(state.phaseColor), tintAlpha);
  rect(artBox.x, artBox.y, artBox.w, artBox.h);

  blendMode(SOFT_LIGHT);
  if (state.dawnAmount > 0.01) {
    fill(255, 184, 128, 24 * state.dawnAmount);
    rect(artBox.x, artBox.y, artBox.w, artBox.h);
  }

  if (state.noonAmount > 0.01) {
    fill(218, 238, 217, 16 * state.noonAmount);
    rect(artBox.x, artBox.y, artBox.w, artBox.h);
  }

  if (state.sunsetAmount > 0.01) {
    fill(255, 137, 78, 38 * state.sunsetAmount);
    rect(artBox.x, artBox.y, artBox.w, artBox.h);
  }
  blendMode(BLEND);

  if (state.noonAmount > 0.01) {
    blendMode(SCREEN);
    fill(232, 246, 222, 12 * state.noonAmount);
    rect(artBox.x, artBox.y, artBox.w, artBox.h);
    blendMode(BLEND);
  }

  if (state.nightAmount > 0.08) {
    blendMode(MULTIPLY);
    fill(13, 20, 62, 82 * state.nightAmount);
    rect(artBox.x, artBox.y, artBox.w, artBox.h);
    blendMode(BLEND);

    blendMode(SCREEN);
    fill(58, 74, 145, 14 * state.nightAmount);
    rect(artBox.x, artBox.y, artBox.w, artBox.h);
    blendMode(BLEND);
  }
}

function drawSoftLightBeam(artBox, state) {
  const lx = artBox.x + artBox.w * state.lightX;
  const warmBeam = lerpColor(color(255, 223, 154), color(255, 152, 92), state.sunsetAmount);
  const lightColor = lerpColor(warmBeam, color(190, 211, 255), state.nightAmount);
  const beamAlpha = lerp(18, 12, state.nightAmount) * lerp(0.82, 1, state.warmLight);
  const beamW = artBox.w * lerp(0.14, 0.22, state.warmLight);
  const beamH = artBox.h * 1.24;
  const beamTilt = lerp(-0.18, 0.16, state.cycleProgress);
  const beamCenterY = artBox.y + artBox.h * 0.52 + sin(state.cycleProgress * TWO_PI) * artBox.h * 0.035;

  blendMode(SCREEN);
  drawingContext.save();
  drawingContext.filter = `blur(${max(18, artBox.w * 0.028)}px)`;

  push();
  translate(lx, beamCenterY);
  rotate(beamTilt);
  rectMode(CENTER);
  for (let i = 5; i > 0; i--) {
    const t = i / 5;
    fill(red(lightColor), green(lightColor), blue(lightColor), beamAlpha * (1 - t * 0.38));
    rect(0, 0, beamW * (1 + t * 1.55), beamH * (0.82 + t * 0.12));
  }
  pop();

  drawingContext.restore();

  push();
  translate(lx, beamCenterY);
  rotate(beamTilt);
  rectMode(CENTER);
  fill(red(lightColor), green(lightColor), blue(lightColor), beamAlpha * 0.16);
  rect(0, 0, beamW * 0.72, beamH);
  pop();
  blendMode(BLEND);
}

function drawWaterReflection(artBox, state) {
  const lx = artBox.x + artBox.w * state.lightX;
  const warmReflection = lerpColor(color(248, 205, 129), color(255, 139, 93), state.sunsetAmount);
  const reflectionColor = lerpColor(warmReflection, color(151, 180, 255), state.nightAmount);
  const reflectionPower = lerp(0.68, 0.42, state.nightAmount);

  blendMode(SCREEN);
  noFill();
  for (let i = 0; i < 36; i++) {
    const t = i / 35;
    const y = artBox.y + artBox.h * lerp(0.18, 0.92, t);
    const wave = sin(state.cycleProgress * TWO_PI * 3 + i * 0.67) * artBox.w * 0.022;
    const spread = artBox.w * lerp(0.08, 0.3, t);
    const alphaValue = 11 * reflectionPower * (1 - abs(t - 0.45));

    stroke(red(reflectionColor), green(reflectionColor), blue(reflectionColor), alphaValue);
    strokeWeight(artBox.h * timeSeededWave(i + 210, state.cycleProgress, 0.0007, 0.0024));
    line(lx - spread + wave, y, lx + spread + wave * 0.35, y + sin(i) * artBox.h * 0.006);
  }
  blendMode(BLEND);
}

function drawLilyLightNotes(artBox, state) {
  const flowerPositions = [
    [0.12, 0.36, 1.15],
    [0.19, 0.42, 0.8],
    [0.39, 0.238, 0.7],
    [0.59, 0.285, 0.72],
    [0.69, 0.285, 0.68],
    [0.73, 0.69, 0.82],
    [0.61, 0.705, 0.74],
    [0.85, 0.83, 1.08]
  ];

  const lx = artBox.x + artBox.w * state.lightX;
  const lightColor = lerpColor(color(255, 235, 168), color(170, 196, 255), state.nightAmount);

  blendMode(SCREEN);
  for (let i = 0; i < flowerPositions.length; i++) {
    const flower = flowerPositions[i];
    const x = artBox.x + artBox.w * flower[0];
    const y = artBox.y + artBox.h * flower[1];
    const distanceFromLight = abs(x - lx) / artBox.w;
    const strength = constrain(1 - distanceFromLight * 1.8, 0, 1) * lerp(0.58, 0.4, state.nightAmount);
    const pulse = 0.72 + sin(state.cycleProgress * TWO_PI + i) * 0.18;

    fill(red(lightColor), green(lightColor), blue(lightColor), 20 * strength * pulse);
    ellipse(x, y, artBox.w * 0.058 * flower[2], artBox.h * 0.03 * flower[2]);
  }
  blendMode(BLEND);
}

function drawFishRimLights(artBox, state) {
  const fish = [
    [0.26, 0.59, 0.9],
    [0.46, 0.48, 0.68],
    [0.66, 0.58, 0.82],
    [0.78, 0.41, 0.62],
    [0.34, 0.82, 0.72]
  ];
  const lx = artBox.x + artBox.w * state.lightX;
  const rim = lerpColor(color(255, 204, 140), color(157, 190, 255), state.nightAmount);

  for (let i = 0; i < fish.length; i++) {
    const item = fish[i];
    const swim = sin(state.cycleProgress * TWO_PI + i * 1.7) * artBox.w * 0.018;
    const x = artBox.x + artBox.w * item[0] + swim;
    const y = artBox.y + artBox.h * item[1] + cos(state.cycleProgress * TWO_PI + i) * artBox.h * 0.008;
    const s = artBox.w * 0.042 * item[2];
    const strength = constrain(1 - abs(x - lx) / (artBox.w * 0.55), 0, 1);

    push();
    translate(x, y);
    rotate(sin(state.cycleProgress * TWO_PI + i) * 0.12);
    noStroke();
    fill(17, 29, 54, 58);
    ellipse(0, 0, s * 1.35, s * 0.42);
    triangle(-s * 0.6, 0, -s * 1.02, -s * 0.22, -s * 1.02, s * 0.22);

    blendMode(SCREEN);
    stroke(red(rim), green(rim), blue(rim), 45 * strength + 14 * state.nightAmount);
    strokeWeight(max(1, artBox.w * 0.002));
    noFill();
    arc(0, -s * 0.03, s * 1.08, s * 0.34, PI * 1.05, TWO_PI * 0.98);
    blendMode(BLEND);
    pop();
  }
}

function timeColorFromStops(progress, stops) {
  for (let i = 0; i < stops.length - 1; i++) {
    const current = stops[i];
    const next = stops[i + 1];
    if (progress >= current[0] && progress <= next[0]) {
      const localT = timeSmoothstep((progress - current[0]) / (next[0] - current[0]));
      return lerpColor(current[1], next[1], localT);
    }
  }

  return stops[stops.length - 1][1];
}

function timePhaseAmount(progress, start, end, peak) {
  if (progress < start || progress > end) {
    return 0;
  }

  if (progress <= peak) {
    return timeSmoothstep((progress - start) / (peak - start));
  }

  return 1 - timeSmoothstep((progress - peak) / (end - peak));
}

function timeSmoothstep(t) {
  const clamped = constrain(t, 0, 1);
  return clamped * clamped * (3 - 2 * clamped);
}

function timeSeededWave(index, progress, minValue, maxValue) {
  const raw = (sin(index * 12.9898 + progress * TWO_PI) + 1) * 0.5;
  return lerp(minValue, maxValue, raw);
}
