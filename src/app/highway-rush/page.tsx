"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import * as THREE from "three";

const LANE_W = 3.5;
const LANES = [-LANE_W, 0, LANE_W];
const INIT_SPEED = 0.5;
const MAX_SPEED = 1.5;
const SPEED_INC = 0.00008;
const COLORS = [0xe74c3c, 0x3498db, 0xf39c12, 0x2ecc71, 0x9b59b6, 0x1abc9c, 0xe67e22, 0xecf0f1, 0xff6b6b, 0x48dbfb];

// Helper: add headlights to any vehicle (front = +z)
function addHeadlights(g: THREE.Group, xSpread: number, y: number, z: number, size: number) {
  const hlGeo = new THREE.SphereGeometry(size, 8, 8);
  const hlMat = new THREE.MeshPhongMaterial({ color: 0xffffcc, emissive: 0xffffcc, emissiveIntensity: 0.9 });
  [[-xSpread, y, z], [xSpread, y, z]].forEach(([x, yy, zz]) => {
    const hl = new THREE.Mesh(hlGeo, hlMat); hl.position.set(x, yy, zz); g.add(hl);
  });
}
// Helper: add brake/tail lights at back (red)
function addBrakeLights(g: THREE.Group, xSpread: number, y: number, z: number, size: number) {
  const tlGeo = new THREE.BoxGeometry(size * 2.5, size * 1.2, 0.08);
  const tlMat = new THREE.MeshPhongMaterial({ color: 0xff0000, emissive: 0xff0000, emissiveIntensity: 1.0 });
  [[-xSpread, y, z], [xSpread, y, z]].forEach(([x, yy, zz]) => {
    const tl = new THREE.Mesh(tlGeo, tlMat); tl.position.set(x, yy, zz); g.add(tl);
  });
}

function makeCar(color: number, isPlayer: boolean): THREE.Group {
  const g = new THREE.Group();
  // Lower body (main body with rounded feel)
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.5, 3.8),
    new THREE.MeshPhongMaterial({ color, shininess: 90 })
  );
  body.position.y = 0.45; body.castShadow = true; g.add(body);
  // Hood (front, slightly lower slope)
  const hood = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.25, 1.0),
    new THREE.MeshPhongMaterial({ color, shininess: 90 })
  );
  hood.position.set(0, 0.75, 1.3); hood.castShadow = true; g.add(hood);
  // Cabin (windshield area, angled look)
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.5, 1.5),
    new THREE.MeshPhongMaterial({ color: 0x87ceeb, opacity: 0.7, transparent: true })
  );
  cabin.position.set(0, 1.0, -0.1); cabin.castShadow = true; g.add(cabin);
  // Roof
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.08, 1.3),
    new THREE.MeshPhongMaterial({ color, shininess: 90 })
  );
  roof.position.set(0, 1.28, -0.1); g.add(roof);
  // Wheels
  const wGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 12);
  const wMat = new THREE.MeshPhongMaterial({ color: 0x222222 });
  [[-0.85, 0.3, 1.2], [0.85, 0.3, 1.2], [-0.85, 0.3, -1.2], [0.85, 0.3, -1.2]].forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wGeo, wMat); w.position.set(x, y, z); w.rotation.z = Math.PI / 2; g.add(w);
  });
  // Headlights on ALL vehicles
  addHeadlights(g, 0.6, 0.5, 1.92, 0.12);
  // Brake lights on ALL vehicles
  addBrakeLights(g, 0.6, 0.5, -1.92, 0.15);
  return g;
}

function makeSedan(color: number): THREE.Group {
  return makeCar(color, false);
}

