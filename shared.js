/*
  Shared state for the whole sketch.
  All mechanic files read from and write to this object so the project uses
  one canvas and one coordinated scene.
*/

let pondState = {
  canvas: {
    width: 960,
    height: 640
  },

  palette: {
    sky: "#9bbfc1",
    waterDeep: "#254f5c",
    waterLight: "#7da8a4",
    lilyGreen: "#5f8d5a",
    lilyShadow: "#2f563f",
    flowerPink: "#e6a9bb",
    flowerCream: "#fff1d2"
  },

  timePhase: 0,
  audioLevel: 0,
  audioEnabled: false,
  mouseInfluence: 0,

  ripples: [],
  lilies: [],
  noiseOffset: 0,
  wind: 0
};

function setupSharedState(canvasWidth, canvasHeight) {
  pondState.canvas.width = canvasWidth;
  pondState.canvas.height = canvasHeight;
  pondState.ripples = [];
  pondState.lilies = [];
  pondState.noiseOffset = random(1000);

  createLilyPads(28);
}

function createLilyPads(count) {
  pondState.lilies = [];

  for (let i = 0; i < count; i++) {
    pondState.lilies.push({
      x: random(width),
      y: random(height * 0.25, height * 0.92),
      size: random(34, 92),
      rotation: random(TWO_PI),
      driftSeed: random(1000),
      hasFlower: random() < 0.35
    });
  }
}

function addRipple(x, y, strength) {
  pondState.ripples.push({
    x: x,
    y: y,
    radius: 8,
    alpha: 180,
    strength: strength
  });
}

function updateRipples() {
  for (let i = pondState.ripples.length - 1; i >= 0; i--) {
    let ripple = pondState.ripples[i];
    ripple.radius += 1.8 + ripple.strength * 0.8;
    ripple.alpha -= 2.4;

    if (ripple.alpha <= 0) {
      pondState.ripples.splice(i, 1);
    }
  }
}

function drawRipples() {
  noFill();
  strokeWeight(1.5);

  for (let ripple of pondState.ripples) {
    stroke(242, 239, 224, ripple.alpha);
    ellipse(ripple.x, ripple.y, ripple.radius * 2, ripple.radius * 0.75);
  }
}
