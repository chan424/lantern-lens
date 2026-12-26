const canvas = document.getElementById("diagram");
const ctx = canvas.getContext("2d");
const doSlider = document.getElementById("do");
const fSlider = document.getElementById("f");
const doVal = document.getElementById("do-val");
const fVal = document.getElementById("f-val");
const roDo = document.getElementById("ro-do");
const roF = document.getElementById("ro-f");
const roDi = document.getElementById("ro-di");
const roM = document.getElementById("ro-m");
const roType = document.getElementById("ro-type");
const savesList = document.getElementById("saves");
const STORAGE_KEY = "lantern-lens-saves";

const LENS_X = 450;
const AXIS_Y = 210;
const PX_PER_CM = 4;
const OBJ_HEIGHT = 60;

function format(n, digits = 1) {
  if (!isFinite(n)) return "∞";
  return Number(n.toFixed(digits)).toString();
}

function loadSaves() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveSaves(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function renderSaves() {
  const list = loadSaves();
  savesList.innerHTML = "";
  if (list.length === 0) {
    savesList.innerHTML = "<li>None yet.</li>";
    return;
  }
  list.slice().reverse().forEach((s, i) => {
    const li = document.createElement("li");
    const left = document.createElement("span");
    left.textContent = `${s.do} cm · f=${s.f} cm · di=${s.di} · m=${s.m}`;
    const right = document.createElement("span");
    right.textContent = s.type;
    right.style.color = "#5a6a75";
    li.appendChild(left);
    li.appendChild(right);
    savesList.appendChild(li);
  });
}

function compute(doCm, fCm) {
  if (Math.abs(fCm) < 0.1) {
    return { di: NaN, m: NaN, type: "Focal length near zero (no lens)" };
  }
  const invDi = 1 / fCm - 1 / doCm;
  if (Math.abs(invDi) < 1e-4) {
    return { di: Infinity, m: Infinity, type: "Image at infinity (object at focus)" };
  }
  const di = 1 / invDi;
  const m = -di / doCm;
  let type = "";
  if (di > 0) {
    type = m < 0 ? "Real, inverted" : "Real, erect";
  } else {
    type = m > 0 ? "Virtual, erect" : "Virtual, inverted";
  }
  if (Math.abs(m) > 20) type += " (very large)";
  return { di, m, type };
}

function draw() {
  const doCm = Number(doSlider.value);
  const fCm = Number(fSlider.value);
  doVal.textContent = format(doCm);
  fVal.textContent = format(fCm);
  roDo.textContent = format(doCm) + " cm";
  roF.textContent = format(fCm) + " cm";

  const result = compute(doCm, fCm);
  if (!isFinite(result.di)) {
    roDi.textContent = "∞";
    roM.textContent = "∞";
  } else if (isNaN(result.di)) {
    roDi.textContent = "—";
    roM.textContent = "—";
  } else {
    roDi.textContent = format(result.di, 1) + " cm";
    roM.textContent = format(result.m, 2);
  }
  roType.textContent = result.type;

  // Clear and draw
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "#8aa0ad";
  ctx.beginPath();
  ctx.moveTo(40, AXIS_Y);
  ctx.lineTo(860, AXIS_Y);
  ctx.stroke();

  // Lens
  ctx.strokeStyle = "#1f6f8b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(LENS_X, 60);
  ctx.lineTo(LENS_X, 360);
  ctx.stroke();
  // Arrowheads for lens type
  ctx.beginPath();
  if (fCm >= 0) {
    // converging arrows
    ctx.moveTo(LENS_X - 12, 70);
    ctx.lineTo(LENS_X, 50);
    ctx.lineTo(LENS_X + 12, 70);
    ctx.moveTo(LENS_X - 12, 350);
    ctx.lineTo(LENS_X, 370);
    ctx.lineTo(LENS_X + 12, 350);
  } else {
    // diverging arrows
    ctx.moveTo(LENS_X - 12, 50);
    ctx.lineTo(LENS_X, 70);
    ctx.lineTo(LENS_X + 12, 50);
    ctx.moveTo(LENS_X - 12, 370);
    ctx.lineTo(LENS_X, 350);
    ctx.lineTo(LENS_X + 12, 370);
  }
  ctx.stroke();

  // Focal points
  if (Math.abs(fCm) > 0.5) {
    const fPx = Math.abs(fCm) * PX_PER_CM;
    ctx.fillStyle = "#1f6f8b";
    ctx.font = "12px system-ui";
    // F on right for positive, left for negative? Standard: for convex, F on both sides.
    // Draw F and F' 
    const fRight = LENS_X + fPx;
    const fLeft = LENS_X - fPx;
    if (fRight < 860 && fRight > 40) {
      ctx.beginPath();
      ctx.arc(fRight, AXIS_Y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText("F", fRight - 4, AXIS_Y - 10);
    }
    if (fLeft > 40 && fLeft < 860) {
      ctx.beginPath();
      ctx.arc(fLeft, AXIS_Y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText("F'", fLeft - 8, AXIS_Y - 10);
    }
  }

  // Object
  const objX = LENS_X - doCm * PX_PER_CM;
  if (objX > 30) {
    ctx.strokeStyle = "#c45c26";
    ctx.fillStyle = "#c45c26";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(objX, AXIS_Y);
    ctx.lineTo(objX, AXIS_Y - OBJ_HEIGHT);
    ctx.stroke();
    // arrow head
    ctx.beginPath();
    ctx.moveTo(objX - 6, AXIS_Y - OBJ_HEIGHT + 10);
    ctx.lineTo(objX, AXIS_Y - OBJ_HEIGHT);
    ctx.lineTo(objX + 6, AXIS_Y - OBJ_HEIGHT + 10);
    ctx.fill();
    ctx.font = "13px system-ui";
    ctx.fillText("object", objX - 18, AXIS_Y + 22);
  }

  // Image if finite
  if (isFinite(result.di) && !isNaN(result.di) && Math.abs(result.di) < 200) {
    const imgX = LENS_X + result.di * PX_PER_CM;
    const imgH = -result.m * OBJ_HEIGHT; // positive down for inverted
    if (imgX > 30 && imgX < 870) {
      const isVirtual = result.di < 0;
      ctx.strokeStyle = isVirtual ? "#b85c38" : "#2d7a4f";
      ctx.fillStyle = ctx.strokeStyle;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(imgX, AXIS_Y);
      ctx.lineTo(imgX, AXIS_Y + imgH);
      ctx.stroke();
      // arrow
      const tipY = AXIS_Y + imgH;
      const dir = imgH >= 0 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(imgX - 6, tipY - 10 * dir);
      ctx.lineTo(imgX, tipY);
      ctx.lineTo(imgX + 6, tipY - 10 * dir);
      ctx.fill();
      ctx.font = "13px system-ui";
      const labelY = tipY + (imgH >= 0 ? 18 : -8);
      ctx.fillText("image", imgX - 16, labelY);
    }
  }

  // Principal rays (simplified, only if object visible)
  if (objX > 30 && Math.abs(fCm) > 0.5) {
    const topY = AXIS_Y - OBJ_HEIGHT;
    ctx.strokeStyle = "rgba(31, 111, 139, 0.7)";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([]);

    // Ray 1: parallel to axis to lens, then toward focal point on far side (for convex)
    ctx.beginPath();
    ctx.moveTo(objX, topY);
    ctx.lineTo(LENS_X, topY);
    if (fCm > 0) {
      const fFar = LENS_X + fCm * PX_PER_CM;
      // extend beyond if needed
      const dx = fFar - LENS_X;
      const dy = AXIS_Y - topY;
      const scale = 200 / Math.max(Math.abs(dx), 1);
      ctx.lineTo(LENS_X + dx * scale, topY + dy * scale);
    } else {
      // for concave, appears to come from near focal
      const fNear = LENS_X + fCm * PX_PER_CM; // fCm negative
      ctx.lineTo(LENS_X + 180, topY + (AXIS_Y - topY) * (180 / (fNear - LENS_X)));
    }
    ctx.stroke();

    // Ray 2: through optical center
    ctx.beginPath();
    ctx.moveTo(objX, topY);
    const centerSlope = (AXIS_Y - topY) / (LENS_X - objX);
    ctx.lineTo(LENS_X + 220, topY + centerSlope * 220);
    ctx.stroke();

    // Ray 3: toward near focal then parallel (convex)
    if (fCm > 0) {
      const fNear = LENS_X - fCm * PX_PER_CM;
      if (objX < fNear) {
        ctx.beginPath();
        ctx.moveTo(objX, topY);
        ctx.lineTo(LENS_X, AXIS_Y); // approx through focus for drawing
        ctx.lineTo(LENS_X + 200, AXIS_Y);
        ctx.stroke();
      }
    }
  }

  // Labels
  ctx.fillStyle = "#5a6a75";
  ctx.font = "12px system-ui";
  ctx.fillText("optical axis", 50, AXIS_Y + 16);
  ctx.fillText("lens", LENS_X - 12, 40);
}

function update() {
  draw();
}

doSlider.addEventListener("input", update);
fSlider.addEventListener("input", update);

document.getElementById("reset").addEventListener("click", () => {
  doSlider.value = 40;
  fSlider.value = 20;
  update();
});

document.getElementById("save").addEventListener("click", () => {
  const doCm = Number(doSlider.value);
  const fCm = Number(fSlider.value);
  const result = compute(doCm, fCm);
  const list = loadSaves();
  list.push({
    do: format(doCm),
    f: format(fCm),
    di: isFinite(result.di) ? format(result.di, 1) : "∞",
    m: isFinite(result.m) ? format(result.m, 2) : "∞",
    type: result.type,
    ts: Date.now()
  });
  // keep last 20
  if (list.length > 20) list.splice(0, list.length - 20);
  saveSaves(list);
  renderSaves();
});

document.getElementById("clear-saves").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  renderSaves();
});

// init
renderSaves();
update();