function makeTruck(color: number): THREE.Group {
  const g = new THREE.Group();
  // Main cargo body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 1.2, 4.5),
    new THREE.MeshPhongMaterial({ color, shininess: 60 })
  );
  body.position.y = 1.0; body.castShadow = true; g.add(body);
  // Cabin (solid, taller)
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.9, 1.3),
    new THREE.MeshPhongMaterial({ color, shininess: 60 })
  );
  cabin.position.set(0, 1.85, -1.8); cabin.castShadow = true; g.add(cabin);
  // Cabin windshield
  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.6, 0.05),
    new THREE.MeshPhongMaterial({ color: 0x87ceeb, opacity: 0.6, transparent: true })
  );
  windshield.position.set(0, 1.9, -1.15); g.add(windshield);
  // Exhaust pipe
  const exhaust = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.6, 8),
    new THREE.MeshPhongMaterial({ color: 0x555555 })
  );
  exhaust.position.set(-0.85, 0.3, -2.3); g.add(exhaust);
  // Bigger wheels
  const wGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.25, 12);
  const wMat = new THREE.MeshPhongMaterial({ color: 0x222222 });
  [[-0.95, 0.42, 1.4], [0.95, 0.42, 1.4], [-0.95, 0.42, -1.4], [0.95, 0.42, -1.4]].forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wGeo, wMat); w.position.set(x, y, z); w.rotation.z = Math.PI / 2; g.add(w);
  });
  addHeadlights(g, 0.7, 0.8, 2.27, 0.15);
  addBrakeLights(g, 0.7, 0.7, -2.27, 0.2);
  return g;
}

function makeAmbulance(): THREE.Group {
  const g = new THREE.Group();
  // White body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.7, 4.0),
    new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 90 })
  );
  body.position.y = 0.55; body.castShadow = true; g.add(body);
  // Cabin with glass
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.5, 1.5),
    new THREE.MeshPhongMaterial({ color: 0x87ceeb, opacity: 0.7, transparent: true })
  );
  cabin.position.set(0, 1.2, -0.4); cabin.castShadow = true; g.add(cabin);
  // Roof
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.08, 1.2),
    new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 90 })
  );
  roof.position.set(0, 1.48, -0.4); g.add(roof);
  // Red stripe on sides
  const stripeMat = new THREE.MeshPhongMaterial({ color: 0xff0000, emissive: 0xff0000, emissiveIntensity: 0.3 });
  [[-0.96, 0.6, 0], [0.96, 0.6, 0]].forEach(([x, y, z]) => {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.2, 3.5), stripeMat);
    stripe.position.set(x, y, z); g.add(stripe);
  });
  // Red cross on top
  const crossMat = new THREE.MeshPhongMaterial({ color: 0xff0000, emissive: 0xff0000, emissiveIntensity: 0.6 });
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.2), crossMat);
  crossH.position.set(0, 1.05, 0.5); g.add(crossH);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.8), crossMat);
  crossV.position.set(0, 1.05, 0.5); g.add(crossV);
  // Flashing light on roof (blue-red)
  const lightGeo = new THREE.BoxGeometry(0.4, 0.12, 0.2);
  const lightMat = new THREE.MeshPhongMaterial({ color: 0xff0000, emissive: 0xff0000, emissiveIntensity: 1.0 });
  const light = new THREE.Mesh(lightGeo, lightMat);
  light.position.set(0, 1.58, -0.4); g.add(light);
  const light2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.12, 0.2),
    new THREE.MeshPhongMaterial({ color: 0x0066ff, emissive: 0x0066ff, emissiveIntensity: 1.0 })
  );
  light2.position.set(0.3, 1.58, -0.4); g.add(light2);
  // Wheels
  const wGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 12);
  const wMat = new THREE.MeshPhongMaterial({ color: 0x222222 });
  [[-0.9, 0.3, 1.3], [0.9, 0.3, 1.3], [-0.9, 0.3, -1.3], [0.9, 0.3, -1.3]].forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wGeo, wMat); w.position.set(x, y, z); w.rotation.z = Math.PI / 2; g.add(w);
  });
  addHeadlights(g, 0.65, 0.6, 2.02, 0.12);
  addBrakeLights(g, 0.65, 0.6, -2.02, 0.15);
  return g;
}

