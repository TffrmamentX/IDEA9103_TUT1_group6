/*
  Input mechanic:
  Mouse and keyboard controls for adding ripples and reshuffling the pond.
*/

function setupInputMechanic() {
  pondState.mouseInfluence = 0;
}

function updateInputMechanic() {
  let targetInfluence = mouseIsPressed ? 1 : 0;
  pondState.mouseInfluence = lerp(pondState.mouseInfluence, targetInfluence, 0.12);

  if (mouseIsPressed && frameCount % 12 === 0) {
    addRipple(mouseX, mouseY, 1.4);
  }
}

function drawInputHint() {
  noStroke();
  fill(242, 239, 224, 190);
  textSize(13);
  textAlign(LEFT, BOTTOM);
  text("Click to ripple · M for microphone · R to rearrange lilies", 18, height - 18);
}

function handleMousePressed() {
  addRipple(mouseX, mouseY, 2);
}

function handleKeyPressed() {
  if (key === "m" || key === "M") {
    startAudioMechanic();
  }

  if (key === "r" || key === "R") {
    createLilyPads(28);
    addRipple(width * 0.5, height * 0.55, 3);
  }
}
