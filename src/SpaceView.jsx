import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { projects } from './data/projects.js';

const LOCAL_UP = new THREE.Vector3(0, 1, 0);
const LOCAL_FORWARD = new THREE.Vector3(0, 0, 1);
const TMP_BILLBOARD_UP = new THREE.Vector3();
const TMP_BILLBOARD_FORWARD = new THREE.Vector3();
const TMP_BILLBOARD_RIGHT = new THREE.Vector3();
const TMP_BILLBOARD_FALLBACK = new THREE.Vector3();
const TMP_BILLBOARD_MATRIX = new THREE.Matrix4();
const TMP_WORLD_BANNER_POS = new THREE.Vector3();

const ATMOSPHERE_VERTEX_SHADER = `
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vWorldPos = worldPosition.xyz;
    vViewDir = cameraPosition - worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const ATMOSPHERE_FRAGMENT_SHADER = `
  uniform vec3 uColor;
  uniform vec3 uDuskColor;
  uniform vec3 uNightColor;
  uniform vec3 uSunPosition;
  uniform float uRimPower;
  uniform float uGlowStrength;
  uniform float uTwilightStrength;
  uniform float uNightStrength;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;

  void main() {
    vec3 normalDir = normalize(vWorldNormal);
    vec3 viewDir = normalize(vViewDir);
    vec3 lightDir = normalize(uSunPosition - vWorldPos);
    float rim = pow(1.0 - max(dot(normalDir, viewDir), 0.0), uRimPower);
    float ndl = dot(normalDir, lightDir);
    float twilight = 1.0 - smoothstep(0.0, 0.33, abs(ndl));
    float night = smoothstep(0.16, -0.58, ndl);
    vec3 glowColor = mix(uColor, uDuskColor, min(1.0, twilight * uTwilightStrength));
    glowColor = mix(glowColor, uNightColor, min(1.0, night * uNightStrength));
    float alpha = rim * (
      0.06 * uGlowStrength +
      twilight * 0.24 * uTwilightStrength +
      night * 0.24 * uNightStrength
    );
    gl_FragColor = vec4(glowColor, alpha);
  }