function makeTronton(color: number): THREE.Group {
  const g = new THREE.Group();
  // Low flatbed body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.5, 6.0),
    new THREE.MeshPhongMaterial({ color, shininess: 60 })
  );
  body.position.y = 0.5; body.castShadow = true; g.add(body);
  // Cabin (front, taller)
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.0, 1.5),
    new THREE.MeshPhongMaterial({ color, shininess: 60 })
  );
  cabin.position.set(0, 1.25, -2.5); cabin.castShadow = true; g.add(cabin);
  // Cabin windshield
  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.6, 0.05),
    new THREE.MeshPhongMaterial({ color: 0x87ceeb, opacity: 0.6, transparent: true })
  );
  windshield.position.set(0, 1.35, -1.75); g.add(windshield);
  // Cargo area (raised platform on top of body)
  const cargo = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.5, 3.5),
    new THREE.MeshPhongMaterial({ color: 0x666666, shininess: 30 })
  );
  cargo.position.set(0, 1.05, 0.8); cargo.castShadow = true; g.add(cargo);
  // Exhaust pipes (both sides)
  const exMat = new THREE.MeshPhongMaterial({ color: 0x555555 });
  [[-1.0, 0.3, -3.02], [1.0, 0.3, -3.02]].forEach(([x, y, z]) => {
    const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8), exMat);
    ex.position.set(x, y, z); g.add(ex);
  });
  // Wheels (extra pairs for long vehicle)
  const wGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.22, 12);
  const wMat = new THREE.MeshPhongMaterial({ color: 0x222222 });
  [[-1.0, 0.38, 2.0], [1.0, 0.38, 2.0], [-1.0, 0.38, 0], [1.0, 0.38, 0],
   [-1.0, 0.38, -1.5], [1.0, 0.38, -1.5]].forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wGeo, wMat); w.position.set(x, y, z); w.rotation.z = Math.PI / 2; g.add(w);
  });
  addHeadlights(g, 0.8, 0.8, 3.02, 0.15);
  addBrakeLights(g, 0.8, 0.55, -3.02, 0.2);
  return g;
}function spawnTrafficVehicle(): THREE.Group {
  const r = Math.random();
  const col = COLORS[Math.floor(Math.random() * COLORS.length)];
  if (r < 0.50) return makeSedan(col);       // 50% sedan
  if (r < 0.75) return makeTruck(col);        // 25% truck
  if (r < 0.90) return makeAmbulance();        // 15% ambulance
  return makeTronton(col);                      // 10% tronton
}

function makeCloud(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, flatShading: true });
  // Cluster of spheres to form a cloud
  const positions: [number, number, number][] = [
    [0, 0, 0], [0.9, 0.1, 0.2], [-0.8, 0.05, -0.1],
    [0.4, 0.3, 0.3], [-0.5, 0.25, 0.1], [0.1, 0.15, -0.4]
  ];
  positions.forEach(([x, y, z]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.6 + Math.random() * 0.4, 7, 7), mat);
    s.position.set(x, y, z);
    g.add(s);
  });
  return g;
}

// Generate a canvas texture for the road with lane markings
function makeRoadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  // Asphalt
  ctx.fillStyle = "#333333";
  ctx.fillRect(0, 0, 512, 1024);
  // Edge lines (white, solid)
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(10, 0, 8, 1024);
  ctx.fillRect(494, 0, 8, 1024);
  // Lane dashes
  ctx.fillStyle = "#cccccc";
  for (let y = 0; y < 1024; y += 64) {
    ctx.fillRect(170, y, 6, 32); // left lane divider
    ctx.fillRect(336, y, 6, 32); // right lane divider
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 10);
  return tex;
}

