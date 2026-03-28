const vscode = acquireVsCodeApi();

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let nodes = [];
console.log("Canvas initialized:", canvas);
console.log("Context initialized:", ctx);
console.log("Nodes array initialized:", nodes);
// Draw function
function draw() {
  console.log("Drawing nodes:", nodes);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  nodes.forEach((n) => {
    ctx.fillStyle = "#2d2d2d";
    ctx.fillRect(n.x, n.y, 300, 120);

    ctx.fillStyle = "white";
    ctx.font = "12px monospace";

    if (n.code) {
      const lines = n.code.split("\n").slice(0, 6);
      lines.forEach((line, i) => {
        ctx.fillText(line, n.x + 10, n.y + 20 + i * 16);
      });
    } else {
      ctx.fillText(n.text, n.x + 10, n.y + 40);
    }
  });
}

// Receive messages from extension
window.addEventListener("message", (event) => {
  const msg = event.data;
	console.log("Received message:", msg);
  if (msg.type === "snippet") {
    nodes.push({
      x: 100 + nodes.length * 40,
      y: 100 + nodes.length * 40,
      code: msg.code,
      file: msg.file
    });
    draw();
  }
});

// Click detection → open file
canvas.addEventListener("click", (e) => {
  const x = e.offsetX;
  const y = e.offsetY;

  for (let n of nodes) {
    if (
      x >= n.x &&
      x <= n.x + 300 &&
      y >= n.y &&
      y <= n.y + 120
    ) {
      if (n.file) {
        vscode.postMessage({
          type: "openFile",
          path: n.file
        });
      }
    }
  }
});

// Initial draw
draw();