`;

function orientHalfBillboard(object, worldPosition, surfaceNormal, cameraPosition) {
  const yAxis = TMP_BILLBOARD_UP.copy(surfaceNormal).normalize();
  const zAxis = TMP_BILLBOARD_FORWARD.subVectors(cameraPosition, worldPosition);
  zAxis.addScaledVector(yAxis, -zAxis.dot(yAxis));

  if (zAxis.lengthSq() < 1e-6) {
    TMP_BILLBOARD_FALLBACK.set(0, 1, 0);
    if (Math.abs(TMP_BILLBOARD_FALLBACK.dot(yAxis)) > 0.96) {
      TMP_BILLBOARD_FALLBACK.set(1, 0, 0);
    }
    zAxis.crossVectors(TMP_BILLBOARD_FALLBACK, yAxis).normalize();
  } else {
    zAxis.normalize();
  }

  const xAxis = TMP_BILLBOARD_RIGHT.crossVectors(yAxis, zAxis).normalize();
  TMP_BILLBOARD_MATRIX.makeBasis(xAxis, yAxis, zAxis);
  object.quaternion.setFromRotationMatrix(TMP_BILLBOARD_MATRIX);
}

function createAtmosphereMaterial(color, options = {}) {
  const baseColor = new THREE.Color(color);
  const baseHsl = {};
  baseColor.getHSL(baseHsl);
  const duskColor = new THREE.Color().setHSL(
    (baseHsl.h + 0.56) % 1,
    Math.min(1, baseHsl.s * 0.9 + 0.22),
    Math.min(0.8, baseHsl.l + 0.28)
  );
  const nightColor = baseColor.clone().lerp(new THREE.Color('#9bd5ff'), 0.58);
  const {
    rimPower = 2.15,
    glowStrength = 1,
    twilightStrength = 1,
    nightStrength = 1,
  } = options;

  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: baseColor },
      uDuskColor: { value: duskColor },
      uNightColor: { value: nightColor },
      uSunPosition: { value: new THREE.Vector3(0, 0, 0) },
      uRimPower: { value: rimPower },
      uGlowStrength: { value: glowStrength },
      uTwilightStrength: { value: twilightStrength },
      uNightStrength: { value: nightStrength },
    },
    vertexShader: ATMOSPHERE_VERTEX_SHADER,
    fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
}

// ===== PROJECTION BANNER TEXTURE =====
function createBannerTexture(text, subtext, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 200;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(5, 5, 16, 0.90)';
  ctx.fillRect(0, 0, 360, 200);

  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, 352, 192);

  ctx.fillStyle = color;
  ctx.font = 'bold 18px monospace';
  ctx.fillText(`> ${text}`, 14, 26);

  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.moveTo(14, 34); ctx.lineTo(346, 34);
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (subtext) {
    ctx.fillStyle = 'rgba(161, 161, 170, 0.75)';
    ctx.font = '12px monospace';
    const words = subtext.split(' ');
    let line = '';
    let y = 50;
    for (const word of words) {
      const test = line + word + ' ';
      if (ctx.measureText(test).width > 332) {
        ctx.fillText(line.trim(), 14, y);
        line = word + ' ';
        y += 18;
        if (y > 150) break;
      } else {
        line = test;
      }
    }
    ctx.fillText(line.trim(), 14, y);
  }

  ctx.fillStyle = '#3f3f46';
  ctx.font = '11px monospace';
  ctx.fillText('[ click planet to explore ]', 14, 188);

  return new THREE.CanvasTexture(canvas);
}

// ===== MAIN COMPONENT =====
export function SpaceView({ theme }) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const keysRef = useRef(new Set());
  const shipVelRef = useRef({ x: 0, z: 0 });
  const shipAngleRef = useRef(Math.PI);
  const cameraAngleRef = useRef(Math.PI);
  const cameraPitchRef = useRef(0.34);
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef({ x: 0, y: 0 });

  const [selected, setSelected] = useState(null);
  const [hoveredPlanet, setHoveredPlanet] = useState(null);
  const [hoveredPos, setHoveredPos] = useState({ x: 0, y: 0 });
  const [hudInfo, setHudInfo] = useState({ speed: 0, pos: { x: 0, z: 0 } });

  const getThemeColors = useCallback(() => {
    switch (theme) {
      case 'hacker':
        return {
          primary: '#4ade80',
          secondary: '#22d3ee',
          particle: '#4ade80',
          sunLight: '#fff4c2',
          engineCore: '#a3e635',
          trail: '#fb923c',
          shipGlow: '#14532d',
        };
      case 'retro':
        return {
          primary: '#fbbf24',
          secondary: '#f97316',
          particle: '#fbbf24',
          sunLight: '#fff1b3',
          engineCore: '#06b6d4',
          trail: '#f97316',
          shipGlow: '#78350f',
        };
      default:
        return {
          primary: '#c084fc',
          secondary: '#a78bfa',
          particle: '#c084fc',
          sunLight: '#f8f2ff',
          engineCore: '#f97316',
          trail: '#fb7185',
          shipGlow: '#581c87',
        };
    }
  }, [theme]);

  // Planet data 鈥?spread across a large galaxy (~卤35 units)
  const planetDefs = [
    { name: 'Alien Forge', type: 'project', projectIdx: 0, subtext: 'Strategic resource management game with colony building & dynamic weather.', color: '#c084fc', radius: 0.6, pos: [22, -3, -10], azimuth: 0.3, elevation: 0.55 },
    { name: 'LSTM Sim', type: 'project', projectIdx: 2, subtext: 'LSTM-based particle classification for physics simulation.', color: '#4ade80', radius: 0.5, pos: [-25, 2, 8], azimuth: 2.1, elevation: 0.3 },
    { name: 'About Me', type: 'about', subtext: 'Game Dev & AI Researcher @ SJTU. Building systems that are both fun AND smart.', color: '#22d3ee', radius: 0.55, pos: [0, 5, -32], azimuth: 0.0, elevation: 0.7 },
    { name: 'Answer Quest', type: 'project', projectIdx: 1, subtext: 'Educational web app combining trivia with RPG progression.', color: '#fbbf24', radius: 0.45, pos: [-18, -4, -22], azimuth: 4.5, elevation: 0.2 },
    { name: 'Skills', type: 'skills', subtext: 'Unity 85% | C++ 80% | Python 80% | PyTorch 75% | Git 85%', color: '#f97316', radius: 0.52, pos: [32, 3, 18], azimuth: 1.2, elevation: 0.8 },
    { name: 'Contact', type: 'contact', subtext: 'GitHub: github.com/xplon  |  Email: xplon-wu@sjtu.edu.cn  |  Shanghai, China', color: '#f87171', radius: 0.48, pos: [-12, 6, 28], azimuth: 3.5, elevation: 0.15 },
    { name: 'CG Homework', type: 'project', projectIdx: 3, subtext: 'Ray tracing, global illumination & advanced rendering techniques.', color: '#818cf8', radius: 0.55, pos: [15, -5, 35], azimuth: 0.8, elevation: 0.6 },
    { name: 'QQ Bot', type: 'project', projectIdx: 4, subtext: 'Automated bot with NLP, group management & custom commands.', color: '#e879f9', radius: 0.42, pos: [-30, 1, -18], azimuth: 5.2, elevation: 0.4 },
  ];

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const colors = getThemeColors();

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#030308');

    // Camera
    const camera = new THREE.PerspectiveCamera(55, container.clientWidth / container.clientHeight, 0.1, 1000);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Sun point light at world origin 鈥?sole light source for shading
    const hemiLight = new THREE.HemisphereLight(0x7c93c9, 0x020309, 0.045);
    scene.add(hemiLight);

    const sunLight = new THREE.PointLight(new THREE.Color(colors.sunLight), 2.6, 0, 0);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    // Sun group at origin (purely visual 鈥?MeshBasicMaterial ignores lighting)
    const sunGroup = new THREE.Group();
    const sunGeo = new THREE.SphereGeometry(2.5, 32, 32);
    const sunMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colors.primary),
      toneMapped: false,
    });
    const sunGlowMats = [];
    sunGroup.add(new THREE.Mesh(sunGeo, sunMat));
    for (let i = 1; i <= 4; i++) {
      const cg = new THREE.SphereGeometry(2.5 + i * 0.5, 32, 32);
      const cm = new THREE.MeshBasicMaterial({
        color: new THREE.Color(colors.primary),
        transparent: true,
        opacity: 0.08 / i,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      sunGlowMats.push(cm);
      sunGroup.add(new THREE.Mesh(cg, cm));
    }
    scene.add(sunGroup);

    // Starfield
    const starGeo = new THREE.BufferGeometry();
    const starCount = 4000;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 400;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 400;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 400;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: new THREE.Color(colors.particle),
      size: 0.12,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      toneMapped: false,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    // ===== SPACESHIP =====
    const shipGroup = new THREE.Group();

    // Body
    const bodyMat = new THREE.MeshLambertMaterial({
      color: 0xcfd8e6,
      emissive: new THREE.Color(colors.shipGlow),
      emissiveIntensity: 0.22,
    });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.6, 4), bodyMat);
    body.rotation.x = Math.PI / 2;
    shipGroup.add(body);

    // Wings
    const wingMat = new THREE.MeshLambertMaterial({
      color: 0x8893a3,
      emissive: new THREE.Color(colors.shipGlow),
      emissiveIntensity: 0.12,
    });
    const wings = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.04, 0.28), wingMat);
    wings.position.z = -0.1;
    shipGroup.add(wings);

    // Engine sphere (flickers when moving)
    const engineMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colors.engineCore),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const engine = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), engineMat);
    engine.position.z = -0.35;
    shipGroup.add(engine);

    // Engine trail group (separate so we can manage each particle)
    const trailGroup = new THREE.Group();
    trailGroup.position.z = -0.4;
    shipGroup.add(trailGroup);

    // 12 trail particles
    const TRAIL_COUNT = 12;
    const trailPositions = new Float32Array(TRAIL_COUNT * 3);
    const trailOpacities = new Float32Array(TRAIL_COUNT);
    const trailVelocities = new Float32Array(TRAIL_COUNT * 3);
    for (let i = 0; i < TRAIL_COUNT; i++) {
      trailOpacities[i] = 0;
      trailVelocities[i * 3] = (Math.random() - 0.5) * 0.04;
      trailVelocities[i * 3 + 1] = (Math.random() - 0.5) * 0.04;
      trailVelocities[i * 3 + 2] = -(0.05 + Math.random() * 0.15);
    }
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    const trailMat = new THREE.PointsMaterial({
      color: new THREE.Color(colors.trail),
      size: 0.09,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    trailGroup.add(new THREE.Points(trailGeo, trailMat));

    shipGroup.position.set(0, 0, 12);
    scene.add(shipGroup);

    sceneRef.current = {
      scene,
      planets: [],
      sunLight,
      sunMat,
      sunGlowMats,
      engineMat,
      trailMat,
      starMat,
      bodyMat,
      wingMat,
      trailPositions,
      trailOpacities,
      trailVelocities,
      trailGeo,
    };

    // ===== BUILD PLANETS =====
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const planets = [];
    const shipPos = { x: 0, z: 12 };

    for (let i = 0; i < planetDefs.length; i++) {
      const pd = planetDefs[i];
      const group = new THREE.Group();

      // Planet sphere 鈥?MeshStandardMaterial responds to PointLight from sun
      const sphereGeo = new THREE.SphereGeometry(pd.radius, 48, 48);
      const sphereMat = new THREE.MeshLambertMaterial({
        color: new THREE.Color(pd.color),
        emissive: new THREE.Color(pd.color),
        emissiveIntensity: 0.008,
      });
      const sphere = new THREE.Mesh(sphereGeo, sphereMat);
      group.add(sphere);

      const atmoGeo = new THREE.SphereGeometry(pd.radius * 1.08, 32, 32);
      const atmoMat = createAtmosphereMaterial(pd.color, {
        rimPower: 1.7,
        glowStrength: 1.35,
        twilightStrength: 1.95,
        nightStrength: 1.15,
      });
      group.add(new THREE.Mesh(atmoGeo, atmoMat));

      const haloGeo = new THREE.SphereGeometry(pd.radius * 1.22, 32, 32);
      const haloMat = createAtmosphereMaterial(pd.color, {
        rimPower: 3.2,
        glowStrength: 0.9,
        twilightStrength: 1.4,
        nightStrength: 1.3,
      });
      group.add(new THREE.Mesh(haloGeo, haloMat));

      const phi = pd.azimuth;
      const theta = pd.elevation * Math.PI;
      const featureNormal = new THREE.Vector3(
        Math.sin(theta) * Math.cos(phi),
        Math.cos(theta),
        Math.sin(theta) * Math.sin(phi)
      ).normalize();

      const bannerHeight = THREE.MathUtils.clamp(pd.radius * 1.28, 0.62, 0.84);
      const bannerWidth = bannerHeight * 1.7;
      const beamHeight = bannerHeight * 0.72;
      const bannerBottomOffset = beamHeight;
      const bannerCenterOffset = bannerBottomOffset + bannerHeight * 0.5;
      const beamBaseRadius = bannerWidth * 0.28;

      const beamGeo = new THREE.CylinderGeometry(0.015, beamBaseRadius, beamHeight, 4, 1, true);
      const beamMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(pd.color),
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.copy(featureNormal).multiplyScalar(pd.radius + beamHeight * 0.5);
      beam.quaternion.setFromUnitVectors(LOCAL_UP, featureNormal.clone().multiplyScalar(-1));
      group.add(beam);

      const beamBaseGeo = new THREE.CircleGeometry(beamBaseRadius * 0.66, 20);
      const beamBaseMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(pd.color),
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      const beamBase = new THREE.Mesh(beamBaseGeo, beamBaseMat);
      beamBase.position.copy(featureNormal).multiplyScalar(pd.radius + 0.02);
      beamBase.quaternion.setFromUnitVectors(LOCAL_FORWARD, featureNormal);
      group.add(beamBase);

      const bannerTex = createBannerTexture(pd.name, pd.subtext || '', pd.color);
      const bannerGeo = new THREE.PlaneGeometry(bannerWidth, bannerHeight);
      const bannerMat = new THREE.MeshBasicMaterial({
        map: bannerTex,
        transparent: true,
        side: THREE.DoubleSide,
        opacity: 0.96,
        depthWrite: false,
        toneMapped: false,
      });
      const banner = new THREE.Mesh(bannerGeo, bannerMat);
      banner.position.copy(featureNormal).multiplyScalar(pd.radius + bannerCenterOffset);
      group.add(banner);

      // Position planet in world
      group.position.set(pd.pos[0], pd.pos[1], pd.pos[2]);
      scene.add(group);

      sphere.userData = {
        name: pd.name,
        type: pd.type,
        color: pd.color,
        group,
        sphereMat,
        banner,
        beam,
        beamMat,
        atmoMat,
        haloMat,
        featureNormal,
        bannerCenterOffset,
        pd,
      };
      planets.push(sphere);
    }

    sceneRef.current.planets = planets;

    // Keyboard input
    const onKeyDown = (e) => {
      keysRef.current.add(e.key.toLowerCase());
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    };
    const onKeyUp = (e) => keysRef.current.delete(e.key.toLowerCase());
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Mouse drag for camera look
    const onMouseDown = (e) => {
      isDraggingRef.current = true;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const onMouseMove = (e) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastMouseRef.current.x;
      const dy = e.clientY - lastMouseRef.current.y;
      cameraAngleRef.current -= dx * 0.005;
      cameraPitchRef.current = THREE.MathUtils.clamp(cameraPitchRef.current + dy * 0.004, 0.12, 1.05);
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const onMouseUp = () => { isDraggingRef.current = false; };
    renderer.domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // Click for planet interaction
    const handleClick = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(planets);
      if (hits.length > 0) {
        const ud = hits[0].object.userData;
        const data = ud.type === 'project' ? projects[ud.pd.projectIdx] : null;
        setSelected({ type: ud.type, data, name: ud.name, color: ud.color });
      }
    };

    const handleMouseMoveInteractive = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(planets);
      if (hits.length > 0) {
        const ud = hits[0].object.userData;
        setHoveredPlanet({ type: ud.type, name: ud.name, color: ud.color });
        setHoveredPos({ x: event.clientX - rect.left, y: event.clientY - rect.top });
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoveredPlanet(null);
        renderer.domElement.style.cursor = 'default';
      }
    };

    renderer.domElement.addEventListener('click', handleClick);
    renderer.domElement.addEventListener('mousemove', handleMouseMoveInteractive);

    // Scroll zoom
    const onWheel = (e) => {
      e.preventDefault();
      sceneRef.current.scrollDelta = (sceneRef.current.scrollDelta || 0) + e.deltaY * 0.01;
    };
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
    sceneRef.current.scrollDelta = 0;

    // Camera settings
    const CAM_DIST_MIN = 4;
    const CAM_DIST_MAX = 40;
    const CAM_DIST_DEFAULT = 10;
    let camDist = CAM_DIST_DEFAULT;

    // Boundary
    const BOUNDARY = 88;
    const SOFT_BOUNDARY = 45;
    const SPRING_STIFFNESS = 0.0012;
    const RADIAL_DAMPING_OUT = 0.28;
    const RADIAL_DAMPING_IN = 0.08;

    // Animate
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const time = Date.now() * 0.001;

      // === SHIP MOVEMENT (camera-relative) ===
      const accel = 0.014;
      const friction = 0.935;
      const maxSpeed = 0.105;
      const camAngle = cameraAngleRef.current;
      const camPitch = cameraPitchRef.current;

      // Forward = direction camera faces
      const fwdX = Math.sin(camAngle);
      const fwdZ = Math.cos(camAngle);
      // Right = perpendicular to forward
      const rightX = Math.cos(camAngle);
      const rightZ = -Math.sin(camAngle);

      let vx = shipVelRef.current.x;
      let vz = shipVelRef.current.z;
      const keys = keysRef.current;

      if (keys.has('w') || keys.has('arrowup')) { vx -= fwdX * accel; vz -= fwdZ * accel; }
      if (keys.has('s') || keys.has('arrowdown')) { vx += fwdX * accel; vz += fwdZ * accel; }
      if (keys.has('a') || keys.has('arrowleft')) { vx -= rightX * accel; vz -= rightZ * accel; }
      if (keys.has('d') || keys.has('arrowright')) { vx += rightX * accel; vz += rightZ * accel; }

      vx *= friction;
      vz *= friction;
      vx = Math.max(-maxSpeed, Math.min(maxSpeed, vx));
      vz = Math.max(-maxSpeed, Math.min(maxSpeed, vz));

      const dist = Math.sqrt(shipPos.x * shipPos.x + shipPos.z * shipPos.z);
      if (dist > SOFT_BOUNDARY) {
        const nx = shipPos.x / dist;
        const nz = shipPos.z / dist;
        const penetration = dist - SOFT_BOUNDARY;
        const radialSpeed = vx * nx + vz * nz;
        const dampingCoeff = radialSpeed > 0 ? RADIAL_DAMPING_OUT : RADIAL_DAMPING_IN;
        const dampingForce = radialSpeed * dampingCoeff;
        const springForce = penetration * SPRING_STIFFNESS;

        vx -= nx * (springForce + dampingForce);
        vz -= nz * (springForce + dampingForce);
      }

      let nextX = shipPos.x + vx;
      let nextZ = shipPos.z + vz;
      const nextDist = Math.sqrt(nextX * nextX + nextZ * nextZ);
      if (nextDist > BOUNDARY) {
        const nx = nextX / nextDist;
        const nz = nextZ / nextDist;
        const overflow = nextDist - BOUNDARY;

        nextX -= nx * overflow;
        nextZ -= nz * overflow;

        const radialSpeed = vx * nx + vz * nz;
        if (radialSpeed > 0) {
          vx -= nx * radialSpeed * 0.85;
          vz -= nz * radialSpeed * 0.85;
        }
      }

      shipVelRef.current = { x: vx, z: vz };
      shipPos.x = nextX;
      shipPos.z = nextZ;
      shipGroup.position.x = shipPos.x;
      shipGroup.position.z = shipPos.z;

      // Ship faces direction of movement
      const speed = Math.sqrt(vx * vx + vz * vz);
      if (speed > 0.002) {
        const targetAngle = Math.atan2(vx, vz);
        shipAngleRef.current = THREE.MathUtils.lerp(shipAngleRef.current, targetAngle, 0.1);
        shipGroup.rotation.y = shipAngleRef.current;
      }

      // Engine flicker + trail
      const isMoving = speed > 0.005;
      const engineIntensity = isMoving ? (0.3 + Math.sin(time * 15) * 0.15 + Math.random() * 0.2) : 0.0;
      engine.material.opacity = engineIntensity;
      engine.scale.setScalar(isMoving ? (0.6 + speed / maxSpeed * 0.8) : 0.1);

      // Trail particles
      const { trailPositions: tp, trailOpacities: to, trailVelocities: tv, trailGeo: tg, trailMat: tm } = sceneRef.current;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        to[i] -= 0.02;
        if (to[i] <= 0 && isMoving) {
          // Respawn particle at engine
          tp[i * 3] = (Math.random() - 0.5) * 0.12;
          tp[i * 3 + 1] = (Math.random() - 0.5) * 0.12;
          tp[i * 3 + 2] = 0;
          tv[i * 3] = (Math.random() - 0.5) * 0.035;
          tv[i * 3 + 1] = (Math.random() - 0.5) * 0.06;
          tv[i * 3 + 2] = -(0.1 + Math.random() * 0.18 + speed * 1.6);
          to[i] = 0.45 + Math.random() * 0.35;
        }
        tp[i * 3] += tv[i * 3];
        tp[i * 3 + 1] += tv[i * 3 + 1];
        tp[i * 3 + 2] += tv[i * 3 + 2];
        tv[i * 3] *= 0.95;
        tv[i * 3 + 1] *= 0.95;
        tv[i * 3 + 2] *= 0.95;
      }
      tm.opacity = isMoving ? 0.7 : 0.0;
      tm.size = isMoving ? (0.08 + speed / maxSpeed * 0.06) : 0.08;
      tg.attributes.position.needsUpdate = true;

      // === CAMERA (third-person, centered on ship) ===
      if (sceneRef.current.scrollDelta) {
        camDist = Math.max(CAM_DIST_MIN, Math.min(CAM_DIST_MAX, camDist - sceneRef.current.scrollDelta * 0.02));
        sceneRef.current.scrollDelta *= 0.8;
        if (Math.abs(sceneRef.current.scrollDelta) < 0.01) sceneRef.current.scrollDelta = 0;
      }

      const horizontalDist = Math.cos(camPitch) * camDist;
      const cx = shipPos.x + Math.sin(camAngle) * horizontalDist;
      const cz = shipPos.z + Math.cos(camAngle) * horizontalDist;
      const cy = 0.8 + Math.sin(camPitch) * camDist;

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, cx, 0.05);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, cy, 0.05);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, cz, 0.05);
      // Look at ship CENTER
      camera.lookAt(shipPos.x, 0, shipPos.z);

      // Planet rotation + billboard faces camera (rotates around surface normal axis only)
      planets.forEach((p) => {
        p.rotation.y += 0.003;
        if (p.userData.beamMat) {
          p.userData.beamMat.opacity = 0.14 + (Math.sin(time * 2.2 + p.userData.pd.radius * 11) + 1) * 0.03;
        }
        const banner = p.userData.banner;
        if (banner) {
          TMP_WORLD_BANNER_POS.copy(p.parent.position).addScaledVector(
            p.userData.featureNormal,
            p.userData.pd.radius + p.userData.bannerCenterOffset
          );
          orientHalfBillboard(banner, TMP_WORLD_BANNER_POS, p.userData.featureNormal, camera.position);
        }
      });

      // Sun pulse
      const pulse = 0.88 + Math.sin(time * 1.2) * 0.12;
      sunGroup.scale.setScalar(pulse);

      // Stars drift
      scene.children.forEach((c) => {
        if (c instanceof THREE.Points) {
          c.rotation.y += 0.00006;
          c.rotation.x += 0.00002;
        }
      });

      renderer.render(scene, camera);
      setHudInfo({ speed: Math.round(speed / maxSpeed * 100), pos: { x: Math.round(shipPos.x * 10) / 10, z: Math.round(shipPos.z * 10) / 10 } });
    };
    animate();

    const handleResize = () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      renderer.domElement.removeEventListener('click', handleClick);
      renderer.domElement.removeEventListener('mousemove', handleMouseMoveInteractive);
      renderer.domElement.removeEventListener('mousedown', onMouseDown);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  // Theme updates
  useEffect(() => {
    const colors = getThemeColors();
    const ref = sceneRef.current;
    if (!ref) return;
    if (ref.starMat) ref.starMat.color.set(colors.particle);
    if (ref.sunLight) ref.sunLight.color.set(colors.sunLight);
    if (ref.sunMat) ref.sunMat.color.set(colors.primary);
    if (ref.sunGlowMats) ref.sunGlowMats.forEach((mat) => mat.color.set(colors.primary));
    if (ref.engineMat) ref.engineMat.color.set(colors.engineCore);
    if (ref.trailMat) ref.trailMat.color.set(colors.trail);
    if (ref.bodyMat) ref.bodyMat.emissive.set(colors.shipGlow);
    if (ref.wingMat) ref.wingMat.emissive.set(colors.shipGlow);
  }, [getThemeColors]);

  return (
    <div className="space-section">
      <div className="space-hud">
        <span className="space-hud-title">GALAXY EXPLORER</span>
        <span className="space-hud-hint">
          WASD: fly &nbsp;|&nbsp; Drag: look &nbsp;|&nbsp; Scroll: zoom &nbsp;|&nbsp; Click planet: discover
        </span>
        <span className="space-hud-info">
          [{hudInfo.pos.x}, {hudInfo.pos.z}] &nbsp;{hudInfo.speed > 0 ? `${hudInfo.speed}%` : 'idle'}
        </span>
      </div>

      <div className="space-canvas" ref={containerRef} />

      {hoveredPlanet && (
        <div
          className="space-tooltip space-tooltip-planet"
          style={{
            left: hoveredPos.x + 16,
            top: hoveredPos.y - 8,
            borderColor: hoveredPlanet.color,
            boxShadow: `0 4px 20px rgba(0,0,0,0.5), 0 0 16px ${hoveredPlanet.color}44`,
          }}
        >
          <span className="space-tooltip-name" style={{ color: hoveredPlanet.color }}>
            {hoveredPlanet.name}
          </span>
          <span className="space-tooltip-hint">Click to explore</span>
        </div>
      )}

      {selected && (
        <div className="space-modal-overlay" onClick={() => setSelected(null)}>
          <div className="space-modal" onClick={(e) => e.stopPropagation()} style={{ '--modal-accent': selected.color }}>
            <button className="space-modal-close" onClick={() => setSelected(null)}>[X]</button>

            {selected.type === 'project' && selected.data && (
              <>
                <div className="space-modal-icon" style={{ borderColor: selected.color, color: selected.color }}>
                  {selected.data.name.charAt(0)}
                </div>
                <div className="space-modal-name" style={{ color: selected.color }}>/ {selected.data.name}</div>
                <div className="space-modal-desc">{selected.data.desc}</div>
                <div className="space-modal-tags">
                  {selected.data.tags.map((t) => <span key={t} className="tag">{t}</span>)}
                  {selected.data.status === 'active' && <span className="tag tag-green">active</span>}
                </div>
                <a className="space-modal-link" href={selected.data.github} target="_blank" rel="noopener noreferrer"
                  style={{ borderColor: selected.color, color: selected.color }}>
                  [View on GitHub]
                </a>
              </>
            )}

            {selected.type === 'about' && (
              <>
                <div className="space-modal-icon" style={{ borderColor: selected.color, color: selected.color }}>?</div>
                <div className="space-modal-name" style={{ color: selected.color }}>About Me</div>
                <div className="space-modal-desc">
                  Hi, I'm Wu You (鍚翠紭) 鈥?a game developer & AI researcher.<br /><br />
                  Currently pursuing my degree at Shanghai Jiao Tong University.<br />
                  I build systems that are both fun to play AND smart.<br /><br />
                  Right now working on Agentic & Skill systems research.
                </div>
              </>
            )}

            {selected.type === 'contact' && (
              <>
                <div className="space-modal-icon" style={{ borderColor: selected.color, color: selected.color }}>@</div>
                <div className="space-modal-name" style={{ color: selected.color }}>Contact</div>
                <div className="space-modal-desc">
                  GitHub: <a href="https://github.com/xplon" target="_blank" rel="noopener noreferrer">github.com/xplon</a><br />
                  Email: <a href="mailto:xplon-wu@sjtu.edu.cn">xplon-wu@sjtu.edu.cn</a><br />
                  Location: Shanghai, China
                </div>
              </>
            )}

            {selected.type === 'skills' && (
              <>
                <div className="space-modal-icon" style={{ borderColor: selected.color, color: selected.color }}>S</div>
                <div className="space-modal-name" style={{ color: selected.color }}>Skills</div>
                <div className="space-modal-desc">
                  Open the Terminal view and type "skills" for the full breakdown.
                </div>
              </>
            )}

            <div className="space-modal-hint">Click outside or press [X] to close</div>
          </div>
        </div>
      )}
    </div>
  );
}