export default function HighwayRush() {
  const mountRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<any>(null);
  const st = useRef({
    speed: INIT_SPEED, score: 0, distance: 0,
    targetLane: 1, gameOver: false, started: false, shake: 0,
  });
  // Track if D-pad was just tapped (to prevent swipe handler from interfering)

  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);
  const [speed, setSpeed] = useState(INIT_SPEED);

  const initGame = useCallback(() => {
    const mount = mountRef.current;
    if (!mount) return;
    while (mount.firstChild) mount.removeChild(mount.firstChild);
    const W = mount.clientWidth, H = mount.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.Fog(0x87ceeb, 80, 180);

    const camera = new THREE.PerspectiveCamera(65, W / H, 0.1, 250);
    camera.position.set(0, 6, 10);
    camera.lookAt(0, 0, -20);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1);
    sun.position.set(10, 20, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 0.5; sun.shadow.camera.far = 120;
    sun.shadow.camera.left = -40; sun.shadow.camera.right = 40;
    sun.shadow.camera.top = 40; sun.shadow.camera.bottom = -40;
    scene.add(sun);

    // Road with scrolling texture
    const roadTex = makeRoadTexture();
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(LANE_W * 3.6, 300),
      new THREE.MeshPhongMaterial({ map: roadTex })
    );
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    scene.add(road);

    // Ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(300, 300),
      new THREE.MeshPhongMaterial({ color: 0x2d5a27 })
    );
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01;
    ground.receiveShadow = true; scene.add(ground);

    // Guardrails
    const half = (LANE_W * 3.6) / 2;
    [-half - 0.5, half + 0.5].forEach((x) => {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.8, 300),
        new THREE.MeshPhongMaterial({ color: 0xaaaaaa, shininess: 60 })
      );
      rail.position.set(x, 0.4, 0); scene.add(rail);
    });

    // Scrolling trees
    const trunkGeo = new THREE.CylinderGeometry(0.15, 0.2, 2, 6);
    const trunkMat = new THREE.MeshPhongMaterial({ color: 0x5c3a1e });
    const leavesGeo = new THREE.SphereGeometry(0.8, 6, 6);
    const leavesMat = new THREE.MeshPhongMaterial({ color: 0x228b22 });
    const trees: { trunk: THREE.Mesh; leaves: THREE.Mesh; off: number; side: number; xOff: number }[] = [];
    for (let i = 0; i < 40; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const trunk = new THREE.Mesh(trunkGeo, trunkMat); trunk.castShadow = true; scene.add(trunk);
      const leaves = new THREE.Mesh(leavesGeo, leavesMat); leaves.castShadow = true; scene.add(leaves);
      trees.push({ trunk, leaves, off: -150 + i * 8, side, xOff: (i * 3.7) % 5 });
    }

    // Sun — large glowing sphere in the distance
    const sunGeo = new THREE.SphereGeometry(6, 32, 32);
    const sunMat = new THREE.MeshPhongMaterial({
      color: 0xffcc33, emissive: 0xff8800, emissiveIntensity: 1.2, shininess: 100
    });
    const sunSphere = new THREE.Mesh(sunGeo, sunMat);
    sunSphere.position.set(30, 40, -80);
    scene.add(sunSphere);

    // Clouds
    const clouds: { group: THREE.Group; off: number; baseX: number; baseY: number }[] = [];
    for (let i = 0; i < 10; i++) {
      const cloud = makeCloud();
      const cx = -40 + Math.random() * 80;
      const cy = 20 + Math.random() * 15;
      const cz = -150 + Math.random() * 150;
      const sc = 2 + Math.random() * 2.5;
      cloud.scale.set(sc, sc * 0.6, sc);
      cloud.position.set(cx, cy, cz);
      scene.add(cloud);
      clouds.push({ group: cloud, off: -cz, baseX: cx, baseY: cy });
    }

    // Player
    const player = makeCar(0xf1c40f, true);
    player.position.set(0, 0, 0);
    scene.add(player);

    const s = st.current;
    s.speed = INIT_SPEED; s.score = 0; s.distance = 0;
    s.targetLane = 1; s.gameOver = false; s.started = false; s.shake = 0;

    gameRef.current = { renderer, scene, camera, player, roadTex, trees, clouds, half, traffic: [] as THREE.Group[] };
    renderer.render(scene, camera);
  }, []);

  const startGame = useCallback(() => {
    const g = gameRef.current; if (!g) return;
    g.traffic.forEach((c: THREE.Group) => g.scene.remove(c));
    g.traffic = [];
    const s = st.current;
    s.speed = INIT_SPEED; s.score = 0; s.distance = 0;
    s.targetLane = 1; s.gameOver = false; s.started = true; s.shake = 0;
    g.player.position.set(0, 0, 0); g.player.rotation.set(0, 0, 0);
    setGameOver(false); setStarted(true); setScore(0); setSpeed(INIT_SPEED);
  }, []);

  const changeLane = useCallback((dir: number) => {
    const s = st.current;
    if (s.gameOver || !s.started) return;
    const next = s.targetLane + dir;
    if (next >= 0 && next <= 2) s.targetLane = next;
  }, []);

  // Game loop
  useEffect(() => {
    initGame();
    const g = gameRef.current; if (!g) return;
    let lastSpawn = 0;
    const clock = new THREE.Clock();

    function tick() {
      requestAnimationFrame(tick);
      const s = st.current;

      if (s.started && !s.gameOver) {
        clock.getDelta(); // keep clock ticking
        s.distance += s.speed;
        s.score = Math.floor(s.distance);
        s.speed = Math.min(MAX_SPEED, s.speed + SPEED_INC);
        if (s.score % 3 === 0) { setScore(s.score); setSpeed(s.speed); }

        // Scroll road texture
        g.roadTex.offset.y += s.speed * 0.015;

        // Scroll trees
        for (const t of g.trees) {
          t.off -= s.speed;
          if (t.off < -20) t.off += 200;
          const tx = t.side * (g.half + 2 + t.xOff);
          t.trunk.position.set(tx, 1, -t.off);
          t.leaves.position.set(tx, 2.5, -t.off);
        }

        // Scroll clouds (slower parallax — trees speed * 0.3)
        for (const c of g.clouds) {
          c.off -= s.speed * 0.3;
          if (c.off < -20) c.off += 200;
          c.group.position.z = -c.off;
        }

        // Steer player
        const targetX = LANES[s.targetLane];
        g.player.position.x += (targetX - g.player.position.x) * 0.15;
        const lean = (targetX - g.player.position.x) * 0.2;
        g.player.rotation.z += (lean - g.player.rotation.z) * 0.12;
        if (s.shake > 0) {
          g.player.position.x += (Math.random() - 0.5) * s.shake;
          s.shake *= 0.9;
        }

        // Traffic
        for (let i = g.traffic.length - 1; i >= 0; i--) {
          const car = g.traffic[i];
          car.position.z += s.speed * 1.5;
          if (car.position.z > 20) { g.scene.remove(car); g.traffic.splice(i, 1); continue; }
          const dx = Math.abs(g.player.position.x - car.position.x);
          const dz = Math.abs(g.player.position.z - car.position.z);
          if (dx < 1.5 && dz < 3.2) {
            s.gameOver = true; setGameOver(true); setStarted(false);
            setHighScore((p) => Math.max(p, s.score)); s.shake = 0.5; break;
          }
        }

        // Spawn
        if (s.distance - lastSpawn > 18 + Math.random() * 12) {
          lastSpawn = s.distance;
          const lane = Math.floor(Math.random() * 3);
          const car = spawnTrafficVehicle();
          car.position.set(LANES[lane], 0, -120 - Math.random() * 20);
          g.scene.add(car); g.traffic.push(car);
          if (Math.random() < 0.35) {
            const l2 = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
            const car2 = spawnTrafficVehicle();
            car2.position.set(LANES[l2], 0, -115 - Math.random() * 15);
            g.scene.add(car2); g.traffic.push(car2);
          }
        }

        // Camera
        g.camera.position.x += (g.player.position.x * 0.3 - g.camera.position.x) * 0.05;
        g.camera.lookAt(g.player.position.x * 0.4, 0, -20);
      }

      g.renderer.render(g.scene, g.camera);
    }
    tick();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") changeLane(-1);
      if (e.key === "ArrowRight" || e.key === "d") changeLane(1);
      if (e.key === " " || e.key === "Enter") { const s = st.current; if (s.gameOver || !s.started) startGame(); }
    };
    window.addEventListener("keydown", onKey);

    const onResize = () => {
      if (!mountRef.current || !g.renderer || !g.camera) return;
      g.camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
      g.camera.updateProjectionMatrix();
      g.renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      g.renderer.dispose();
    };
  }, [initGame, changeLane, startGame]);

  // D-pad handlers (isolated from canvas swipe)
  const handleDpad = useCallback((dir: number) => {
    changeLane(dir);
  }, [changeLane]);

  const handleDpadStart = useCallback(() => {
    const s = st.current;
    if (!s.started || s.gameOver) startGame();
  }, [startGame]);

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-2 sm:p-4 select-none">
      <Link href="/" className="text-[#2eaadc] hover:text-[#37352f] mb-2 sm:mb-4 text-sm">← Back</Link>
      <div className="w-full max-w-2xl">
        <div className="flex justify-between items-center mb-2 px-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#37352f]">🏎️ Highway Rush</h1>
          <div className="text-right">
            <p className="text-[#787774] text-sm">Score: <span className="font-bold text-[#2eaadc]">{score}</span></p>
            {highScore > 0 && <p className="text-[#b4b4b0] text-xs">Best: <span className="text-[#2eaadc]">{highScore}</span></p>}
          </div>
        </div>
        <div className="mb-2 px-2">
          <div className="flex items-center gap-2">
            <span className="text-[#787774] text-xs">Speed</span>
            <div className="flex-1 h-2 bg-[#e3e2de] rounded-[4px] overflow-hidden">
              <div className="h-full bg-[#2eaadc] transition-all duration-300 rounded-[4px]"
                style={{ width: `${((speed - INIT_SPEED) / (MAX_SPEED - INIT_SPEED)) * 100}%` }} />
            </div>
            <span className="text-[#787774] text-xs font-mono">{Math.floor(speed * 120)} km/h</span>
          </div>
        </div>

        {/* 3D Canvas — no touch handlers, keyboard only on PC */}
        <div ref={mountRef}
          className="w-full rounded-[4px] overflow-hidden border border-[#e3e2de]"
          style={{ height: "min(55vh, 420px)" }} />

        {!started && !gameOver && (
          <div className="text-center mt-4">
            <p className="text-[#787774] text-sm mb-3">🎮 Use arrow keys or buttons below</p>
            <button onClick={startGame}
              className="px-8 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] text-lg transition-colors">
              🏁 Start Race
            </button>
          </div>
        )}

        {gameOver && (
          <div className="text-center mt-4">
            <div className="bg-white border border-[#e3e2de] rounded-[4px] p-4 mb-3 inline-block">
              <p className="text-[#37352f] text-xl font-bold">💥 Crash!</p>
              <p className="text-[#787774] mt-1">Score: <span className="font-bold text-[#2eaadc]">{score}</span></p>
              {score >= highScore && score > 0 && <p className="text-[#2eaadc] text-sm mt-1">🏆 New High Score!</p>}
            </div><br />
            <button onClick={startGame}
              className="px-8 py-3 bg-[#37352f] hover:bg-[#2eaadc] text-white rounded-[4px] text-lg transition-colors">
              🔄 Play Again
            </button>
          </div>
        )}

        {/* Mobile D-pad — onClick only */}
        <div className="flex justify-center mt-4 sm:hidden">
          <div className="flex gap-4 items-center">
            <button
              onClick={() => handleDpad(-1)}
              className="w-16 h-16 rounded-[4px] bg-white border border-[#d3d2ce] flex items-center justify-center text-[#37352f] text-2xl active:bg-[#f7f6f3]">
              ◀
            </button>
            <button
              onClick={handleDpadStart}
              className="w-14 h-14 rounded-[4px] bg-white border border-[#d3d2ce] flex items-center justify-center text-[#37352f] text-lg active:bg-[#f7f6f3]">
              {gameOver || !started ? "▶" : "⏸"}
            </button>
            <button
              onClick={() => handleDpad(1)}
              className="w-16 h-16 rounded-[4px] bg-white border border-[#d3d2ce] flex items-center justify-center text-[#37352f] text-2xl active:bg-[#f7f6f3]">
              ▶
            </button>
          </div>
        </div>

        <p className="text-[#b4b4b0] text-xs text-center mt-3 hidden sm:block">Left/Right arrow keys or A/D · Space to start</p>
      </div>
    </main>
  );
}
