import { useState, useRef, useEffect, useCallback } from 'react';
import './App.css';
import {
  profile,
  skills,
  projects,
  welcomeLines,
  commandHelp,
  aboutOutput,
  contactOutput,
  easterEggs,
  adventureMap,
  encounters,
} from './data/projects';
import { SpaceView } from './SpaceView';

// ===== TYPEWRITER HOOK =====
function useTypewriter(text, speed = 20, enabled = true) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(!enabled);

  useEffect(() => {
    if (!enabled) {
      setDisplayed(text);
      setDone(true);
      return;
    }
    setDisplayed('');
    setDone(false);
    let i = 0;
    const id = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(id);
        setDone(true);
      }
    }, speed);
    return () => clearInterval(id);
  }, [text, speed, enabled]);

  return { displayed, done };
}

// ===== TYPEWRITER OUTPUT LINE =====
function TypewriterLine({ text, type = 'text', speed = 12 }) {
  const { displayed, done } = useTypewriter(text, speed);
  return (
    <span className={`output-text ${type}`}>
      {displayed}
      {!done && <span className="cursor" />}
    </span>
  );
}

// ===== PROJECT CARD =====
function ProjectCard({ project }) {
  return (
    <div className="project-card" onClick={() => window.open(project.github, '_blank')}>
      <div className="project-card-name">/ {project.name}</div>
      <div className="project-card-desc">{project.desc}</div>
      <div className="project-card-tags">
        {project.tags.map((tag) => (
          <span key={tag} className="tag">{tag}</span>
        ))}
        {project.status === 'active' && (
          <span className="tag tag-green">active</span>
        )}
      </div>
      <div className="project-card-links">
        <a
          className="project-link"
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          [GitHub]
        </a>
      </div>
    </div>
  );
}

