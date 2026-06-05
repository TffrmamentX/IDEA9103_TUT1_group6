/*
  Main p5 sketch file.
  This is the only file that creates the canvas and defines setup() / draw().
*/

function preload() {
  preloadAudioMechanic();
}

function setup() {
  let canvas = createCanvas(windowWidth, windowHeight);
  canvas.parent("sketch-holder");

  setupWaterLiliesBase();
  setupTimeMechanic();
  setupAudioMechanic();

  /*
    Static base artwork mode:
    Perlin and input setup calls are paused for now so the coded base
    Water Lilies scene remains clean. Restore these later to re-enable interaction.
  */
  // setupSharedState(width, height);
  // setupPerlinMechanic();
  // setupInputMechanic();
}

function draw() {
  drawWaterLiliesBase();
  updateTimeMechanic();
  drawTimeLayer();
  updateAudioMechanic();
  drawAudioLayer();

  /*
    Perlin and input mechanics are temporarily disabled.
    Keep these calls here as a clear restore point for the next development stage.
  */
  // updatePerlinMechanic();
  // updateInputMechanic();
  // updateRipples();
  // drawWaterSurface();
  // drawLilies();
  // drawRipples();
  // drawInputHint();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  // setupSharedState(width, height);
}

function mousePressed() {
  // handleMousePressed();
}

function keyPressed() {
  // handleKeyPressed();
}

function drawLilies() {
  for (let lily of pondState.lilies) {
    push();
    translate(lily.x, lily.y);
    rotate(lily.rotation);

    let audioScale = 1 + pondState.audioLevel * 1.5;
    let mouseScale = 1 + pondState.mouseInfluence * 0.04;
    scale(audioScale * mouseScale);

    drawLilyPad(lily.size);

    if (lily.hasFlower) {
      drawWaterLilyFlower(lily.size * 0.18, -lily.size * 0.08, lily.size);
    }

    pop();
  }
}

function drawLilyPad(size) {
  noStroke();
  fill(pondState.palette.lilyShadow);
  ellipse(size * 0.04, size * 0.06, size * 1.05, size * 0.62);

  fill(pondState.palette.lilyGreen);
  arc(0, 0, size, size * 0.62, radians(24), radians(336), PIE);

  stroke(225, 238, 185, 80);
  strokeWeight(1);
  for (let angle = radians(40); angle < radians(330); angle += radians(48)) {
    line(0, 0, cos(angle) * size * 0.38, sin(angle) * size * 0.23);
  }
}

function drawWaterLilyFlower(x, y, size) {
  push();
  translate(x, y);
  noStroke();

  for (let i = 0; i < 6; i++) {
    rotate(TWO_PI / 6);
    fill(pondState.palette.flowerPink);
    ellipse(size * 0.08, 0, size * 0.28, size * 0.1);
  }

  fill(pondState.palette.flowerCream);
  ellipse(0, 0, size * 0.12, size * 0.12);
  pop();
}
