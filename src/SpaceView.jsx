import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { projects } from './data/projects.js';

// Generate a card texture from data
function createCardTexture(project, accentColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f0f18';
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 496, 304);

  ctx.fillStyle = accentColor;
  ctx.font = 'bold 28px monospace';
  ctx.fillText(`> ${project.name}`, 24, 60);

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.moveTo(24, 76);
  ctx.lineTo(488, 76);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '18px monospace';
  const words = project.desc.split(' ');
  let line = '';
  let y = 110;
  for (const word of words) {
    const test = line + word + ' ';
    if (ctx.measureText(test).width > 460) {
      ctx.fillText(line.trim(), 24, y);
      line = word + ' ';
      y += 28;
      if (y > 200) break;
    } else {
      line = test;
    }
  }
  ctx.fillText(line.trim(), 24, y);

  y = 240;
  for (let i = 0; i < Math.min(project.tags.length, 4); i++) {
    const tag = project.tags[i];
    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.15;
    ctx.fillRect(24 + i * 110, y - 16, 100, 26);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.4;
    ctx.strokeRect(24 + i * 110, y - 16, 100, 26);
    ctx.globalAlpha = 1;
    ctx.fillStyle = accentColor;
    ctx.font = '14px monospace';
    ctx.fillText(tag, 30 + i * 110, y);
  }

  if (project.status === 'active') {
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(460, 40, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '12px monospace';
    ctx.fillText('active', 474, 44);
  }

  ctx.fillStyle = '#52525b';
  ctx.font = '14px monospace';
  ctx.fillText('[Click to view on GitHub]', 24, 300);

  return new THREE.CanvasTexture(canvas);
}

function createAboutTexture(accentColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f0f18';
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 496, 304);
  ctx.fillStyle = '#22d3ee';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('> About Me', 24, 60);
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.moveTo(24, 76);
  ctx.lineTo(488, 76);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#4ade80';
  ctx.font = '20px monospace';
  ctx.fillText('Wu You (吴优)', 24, 115);
  ctx.fillStyle = '#a1a1aa';
  ctx.font = '16px monospace';
  const lines = [
    'Game Developer & AI Researcher',
    'Shanghai Jiao Tong University',
    '',
    'Passionate about the intersection',
    'of game design and AI — building',
    'systems that are fun AND smart.',
    '',
    'Currently researching Agentic &',
    'Skill framework systems.',
  ];
  let y = 148;
  for (const line of lines) {
    ctx.fillText(line, 24, y);
    y += 24;
  }
  ctx.fillStyle = '#52525b';
  ctx.font = '14px monospace';
  ctx.fillText('[Walk to interact]', 24, 300);

  return new THREE.CanvasTexture(canvas);
}

function createContactTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f0f18';
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 496, 304);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('> Contact', 24, 60);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.moveTo(24, 76);
  ctx.lineTo(488, 76);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const contacts = [
    { label: 'GitHub', value: 'github.com/xplon' },
    { label: 'Email', value: 'xplon-wu@sjtu.edu.cn' },
    { label: 'Location', value: 'Shanghai, China' },
    { label: 'School', value: 'Shanghai Jiao Tong' },
  ];

  let y = 120;
  for (const c of contacts) {
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(c.label, 24, y);
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '16px monospace';
    ctx.fillText(c.value, 24, y + 28);
    y += 60;
  }
  ctx.fillStyle = '#52525b';
  ctx.font = '14px monospace';
  ctx.fillText('[Let\'s connect!]', 24, 300);

  return new THREE.CanvasTexture(canvas);
}

function createSkillsTexture(accentColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f0f18';
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 496, 304);
  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('> Skills', 24, 60);
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.moveTo(24, 76);
  ctx.lineTo(488, 76);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const skillsList = [
    ['C#', 70, '#c084fc'],
    ['C++', 80, '#c084fc'],
    ['Python', 80, '#4ade80'],
    ['Unity', 85, '#c084fc'],
    ['PyTorch', 75, '#4ade80'],
    ['Git', 85, '#fbbf24'],
  ];

  let y = 110;
  for (const [name, level, color] of skillsList) {
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '16px monospace';
    ctx.fillText(name, 24, y);
    ctx.fillStyle = '#1a1a24';
    ctx.fillRect(100, y - 14, 360, 20);
    ctx.fillStyle = color;
    ctx.fillRect(100, y - 14, (level / 100) * 360, 20);
    ctx.fillStyle = '#52525b';
    ctx.font = '14px monospace';
    ctx.fillText(`${level}%`, 470, y);
    y += 36;
  }

  return new THREE.CanvasTexture(canvas);
}

function createStarField(scene, color) {
  const geometry = new THREE.BufferGeometry();
  const count = 800;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 60;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 60;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color, size: 0.08, transparent: true, opacity: 0.8 });
  const stars = new THREE.Points(geometry, material);
  scene.add(stars);
  return stars;
}

