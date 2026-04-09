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
} from './data/projects';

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

// ===== PORTFOLIO SECTION (traditional card view) =====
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
  const [view, setView] = useState('terminal'); // 'terminal' | 'portfolio'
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

      {/* View toggle: terminal / portfolio */}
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