// ===== SKILL BARS =====
function SkillSection() {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.1 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="skills-list" ref={ref}>
      {Object.entries(skills).map(([category, items]) => (
        <div key={category}>
          <div className="section-title" style={{ marginBottom: '6px', marginTop: '8px' }}>
            {category}
          </div>
          {items.map((s) => (
            <div className="skill-item" key={s.name}>
              <span className="skill-name">{s.name}</span>
              <div className="skill-bar">
                <div
                  className={`skill-bar-fill ${s.color}`}
                  style={{ width: visible ? `${s.level}%` : '0%' }}
                />
              </div>
              <span className="skill-pct">{s.level}%</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ===== CONTACT GRID =====
function ContactSection() {
  const items = [
    { icon: '⌨', label: 'GitHub', value: '@xplon', href: profile.github },
    { icon: '✉', label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
    { icon: '⌖', label: 'Location', value: profile.location, href: null },
    { icon: '⎔', label: 'School', value: 'SJTU', href: null },
  ];

  return (
    <div className="contact-grid">
      {items.map((item) =>
        item.href ? (
          <a key={item.label} className="contact-item" href={item.href} target="_blank" rel="noopener noreferrer">
            <span className="contact-icon">{item.icon}</span>
            <div>
              <div className="contact-label">{item.label}</div>
              <div className="contact-value">{item.value}</div>
            </div>
          </a>
        ) : (
          <div key={item.label} className="contact-item" style={{ cursor: 'default' }}>
            <span className="contact-icon">{item.icon}</span>
            <div>
              <div className="contact-label">{item.label}</div>
              <div className="contact-value">{item.value}</div>
            </div>
          </div>
        )
      )}
    </div>
  );
}

// ===== RESUME SECTION =====
function ResumeSection() {
  return (
    <div className="output-line" style={{ flexDirection: 'column', gap: '6px' }}>
      <div className="output-text purple" style={{ marginBottom: '4px' }}>  === Wu You — Interactive Resume ===</div>
      <div className="output-text dim">  ─────────────────────────────────</div>
      <div className="output-text yellow">  Education</div>
      <div className="output-text">  Shanghai Jiao Tong University</div>
      <div className="output-text dim" style={{ marginBottom: '6px' }}>  Game Development & AI Research</div>
      <div className="output-text yellow">  Projects</div>
      <div className="output-text">  Alien-Forge — Lead Developer</div>
      <div className="output-text dim">  Strategic resource management game with dynamic weather systems</div>
      <div className="output-text">  Answer Quest — Developer</div>
      <div className="output-text dim">  Educational web app combining trivia with RPG progression</div>
      <div className="output-text">  LSTM Sim-Particle — ML Researcher</div>
      <div className="output-text dim">  LSTM-based particle classification for physics simulation</div>
      <div className="output-text yellow" style={{ marginTop: '6px' }}>  Research</div>
      <div className="output-text">  Agentic & Skill Framework (in progress)</div>
      <div className="output-text dim">  Research on autonomous agent skill composition and adaptation</div>
      <div className="output-text dim">  ─────────────────────────────────</div>
      <div className="output-text dim" style={{ marginTop: '4px' }}>
        {'  '}
        <a href={profile.github} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-primary)' }}>
          {profile.github}
        </a>
        {' '}|{' '}
        <a href={`mailto:${profile.email}`} style={{ color: 'var(--accent-primary)' }}>
          {profile.email}
        </a>
      </div>
    </div>
  );
}

// ===== TERMINAL OUTPUT =====
function TerminalOutput({ lines }) {
  return (
    <>
      {lines.map((line, i) => {
        if (line.blank) return <div className={`output-blank${line.tight ? ' tight' : ''}`} key={i} />;
        if (line.break) return <div className="output-break" key={i} />;
        if (line.component) return <div key={i}>{line.component}</div>;
        if (line.typewriter) {
          return (
            <div className={`output-line${line.tight ? ' tight' : ''}`} key={i}>
              <TypewriterLine text={line.text} type={line.type} speed={line.speed} />
            </div>
          );
        }
        return (
          <div className={`output-line${line.tight ? ' tight' : ''}`} key={i}>
            <span className={`output-text ${line.type || ''}`}>{line.text}</span>
          </div>
        );
      })}
    </>
  );
}

// ===== ADVENTURE MAP =====
// Tile renderer
function Tile({ type, char, discovered }) {
  const cls = `tile tile-${type}${discovered ? ' discovered' : ''}`;
  return <div className={cls}>{char}</div>;
}

// Interaction modal
function AdventureModal({ type, data, onClose }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="adventure-modal-overlay" onClick={onClose}>
      <div className="adventure-modal" onClick={(e) => e.stopPropagation()}>
        <button className="adventure-modal-close" onClick={onClose}>[X]</button>

        {type === 'project' && data && (
          <>
            <div className="adventure-modal-icon tile-icon-P">
              {data.name.charAt(0)}
            </div>
            <div className="adventure-modal-name">/ {data.name}</div>
            <div className="adventure-modal-desc">{data.desc}</div>
            <div className="adventure-modal-tags">
              {data.tags.map((t) => <span key={t} className="tag">{t}</span>)}
              {data.status === 'active' && <span className="tag tag-green">active</span>}
            </div>
            <a className="adventure-modal-link" href={data.github} target="_blank" rel="noopener noreferrer">
              [View on GitHub]
            </a>
          </>
        )}

        {type === 'about' && (
          <>
            <div className="adventure-modal-icon tile-icon-A">?</div>
            <div className="adventure-modal-name">About Me</div>
            <div className="adventure-modal-desc">
              Hi, I'm Wu You (吴优) — a game developer & AI researcher.<br /><br />
              Currently pursuing my degree at Shanghai Jiao Tong University.<br />
              I build systems that are both fun to play AND smart.<br /><br />
              Right now working on Agentic & Skill systems research.
            </div>
          </>
        )}

        {type === 'contact' && (
          <>
            <div className="adventure-modal-icon tile-icon-C">@</div>
            <div className="adventure-modal-name">Contact</div>
            <div className="adventure-modal-desc">
              GitHub: <a href={profile.github} target="_blank" rel="noopener noreferrer">{profile.github}</a><br />
              Email: <a href={`mailto:${profile.email}`}>{profile.email}</a><br />
              Location: Shanghai, China<br />
              School: Shanghai Jiao Tong University
            </div>
          </>
        )}

        {type === 'skills' && (
          <>
            <div className="adventure-modal-icon tile-icon-S">S</div>
            <div className="adventure-modal-name">Skills</div>
            <div className="adventure-modal-skills">
              {Object.entries(skills).map(([cat, items]) => (
                <div key={cat}>
                  <div className="adventure-modal-skill-cat">{cat}</div>
                  {items.map((s) => (
                    <div key={s.name} className="adventure-modal-skill-row">
                      <span className="skill-name">{s.name}</span>
                      <div className="skill-bar">
                        <div className={`skill-bar-fill ${s.color}`} style={{ width: `${s.level}%` }} />
                      </div>
                      <span className="skill-pct">{s.level}%</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}

        <div className="adventure-modal-hint">Press [Esc] or click outside to close</div>
      </div>
    </div>
  );
}

// ===== ENCOUNTER MODAL =====
function EncounterModal({ encounter, onWin, onLose, onSkip }) {
  const [phase, setPhase] = useState('question'); // 'question' | 'result'
  const [result, setResult] = useState(null);    // 'correct' | 'wrong' | null
  const [rpsChoice, setRpsChoice] = useState(null);
  const [rpsEnemy, setRpsEnemy] = useState(null);
  const [reactionStart, setReactionStart] = useState(null);
  const [reactionState, setReactionState] = useState('idle'); // 'idle' | 'waiting' | 'go' | 'too_slow' | 'success'
  const timerRef = useRef(null);
  const clickTimeRef = useRef(null);

  // Start reaction test
  const startReaction = useCallback(() => {
    setReactionState('waiting');
    const wait = 2000 + Math.random() * 3000;
    timerRef.current = setTimeout(() => {
      setReactionState('go');
      setReactionStart(Date.now());
      clickTimeRef.current = null;
    }, wait);
  }, []);

  // Clean up timer on unmount
  useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  // RPS click handler
  const handleRps = (choice) => {
    const choices = ['rock', 'paper', 'scissors'];
    const enemy = choices[Math.floor(Math.random() * 3)];
    setRpsChoice(choice);
    setRpsEnemy(enemy);
    setPhase('result');

    const win = (choice === 'rock' && enemy === 'scissors') ||
                (choice === 'paper' && enemy === 'rock') ||
                (choice === 'scissors' && enemy === 'paper');
    const draw = choice === enemy;

    if (draw) {
      setResult('draw');
    } else if (win) {
      setResult('correct');
    } else {
      setResult('wrong');
    }
  };

  // RPS icons
  const rpsIcons = { rock: '🪨', paper: '📄', scissors: '✂️' };
  const rpsResult = (choice, enemy) => {
    if (choice === enemy) return 'draw';
    if ((choice === 'rock' && enemy === 'scissors') ||
        (choice === 'paper' && enemy === 'rock') ||
        (choice === 'scissors' && enemy === 'paper')) return 'win';
    return 'lose';
  };

  const handleReactionClick = () => {
    if (reactionState === 'waiting') {
      // Clicked too early!
      clearTimeout(timerRef.current);
      setReactionState('too_early');
      setPhase('result');
      setResult('wrong');
      return;
    }
    if (reactionState === 'go') {
      const elapsed = Date.now() - reactionStart;
      setReactionState('success');
      setPhase('result');
      if (elapsed < 500) {
        setResult('correct');
      } else {
        setResult('wrong');
      }
    }
  };

  const handleWin = () => {
    onWin();
  };

  const handleLose = () => {
    onLose();
  };

  const isCorrect = result === 'correct';

  // Render RPS
  if (encounter.type === 'rps') {
    return (
      <div className="adventure-modal-overlay" onClick={onSkip}>
        <div className="encounter-modal" onClick={(e) => e.stopPropagation()}>
          <button className="adventure-modal-close" onClick={onSkip}>[X]</button>
          <div className="encounter-title">ENCOUNTER</div>
          <div className="encounter-prompt">{encounter.prompt}</div>

          {phase === 'question' && (
            <div className="rps-container">
              {['rock', 'paper', 'scissors'].map((choice) => (
                <button key={choice} className="rps-btn" onClick={() => handleRps(choice)}>
                  {rpsIcons[choice]}
                  <span className="rps-label">{choice}</span>
                </button>
              ))}
            </div>
          )}

          {phase === 'result' && (
            <div className={`encounter-result ${isCorrect ? 'encounter-correct' : (result === 'draw' ? 'encounter-draw' : 'encounter-wrong')}`}>
              <div className="rps-showdown">
                <div className="rps-player">
                  <span className="rps-big">{rpsIcons[rpsChoice]}</span>
                  <span>You</span>
                </div>
                <div className="rps-vs">VS</div>
                <div className="rps-enemy">
                  <span className="rps-big">{rpsIcons[rpsEnemy]}</span>
                  <span>Enemy</span>
                </div>
              </div>
              <div className="rps-outcome">
                {result === 'draw' ? "It's a draw!" : isCorrect ? 'You win!' : 'You lose...'}
              </div>
              <div className="encounter-actions">
                {isCorrect ? (
                  <button className="encounter-btn encounter-btn-win" onClick={handleWin}>Claim Reward!</button>
                ) : result === 'draw' ? (
                  <button className="encounter-btn" onClick={() => { setPhase('question'); setResult(null); }}>Rematch!</button>
                ) : (
                  <button className="encounter-btn" onClick={handleLose}>Try Again</button>
                )}
                <button className="encounter-btn encounter-btn-skip" onClick={onSkip}>Skip</button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Render Reaction
  if (encounter.type === 'reaction') {
    return (
      <div className="adventure-modal-overlay" onClick={onSkip}>
        <div className="encounter-modal" onClick={(e) => e.stopPropagation()}>
          <button className="adventure-modal-close" onClick={onSkip}>[X]</button>
          <div className="encounter-title">ENCOUNTER</div>

          {phase === 'question' && reactionState === 'idle' && (
            <>
              <div className="encounter-prompt">{encounter.prompt}</div>
              <button className="encounter-btn" onClick={startReaction}>Start</button>
            </>
          )}

          {reactionState === 'waiting' && (
            <div className="reaction-area" onClick={handleReactionClick}>
              <div className="reaction-wait">WAIT...</div>
              <div className="reaction-hint">(don't click yet!)</div>
            </div>
          )}

          {reactionState === 'go' && (
            <div className="reaction-area reaction-go" onClick={handleReactionClick}>
              <div className="reaction-go-text">GO!</div>
            </div>
          )}

          {reactionState === 'too_early' && (
            <div className="encounter-result encounter-wrong">
              <div className="reaction-outcome">Too early! Wait for GO!</div>
              <div className="encounter-actions">
                <button className="encounter-btn" onClick={() => { setPhase('question'); setReactionState('idle'); setResult(null); }}>Retry</button>
                <button className="encounter-btn encounter-btn-skip" onClick={onSkip}>Skip</button>
              </div>
            </div>
          )}

          {phase === 'result' && (
            <div className={`encounter-result ${isCorrect ? 'encounter-correct' : 'encounter-wrong'}`}>
              <div className="reaction-outcome">
                {isCorrect ? `Lightning fast! ${Date.now() - reactionStart}ms` : 'Too slow!'}
              </div>
              <div className="encounter-actions">
                {isCorrect ? (
                  <button className="encounter-btn encounter-btn-win" onClick={handleWin}>Claim Reward!</button>
                ) : (
                  <button className="encounter-btn" onClick={() => { setPhase('question'); setReactionState('idle'); setResult(null); }}>Try Again</button>
                )}
                <button className="encounter-btn encounter-btn-skip" onClick={onSkip}>Skip</button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Render Trivia
  return (
    <div className="adventure-modal-overlay" onClick={onSkip}>
      <div className="encounter-modal" onClick={(e) => e.stopPropagation()}>
        <button className="adventure-modal-close" onClick={onSkip}>[X]</button>
        <div className="encounter-title">ENCOUNTER</div>
        <div className="encounter-prompt">{encounter.prompt}</div>

        {phase === 'question' && (
          <div className="encounter-options">
            {encounter.options.map((opt, i) => (
              <button
                key={i}
                className="encounter-option"
                onClick={() => {
                  setPhase('result');
                  setResult(i === encounter.answer ? 'correct' : 'wrong');
                }}
              >
                <span className="encounter-option-letter">{String.fromCharCode(65 + i)}</span>
                {opt}
              </button>
            ))}
          </div>
        )}

        {phase === 'result' && (
          <div className={`encounter-result ${isCorrect ? 'encounter-correct' : 'encounter-wrong'}`}>
            <div className="encounter-outcome">
              {isCorrect ? 'Correct!' : `Wrong! The answer is ${String.fromCharCode(65 + encounter.answer)}: ${encounter.options[encounter.answer]}`}
            </div>
            <div className="encounter-actions">
              {isCorrect ? (
                <button className="encounter-btn encounter-btn-win" onClick={handleWin}>Claim Reward!</button>
              ) : (
                <button className="encounter-btn" onClick={() => { setPhase('question'); setResult(null); }}>Try Again</button>
              )}
              <button className="encounter-btn encounter-btn-skip" onClick={onSkip}>Skip</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Main adventure component
function AdventureSection() {
  const [playerPos, setPlayerPos] = useState(adventureMap.playerStart);
  const [modal, setModal] = useState(null);
  const [encounter, setEncounter] = useState(null); // active encounter
  const [encounterReward, setEncounterReward] = useState(null); // shown after win
  const posRef = useRef(adventureMap.playerStart);
  const mapRef = useRef(null);

  const { chars, rows, cols, tileSize, projectTiles, aboutTile, contactTile, skillsTile, skillsTile2 } = adventureMap;

  // Keep ref in sync with state
  useEffect(() => {
    posRef.current = playerPos;
  }, [playerPos]);

  // Get tile type at position
  const getTileType = useCallback((row, col) => {
    if (row < 0 || row >= rows || col < 0 || col >= cols) return 'wall';
    const char = chars[row]?.[col];
    if (!char || char === '#') return 'wall';
    if (char === '.') return 'floor';
    return char;
  }, [chars, rows, cols]);

  // Check if position has an interaction
  const getInteraction = useCallback((row, col) => {
    const pt = projectTiles.find((t) => t.row === row && t.col === col);
    if (pt) return { type: 'project', data: projects[pt.projectIdx] };
    if (row === aboutTile.row && col === aboutTile.col) return { type: 'about', data: null };
    if (row === contactTile.row && col === contactTile.col) return { type: 'contact', data: null };
    if ((row === skillsTile.row && col === skillsTile.col) ||
        (row === skillsTile2.row && col === skillsTile2.col)) return { type: 'skills', data: null };
    return null;
  }, [projectTiles, aboutTile, contactTile, skillsTile, skillsTile2]);

  // Get reward data from encounter
  const getRewardData = (reward) => {
    if (reward.type === 'project') return { type: 'project', data: projects[reward.projectIdx] };
    return { type: reward.type, data: null };
  };

  // Trigger a random encounter
  const triggerEncounter = () => {
    const enc = encounters[Math.floor(Math.random() * encounters.length)];
    setEncounter(enc);
  };

  // Keyboard controls
  useEffect(() => {
    const handler = (e) => {
      // If encounter is active, only Escape closes it
      if (encounter || encounterReward) {
        if (e.key === 'Escape') {
          setEncounter(null);
          setEncounterReward(null);
        }
        return;
      }

      if (modal) return;
      const current = posRef.current;
      let newPos = null;

      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W':
          e.preventDefault();
          newPos = { row: current.row - 1, col: current.col };
          break;
        case 'ArrowDown': case 's': case 'S':
          e.preventDefault();
          newPos = { row: current.row + 1, col: current.col };
          break;
        case 'ArrowLeft': case 'a': case 'A':
          e.preventDefault();
          newPos = { row: current.row, col: current.col - 1 };
          break;
        case 'ArrowRight': case 'd': case 'D':
          e.preventDefault();
          newPos = { row: current.row, col: current.col + 1 };
          break;
        case 'Enter': case ' ':
          e.preventDefault();
          const interact = getInteraction(current.row, current.col);
          if (interact) {
            setModal(interact);
          } else {
            // Random encounter on floor tile
            if (Math.random() < 0.2) {
              triggerEncounter();
            }
          }
          return;
        default: return;
      }

      if (newPos) {
        if (newPos.row < 0 || newPos.row >= rows || newPos.col < 0 || newPos.col >= cols) return;
        const char = chars[newPos.row]?.[newPos.col];
        if (char === '#') return;
        setPlayerPos(newPos);
        // Small chance of encounter after moving to floor tile
        if (char === '.' && Math.random() < 0.1) {
          setTimeout(() => triggerEncounter(), 100);
        }
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [chars, rows, cols, getInteraction, modal, encounter, encounterReward]);

  // Build map grid
  const tileChars = { '#': '#', '.': '·', P: 'P', A: 'A', C: 'C', S: 'S', '?': '?', '!': '!', '*': '*' };

  return (
    <div className="adventure-section">
      {/* HUD */}
      <div className="adventure-hud">
        <span className="adventure-hud-title">ADVENTURE MODE</span>
        <span className="adventure-hud-hint">
          WASD / Arrows: move &nbsp;|&nbsp; Enter/Space: interact &nbsp;|&nbsp; [X]: close
        </span>
      </div>

      {/* Map */}
      <div
        className="adventure-map"
        ref={mapRef}
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, ${tileSize}px)`,
          gridTemplateRows: `repeat(${rows}, ${tileSize}px)`,
        }}
      >
        {chars.map((rowStr, rowIdx) =>
          [...rowStr].map((char, colIdx) => {
            const isPlayer = playerPos.row === rowIdx && playerPos.col === colIdx;
            const interact = getInteraction(rowIdx, colIdx);
            const type = getTileType(rowIdx, colIdx);
            return (
              <div
                key={`${rowIdx}-${colIdx}`}
                className={`adventure-tile adventure-tile-${type}${interact ? ' has-interact' : ''}${isPlayer ? ' has-player' : ''}`}
                onClick={() => {
                  if (isPlayer) {
                    if (interact) setModal(interact);
                  } else if (type !== 'wall') {
                    const dr = rowIdx - playerPos.row;
                    const dc = colIdx - playerPos.col;
                    if (Math.abs(dr) + Math.abs(dc) === 1) {
                      const targetChar = chars[rowIdx]?.[colIdx];
                      if (targetChar !== '#') {
                        setPlayerPos({ row: rowIdx, col: colIdx });
                      }
                    }
                  }
                }}
              >
                {isPlayer ? (
                  <span className="player-sprite">
                    <svg width={tileSize - 4} height={tileSize - 4} viewBox="0 0 24 24" fill="none">
                      <rect x="7" y="2" width="10" height="10" rx="2" fill="var(--accent-primary)"/>
                      <rect x="6" y="12" width="12" height="10" rx="1" fill="var(--accent-secondary)"/>
                      <rect x="9" y="5" width="2" height="2" fill="#0a0a0f"/>
                      <rect x="13" y="5" width="2" height="2" fill="#0a0a0f"/>
                    </svg>
                  </span>
                ) : (
                  <span className="tile-char">{tileChars[char] || '.'}</span>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Legend */}
      <div className="adventure-legend">
        <span className="legend-item"><span className="legend-sym-P">P</span> Project</span>
        <span className="legend-item"><span className="legend-sym-A">A</span> About</span>
        <span className="legend-item"><span className="legend-sym-C">C</span> Contact</span>
        <span className="legend-item"><span className="legend-sym-S">S</span> Skills</span>
        <span className="legend-item"><span className="legend-sym-player">@</span> You</span>
      </div>

      {/* Modal */}
      {/* Encounter Modal */}
      {encounter && !encounterReward && (
        <EncounterModal
          encounter={encounter}
          onWin={() => {
            setEncounterReward(getRewardData(encounter.reward));
          }}
          onLose={() => {
            // Already handled by retry in EncounterModal
          }}
          onSkip={() => {
            setEncounter(null);
          }}
        />
      )}

      {/* Reward Reveal */}
      {encounterReward && (
        <div className="adventure-modal-overlay" onClick={() => { setEncounterReward(null); setEncounter(null); }}>
          <div className="adventure-modal encounter-reward-modal" onClick={(e) => e.stopPropagation()}>
            <div className="encounter-reward-banner">DISCOVERY!</div>
            <AdventureModal
              type={encounterReward.type}
              data={encounterReward.data}
              onClose={() => { setEncounterReward(null); setEncounter(null); }}
            />
          </div>
        </div>
      )}

      {/* Tile Interaction Modal */}
      {modal && (
        <AdventureModal
          type={modal.type}
          data={modal.data}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}

// ===== MAIN APP =====
function PortfolioSection() {
  return (
    <div className="portfolio-section">
      <div className="portfolio-intro">
        <h2 className="portfolio-heading">Projects</h2>
        <p className="portfolio-sub">Click any card to visit the project on GitHub.</p>
      </div>
      <div className="portfolio-grid">
        {projects.map((project) => (
          <div
            key={project.id}
            className="portfolio-card"
            onClick={() => window.open(project.github, '_blank')}
          >
            <div className="portfolio-card-top">
              <div className="portfolio-card-icon">
                {project.name.charAt(0)}
              </div>
              <div className="portfolio-card-status">
                {project.status === 'active'
                  ? <span className="status-dot active" />
                  : <span className="status-dot completed" />}
              </div>
            </div>
            <div className="portfolio-card-name">{project.name}</div>
            <div className="portfolio-card-desc">{project.desc}</div>
            <div className="portfolio-card-tags">
              {project.tags.map((tag) => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
            <div className="portfolio-card-footer">
              <span className="portfolio-link">[GitHub]</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ===== MAIN APP =====
function App() {
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [theme, setTheme] = useState('terminal');
  const [view, setView] = useState('terminal'); // 'terminal' | 'portfolio' | 'adventure' | 'space'
  const inputRef = useRef(null);
  const bodyRef = useRef(null);
  const terminalRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [history]);

  // Show welcome message on mount
  useEffect(() => {
    const welcome = welcomeLines.map((line, i) => ({
      id: `welcome-${i}`,
      lines: [line],
    }));
    setHistory([{ id: 'welcome', lines: welcomeLines }]);
  }, []);

  const scrollToBottom = () => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  };

  const executeCommand = useCallback((cmd) => {
    const trimmed = cmd.trim().toLowerCase();
    const responses = [];

    if (!trimmed) {
      responses.push({ id: `cmd-${Date.now()}`, lines: [] });
      setHistory((prev) => [...prev, { id: `cmd-${Date.now()}`, cmd: '' }]);
      return;
    }

    // Add command to history
    setCommandHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);

    // Command: clear
    if (trimmed === 'clear') {
      setHistory([]);
      return;
    }

    // Command: help
    if (trimmed === 'help') {
      responses.push({ id: `help-${Date.now()}`, lines: commandHelp });
    }
    // Command: about
    else if (trimmed === 'about') {
      responses.push({ id: `about-${Date.now()}`, lines: aboutOutput });
    }
    // Command: contact
    else if (trimmed === 'contact') {
      responses.push({ id: `contact-${Date.now()}`, lines: contactOutput });
    }
    // Command: projects
    else if (trimmed === 'projects' || trimmed === 'ls projects' || trimmed === 'cd projects') {
      responses.push({
        id: `projects-${Date.now()}`,
        lines: [
          { blank: true },
          { text: `  Found ${projects.length} projects:`, type: 'yellow' },
          { blank: true },
          { component: <div className="projects-grid" key="projects-grid">{projects.map((p) => <ProjectCard key={p.id} project={p} />)}</div> },
          { blank: true },
        ],
      });
    }
    // Command: skills
    else if (trimmed === 'skills') {
      responses.push({
        id: `skills-${Date.now()}`,
        lines: [
          { blank: true },
          { text: `  Technical Skills`, type: 'yellow' },
          { blank: true },
          { component: <SkillSection key="skills-section" /> },
          { blank: true },
        ],
      });
    }
    // Command: cat resume
    else if (trimmed === 'cat resume' || trimmed === 'cat resume.txt') {
      responses.push({
        id: `resume-${Date.now()}`,
        lines: [
          { blank: true },
          { component: <ResumeSection key="resume-section" /> },
          { blank: true },
        ],
      });
    }
    // Easter eggs
    else if (easterEggs[trimmed]) {
      const egg = easterEggs[trimmed];
      responses.push({
        id: `egg-${Date.now()}`,
        lines: egg.text || [],
        matrix: egg.matrix,
      });
    }
    // ls
    else if (trimmed === 'ls') {
      responses.push({
        id: `ls-${Date.now()}`,
        lines: easterEggs['ls'].text,
      });
    }
    // whoami
    else if (trimmed === 'whoami') {
      responses.push({
        id: `whoami-${Date.now()}`,
        lines: easterEggs['whoami'].text,
      });
    }
    // neofetch
    else if (trimmed === 'neofetch') {
      responses.push({
        id: `neofetch-${Date.now()}`,
        lines: easterEggs['neofetch'].text,
      });
    }
    // ping
    else if (trimmed === 'ping') {
      responses.push({
        id: `ping-${Date.now()}`,
        lines: easterEggs['ping'].text,
      });
    }
    // sudo
    else if (trimmed === 'sudo') {
      responses.push({
        id: `sudo-${Date.now()}`,
        lines: easterEggs['sudo'].text,
      });
    }
    // exit
    else if (trimmed === 'exit' || trimmed === 'quit') {
      responses.push({
        id: `exit-${Date.now()}`,
        lines: easterEggs['exit'].text,
      });
    }
    // date
    else if (trimmed === 'date') {
      const now = new Date();
      responses.push({
        id: `date-${Date.now()}`,
        lines: [
          { blank: true },
          { text: `  ${now.toString()}`, type: 'green' },
          { blank: true },
        ],
      });
    }
    // echo
    else if (trimmed.startsWith('echo ')) {
      const echoText = cmd.trim().slice(5);
      responses.push({
        id: `echo-${Date.now()}`,
        lines: [
          { blank: true },
          { text: `  ${echoText}`, type: 'text' },
          { blank: true },
        ],
      });
    }
    // skill agentic
    else if (trimmed === 'skill agentic' || trimmed === 'agentic') {
      responses.push({
        id: `agentic-${Date.now()}`,
        lines: easterEggs['skill agentic'].text,
      });
    }
    // skill skill
    else if (trimmed === 'skill skill' || trimmed === 'skill') {
      responses.push({
        id: `skill-${Date.now()}`,
        lines: easterEggs['skill skill'].text,
      });
    }
    // matrix
    else if (trimmed === 'matrix') {
      responses.push({
        id: `matrix-${Date.now()}`,
        lines: easterEggs['matrix'].text,
        matrix: true,
      });
    }
    // unknown command
    else {
      const suggestions = ['help', 'about', 'projects', 'skills', 'contact', 'cat resume'];
      responses.push({
        id: `unknown-${Date.now()}`,
        lines: [
          { blank: true },
          { text: `  Command not found: "${cmd.trim()}"`, type: 'red' },
          { text: `  Type "help" to see available commands.`, type: 'dim' },
          { blank: true },
        ],
      });
    }

    setHistory((prev) => [
      ...prev,
      { id: `cmd-${Date.now()}`, cmd: trimmed },
      ...responses,
    ]);
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      executeCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= commandHistory.length) {
          setHistoryIndex(-1);
          setInput('');
        } else {
          setHistoryIndex(newIndex);
          setInput(commandHistory[newIndex]);
        }
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Simple autocomplete
      const cmds = ['help', 'about', 'projects', 'skills', 'contact', 'clear', 'cat resume', 'ls', 'whoami', 'neofetch', 'ping', 'date', 'echo ', 'matrix', 'skill agentic', 'skill skill', 'skill', 'exit', 'sudo'];
      const match = cmds.find((c) => c.startsWith(input.toLowerCase()) && c !== input.toLowerCase());
      if (match) setInput(match);
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setHistory([]);
    }
  };

  const handleBodyClick = () => {
    inputRef.current?.focus();
  };

  return (
    <div className={`app theme-${theme}`}>
      {/* Background */}
      <div className="bg-grid" />
      <div className="bg-glow" />

      {/* Header */}
      <header className="header">
        <div className="header-title glitch" data-text="XPLON.DEV">XPLON.DEV</div>
        <div className="header-subtitle">{profile.title}</div>
      </header>

      {/* View toggle: terminal / portfolio / adventure */}
      <div className="view-toggle">
        <button
          className={`view-btn ${view === 'terminal' ? 'active' : ''}`}
          onClick={() => setView('terminal')}
        >
          Terminal
        </button>
        <button
          className={`view-btn ${view === 'portfolio' ? 'active' : ''}`}
          onClick={() => setView('portfolio')}
        >
          Portfolio
        </button>
        <button
          className={`view-btn ${view === 'adventure' ? 'active' : ''}`}
          onClick={() => setView('adventure')}
        >
          Adventure
        </button>
        <button
          className={`view-btn ${view === 'space' ? 'active' : ''}`}
          onClick={() => setView('space')}
        >
          3D Space
        </button>
      </div>

      {/* Terminal view */}
      {view === 'terminal' && (
        <>
          <div className="terminal" ref={terminalRef} onClick={handleBodyClick}>
            <div className="terminal-bar">
              <div className="terminal-dots">
                <div className="terminal-dot red" title="close" />
                <div className="terminal-dot yellow" title="minimize" />
                <div className="terminal-dot green" title="maximize" />
              </div>
              <div className="terminal-title">xplon@portfolio — bash</div>
              <div style={{ width: '52px' }} />
            </div>
            <div className="terminal-body" ref={bodyRef}>
              {history.map((entry) => (
                <div key={entry.id}>
                  {entry.cmd !== undefined && (
                    <div className="output-line">
                      <span className="output-prompt">
                        <span className="output-prompt-symbol">❯</span>
                      </span>
                      <span className="output-text" style={{ color: 'var(--accent-green)' }}>
                        {entry.cmd}
                      </span>
                    </div>
                  )}
                  {entry.lines && (
                    <TerminalOutput lines={entry.lines} />
                  )}
                </div>
              ))}
              <div className="input-line">
                <span className="input-prompt">
                  <span className="input-prompt-symbol">❯</span>
                </span>
                <input
                  ref={inputRef}
                  className="command-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="type a command..."
                  autoFocus
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck="false"
                />
              </div>
            </div>
          </div>

          {/* Quick action bar */}
          <div className="quick-bar">
            {['about', 'projects', 'skills', 'contact', 'cat resume'].map((cmd) => (
              <button
                key={cmd}
                className="quick-btn"
                onClick={() => {
                  setInput(cmd);
                  executeCommand(cmd);
                  setInput('');
                }}
              >
                {cmd}
              </button>
            ))}
          </div>

          {/* Scroll hint */}
          <div className="scroll-hint">↑↓ navigate history | Tab autocomplete | Ctrl+L clear</div>
        </>
      )}

      {/* Portfolio view */}
      {view === 'portfolio' && <PortfolioSection />}

      {/* Adventure view */}
      {view === 'adventure' && <AdventureSection />}

      {/* 3D Space view */}
      {view === 'space' && <SpaceView theme={theme} />}

      {/* Theme toggle */}
      <div className="theme-toggle">
        <button
          className={`theme-btn ${theme === 'terminal' ? 'active' : ''}`}
          onClick={() => setTheme('terminal')}
        >
          Terminal
        </button>
        <button
          className={`theme-btn ${theme === 'hacker' ? 'active' : ''}`}
          onClick={() => setTheme('hacker')}
        >
          Hacker
        </button>
        <button
          className={`theme-btn ${theme === 'retro' ? 'active' : ''}`}
          onClick={() => setTheme('retro')}
        >
          Retro
        </button>
      </div>
    </div>
  );
}

export default App;