// ===== MAIN COMPONENT =====
export function SpaceView({ theme }) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const [selected, setSelected] = useState(null);

  const getThemeColors = useCallback(() => {
    switch (theme) {
      case 'hacker': return { primary: '#4ade80', secondary: '#22d3ee', particle: '#4ade80' };
      case 'retro': return { primary: '#fbbf24', secondary: '#f97316', particle: '#fbbf24' };
      default: return { primary: '#c084fc', secondary: '#a78bfa', particle: '#c084fc' };
    }
  }, [theme]);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const colors = getThemeColors();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0a0a0f');
    sceneRef.current = { scene, cards: [], stars: null };

    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(0, 0, 10);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 20;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const pointLight = new THREE.PointLight(new THREE.Color(colors.primary), 1, 50);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    const stars = createStarField(scene, colors.particle);
    sceneRef.current.stars = stars;

    // Build floating cards
    const cardDefs = [
      { type: 'project', projectIdx: 0, pos: [-4.5, 2, 0], rot: [0, 0.3, 0] },
      { type: 'project', projectIdx: 1, pos: [0, 2.5, 0.5], rot: [0, 0, 0] },
      { type: 'about', pos: [4.5, 2, 0], rot: [0, -0.3, 0] },
      { type: 'project', projectIdx: 2, pos: [-4, -1.5, -0.5], rot: [0, 0.35, 0] },
      { type: 'contact', pos: [0, -2, 0.5], rot: [0, 0, 0] },
      { type: 'project', projectIdx: 3, pos: [4, -1.5, -0.5], rot: [0, -0.35, 0] },
      { type: 'skills', pos: [0, 0, -3], rot: [0, 0, 0] },
    ];

    const cards = [];
    for (let i = 0; i < cardDefs.length; i++) {
      const cd = cardDefs[i];
      let texture, userData;

      if (cd.type === 'project') {
        const proj = projects[cd.projectIdx % projects.length];
        texture = createCardTexture(proj, colors.primary);
        userData = { type: 'project', data: proj };
      } else if (cd.type === 'about') {
        texture = createAboutTexture(colors.secondary);
        userData = { type: 'about', data: null };
      } else if (cd.type === 'contact') {
        texture = createContactTexture();
        userData = { type: 'contact', data: null };
      } else if (cd.type === 'skills') {
        texture = createSkillsTexture(colors.primary);
        userData = { type: 'skills', data: null };
      }

      const geometry = new THREE.PlaneGeometry(2.4, 1.5);
      const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(cd.pos[0], cd.pos[1], cd.pos[2]);
      mesh.rotation.set(cd.rot[0], cd.rot[1], cd.rot[2]);
      mesh.userData = userData;
      mesh.userData.baseY = cd.pos[1];
      mesh.userData.phase = i * 0.8;

      scene.add(mesh);
      cards.push(mesh);
    }
    sceneRef.current.cards = cards;

    // Raycaster for click
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleClick = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(cards);
      if (hits.length > 0) setSelected(hits[0].object.userData);
    };
    renderer.domElement.addEventListener('click', handleClick);

    // Animate
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      const time = Date.now() * 0.001;
      cards.forEach((card) => {
        card.position.y = card.userData.baseY + Math.sin(time * 0.6 + card.userData.phase) * 0.08;
        card.rotation.y = card.userData.baseRotY ?? card.rotation.y;
        if (card.userData.baseRotY === undefined) card.userData.baseRotY = card.rotation.y;
        card.rotation.y = card.userData.baseRotY + Math.sin(time * 0.4 + card.userData.phase) * 0.08;
      });
      if (sceneRef.current.stars) {
        sceneRef.current.stars.rotation.y += 0.0003;
        sceneRef.current.stars.rotation.x += 0.0001;
      }
      renderer.render(scene, camera);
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
      renderer.domElement.removeEventListener('click', handleClick);
      controls.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  // Update theme colors
  useEffect(() => {
    const colors = getThemeColors();
    if (sceneRef.current?.stars) {
      sceneRef.current.stars.material.color = new THREE.Color(colors.particle);
    }
  }, [getThemeColors]);

  return (
    <div className="space-section">
      <div className="space-hud">
        <span className="space-hud-title">3D SPACE</span>
        <span className="space-hud-hint">
          Drag: orbit &nbsp;|&nbsp; Scroll: zoom &nbsp;|&nbsp; Click card: details
        </span>
      </div>

      <div className="space-canvas" ref={containerRef} />

      {selected && (
        <div className="space-modal-overlay" onClick={() => setSelected(null)}>
          <div className="space-modal" onClick={(e) => e.stopPropagation()}>
            <button className="space-modal-close" onClick={() => setSelected(null)}>[X]</button>

            {selected.type === 'project' && selected.data && (
              <>
                <div className="space-modal-icon tile-icon-P">{selected.data.name.charAt(0)}</div>
                <div className="space-modal-name">/ {selected.data.name}</div>
                <div className="space-modal-desc">{selected.data.desc}</div>
                <div className="space-modal-tags">
                  {selected.data.tags.map((t) => <span key={t} className="tag">{t}</span>)}
                  {selected.data.status === 'active' && <span className="tag tag-green">active</span>}
                </div>
                <a className="space-modal-link" href={selected.data.github} target="_blank" rel="noopener noreferrer">
                  [View on GitHub]
                </a>
              </>
            )}

            {selected.type === 'about' && (
              <>
                <div className="space-modal-icon tile-icon-A">?</div>
                <div className="space-modal-name">About Me</div>
                <div className="space-modal-desc">
                  Hi, I'm Wu You (吴优) — a game developer & AI researcher.<br /><br />
                  Currently pursuing my degree at Shanghai Jiao Tong University.<br />
                  I build systems that are both fun to play AND smart.<br /><br />
                  Right now working on Agentic & Skill systems research.
                </div>
              </>
            )}

            {selected.type === 'contact' && (
              <>
                <div className="space-modal-icon tile-icon-C">@</div>
                <div className="space-modal-name">Contact</div>
                <div className="space-modal-desc">
                  GitHub: <a href="https://github.com/xplon" target="_blank" rel="noopener noreferrer">github.com/xplon</a><br />
                  Email: <a href="mailto:xplon-wu@sjtu.edu.cn">xplon-wu@sjtu.edu.cn</a><br />
                  Location: Shanghai, China
                </div>
              </>
            )}

            {selected.type === 'skills' && (
              <>
                <div className="space-modal-icon tile-icon-S">S</div>
                <div className="space-modal-name">Skills</div>
                <div className="space-modal-desc">
                  Open the Skills command in Terminal view to see the full skill breakdown.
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
