const signals = [
  "GraphQL and REST API contracts shipped with end-to-end ownership",
  "production LLM workflows lifted recommendation accuracy by 35%",
  "API versioning and deprecation policy protected long-lived integrations",
  "customer-facing p99 latency cut by 45% through API and query tuning",
  "data-modeling standards shaved database load by 30%",
  "cross-team design reviews turned strategy into technical plans"
];

const dynamicSignal = document.querySelector("#dynamic-signal");
let signalIndex = 0;
let charIndex = 0;
let deleting = false;

function typeSignal() {
  const phrase = signals[signalIndex];
  dynamicSignal.textContent = phrase.slice(0, charIndex) || "\u00a0";

  if (!deleting && charIndex < phrase.length) {
    charIndex += 1;
    setTimeout(typeSignal, 34);
    return;
  }

  if (!deleting && charIndex === phrase.length) {
    deleting = true;
    setTimeout(typeSignal, 1500);
    return;
  }

  if (deleting && charIndex > 0) {
    charIndex -= 1;
    setTimeout(typeSignal, 18);
    return;
  }

  deleting = false;
  signalIndex = (signalIndex + 1) % signals.length;
  setTimeout(typeSignal, 240);
}

if (dynamicSignal) typeSignal();

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const metricObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const target = entry.target;
    const finalValue = Number(target.dataset.count);
    const duration = 980;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      target.textContent = Math.round(finalValue * eased);
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
    metricObserver.unobserve(target);
  });
}, { threshold: 0.4 });

document.querySelectorAll("[data-count]").forEach((metric) => metricObserver.observe(metric));

const canvas = document.querySelector("#onboarding-canvas");
const ctx = canvas.getContext("2d");
let width = 0;
let height = 0;
let deviceScale = Math.min(window.devicePixelRatio || 1, 2);
let nodes = [];
let workflows = [];

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  deviceScale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(width * deviceScale);
  canvas.height = Math.floor(height * deviceScale);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(deviceScale, 0, 0, deviceScale, 0, 0);

  const nodeCount = width < 640 ? 40 : 78;
  const workflowCount = width < 640 ? 9 : 18;
  nodes = Array.from({ length: nodeCount }, () => createNode(true));
  workflows = Array.from({ length: workflowCount }, () => createWorkflow());
}

function createNode(randomizeY = false) {
  return {
    x: Math.random() * width,
    y: randomizeY ? Math.random() * height : height + Math.random() * 120,
    vx: 0.14 + Math.random() * 0.48,
    vy: -0.1 - Math.random() * 0.28,
    size: 1 + Math.random() * 2.5,
    phase: Math.random() * Math.PI * 2,
    hue: Math.random() > 0.66 ? "255, 178, 74" : Math.random() > 0.42 ? "93, 242, 163" : "93, 220, 255"
  };
}

function createWorkflow() {
  return {
    x: -140 - Math.random() * width,
    y: height * (0.15 + Math.random() * 0.72),
    length: 110 + Math.random() * 260,
    speed: 0.72 + Math.random() * 1.38,
    arc: 14 + Math.random() * 42,
    alpha: 0.08 + Math.random() * 0.16,
    hue: Math.random() > 0.5 ? "93, 220, 255" : "93, 242, 163"
  };
}

function drawCanvas(time) {
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 1;

  workflows.forEach((flow, index) => {
    flow.x += flow.speed;
    if (flow.x > width + 180) workflows[index] = createWorkflow();

    ctx.beginPath();
    ctx.moveTo(flow.x, flow.y);
    ctx.quadraticCurveTo(flow.x + flow.length * 0.5, flow.y - flow.arc, flow.x + flow.length, flow.y + flow.arc * 0.18);
    ctx.strokeStyle = `rgba(${flow.hue}, ${flow.alpha})`;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(flow.x + flow.length, flow.y + flow.arc * 0.18, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${flow.hue}, ${flow.alpha + 0.22})`;
    ctx.fill();
  });

  nodes.forEach((node, index) => {
    const wave = Math.sin(time * 0.001 + node.phase) * 0.31;
    node.x += node.vx + wave;
    node.y += node.vy;

    if (node.x > width + 24 || node.y < -24) {
      nodes[index] = createNode(false);
      nodes[index].x = -24;
      nodes[index].y = height * (0.14 + Math.random() * 0.76);
      return;
    }

    ctx.beginPath();
    ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${node.hue}, 0.45)`;
    ctx.fill();

    const neighbor = nodes[index + 1];
    if (neighbor) {
      const dx = node.x - neighbor.x;
      const dy = node.y - neighbor.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 150) {
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(neighbor.x, neighbor.y);
        ctx.strokeStyle = `rgba(${node.hue}, ${0.13 * (1 - distance / 150)})`;
        ctx.stroke();
      }
    }
  });

  requestAnimationFrame(drawCanvas);
}

resizeCanvas();
requestAnimationFrame(drawCanvas);
window.addEventListener("resize", resizeCanvas, { passive: true });
