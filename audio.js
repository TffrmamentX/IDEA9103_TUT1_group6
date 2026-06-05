/*
  Audio mechanic:
  Uses microphone input and FFT analysis to create ripples.
*/

let mic;
let fft;

function setupAudioMechanic() {
  mic = new p5.AudioIn();
  fft = new p5.FFT(0.85, 64);
  fft.setInput(mic);
}

function startAudioMechanic() {
  if (pondState.audioEnabled) {
    return;
  }

  userStartAudio();
  mic.start();
  pondState.audioEnabled = true;
}

function updateAudioMechanic() {
  if (!pondState.audioEnabled) {
    pondState.audioLevel = lerp(pondState.audioLevel, 0, 0.08);
    return;
  }

  let level = mic.getLevel();
  pondState.audioLevel = lerp(pondState.audioLevel, level, 0.2);

  fft.analyze();
  let bass = fft.getEnergy("bass") / 255;

  if (bass > 0.55 && frameCount % 8 === 0) {
    addRipple(random(width), random(height * 0.28, height * 0.9), bass * 3);
  }
}

function drawAudioRipples() {
  if (!pondState.audioEnabled) {
    return;
  }

  let pulseSize = map(pondState.audioLevel, 0, 0.25, 8, 120, true);

  noFill();
  stroke(255, 241, 210, 80);
  strokeWeight(1);
  ellipse(width * 0.5, height * 0.58, pulseSize * 2.4, pulseSize);
}
