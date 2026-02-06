let canvas, ctx;

function onOpenCvReady() {
  canvas = document.getElementById("canvas");
  ctx = canvas.getContext("2d");

  document.getElementById("btnRandom").onclick = () => runDemo(makeRandomPoints(40));
  document.getElementById("btnConcave").onclick = () => runDemo(makeConcavePoints());
  document.getElementById("btnClear").onclick = clearCanvas;

  clearCanvas();
  // Start with concave example 
  runDemo(makeConcavePoints());
}

function clearCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function drawPoints(points) {
  ctx.fillStyle = "green";
  for (const p of points) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHull(hullPts) {
  if (hullPts.length < 2) return;
  ctx.strokeStyle = "red";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(hullPts[0].x, hullPts[0].y);
  for (let i = 1; i < hullPts.length; i++) {
    ctx.lineTo(hullPts[i].x, hullPts[i].y);
  }
  // close polygon
  ctx.lineTo(hullPts[0].x, hullPts[0].y);
  ctx.stroke();
}

function runDemo(points) {
  clearCanvas();
  drawPoints(points);

  // 1) Convert JS points -> Mat (Nx1, CV_32SC2)
  const data = [];
  for (const p of points) {
    data.push(p.x, p.y);
  }
  const ptsMat = cv.matFromArray(points.length, 1, cv.CV_32SC2, data);

  // 2) Compute convex hull
  const hull = new cv.Mat();

  // clockwise=false, returnPoints=true (so hull contains actual points)
  cv.convexHull(ptsMat, hull, false, true);

  // 3) Read hull points back from hull Mat
  // hull is Nx1 CV_32SC2 => data32S contains [x0,y0,x1,y1,...]
  const hullPts = [];
  for (let i = 0; i < hull.rows; i++) {
    const x = hull.data32S[i * 2];
    const y = hull.data32S[i * 2 + 1];
    hullPts.push({ x, y });
  }

  drawHull(hullPts);

  // Log  to  understand what's happening
  console.log("Input points:", points.length);
  console.log("Hull points:", hullPts.length);
  console.log("Hull Mat type:", hull.type(), "rows:", hull.rows, "cols:", hull.cols);

  // cleanup (important in OpenCV.js)
  ptsMat.delete();
  hull.delete();
}

function makeRandomPoints(n) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    pts.push({
      x: 50 + Math.floor(Math.random() * (canvas.width - 100)),
      y: 50 + Math.floor(Math.random() * (canvas.height - 100)),
    });
  }
  return pts;
}

// Concave set: hull should “bridge” the dent (easy visual proof)
function makeConcavePoints() {
  return [
    { x: 120, y: 120 },
    { x: 220, y: 90  },
    { x: 320, y: 130 },
    { x: 420, y: 100 },
    { x: 520, y: 140 },
    { x: 560, y: 260 },
    { x: 480, y: 330 },
    { x: 380, y: 280 }, // inner “dent” points
    { x: 300, y: 340 },
    { x: 220, y: 280 }, // inner “dent” points
    { x: 140, y: 320 },
    { x: 100, y: 240 },
  ];
}
