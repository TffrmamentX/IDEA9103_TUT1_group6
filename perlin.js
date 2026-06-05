/*
  Perlin mechanic:
  Uses noise and gentle randomness to move the pond surface and lily pads.
*/

function setupPerlinMechanic() {
  noiseDetail(4, 0.45);
  pondState.wind = random(-0.4, 0.4);
}

function updatePerlinMechanic() {
  pondState.noiseOffset += 0.006;
  pondState.wind = lerp(pondState.wind, map(noise(frameCount * 0.002), 0, 1, -0.5, 0.5), 0.01);

  for (let lily of pondState.lilies) {
    let drift = noise(lily.driftSeed, pondState.noiseOffset) - 0.5;
    lily.x += pondState.wind * 0.15 + drift * 0.35;
    lily.y += sin(frameCount * 0.01 + lily.driftSeed) * 0.03;
    lily.rotation += drift * 0.003;

    lily.x = (lily.x + width) % width;
  }
}

function drawWaterSurface() {
  drawNoiseBrushStrokes();
}

function drawNoiseBrushStrokes() {
  strokeWeight(2);

  for (let y = height * 0.18; y < height; y += 18) {
    for (let x = 0; x < width; x += 34) {
      let n = noise(x * 0.006, y * 0.012, pondState.noiseOffset);
      let wave = map(n, 0, 1, -20, 20);
      let alpha = map(n, 0, 1, 20, 85);

      stroke(245, 238, 210, alpha);
      line(x, y + wave, x + 24, y + wave + pondState.wind * 5);
    }
  }
}
