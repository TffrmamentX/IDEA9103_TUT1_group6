/*
  Time mechanic:
  Shifts the colour palette and ambient mood over time.
*/

function setupTimeMechanic() {
  pondState.timePhase = 0;
}

function updateTimeMechanic() {
  pondState.timePhase = (sin(frameCount * 0.004) + 1) * 0.5;

  let duskAmount = pondState.timePhase;
  pondState.palette.sky = lerpColor(
    color("#2b5e50"),
    color("#d1a1a7"),
    duskAmount
  );
  pondState.palette.waterDeep = lerpColor(
    color("#234c5a"),
    color("#2c345f"),
    duskAmount
  );
  pondState.palette.waterLight = lerpColor(
    color("#78aaa2"),
    color("#806f9c"),
    duskAmount
  );
  pondState.palette.flowerPink = lerpColor(
    color("#e7a9bf"),
    color("#f4c49d"),
    duskAmount
  );
}

function drawTimeAtmosphere() {
  let glowAlpha = map(pondState.timePhase, 0, 1, 10, 45);

  noStroke();
  fill(255, 210, 160, glowAlpha);
  ellipse(width * 0.78, height * 0.16, width * 0.42, width * 0.42);
}
