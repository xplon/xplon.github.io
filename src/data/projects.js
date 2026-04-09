// ===== USER PROFILE =====
export const profile = {
  name: 'Wu You',
  handle: 'xplon',
  title: 'Game Developer & AI Researcher',
  location: 'Shanghai, China',
  school: 'Shanghai Jiao Tong University',
  bio: 'Game dev + AI hybrid. I build things that think.',
  email: 'xplon-wu@sjtu.edu.cn',
  github: 'https://github.com/xplon',
  interests: ['Game Dev', 'AI/ML', 'Agentic Systems', 'Skill Frameworks', 'Computer Graphics'],
};

// ===== SKILLS =====
export const skills = {
  'Languages': [
    { name: 'C#', level: 70, color: 'purple' },
    { name: 'C++', level: 80, color: 'purple' },
    { name: 'Python', level: 80, color: 'green' },
    { name: 'JavaScript', level: 70, color: 'yellow' },
  ],
  'Game Dev': [
    { name: 'Unity', level: 85, color: 'purple' },
    { name: 'Unreal Engine', level: 45, color: 'yellow' },
    { name: 'Shader/HLSL', level: 55, color: 'green' },
  ],
  'AI/ML': [
    { name: 'PyTorch', level: 75, color: 'green' },
    { name: 'LLM / Agentic', level: 70, color: 'purple' },
    { name: 'Unity ML-Agents', level: 75, color: 'purple' },
  ],
  'Tools': [
    { name: 'Git', level: 85, color: 'yellow' },
    { name: 'Docker', level: 50, color: 'green' },
    { name: 'LaTeX', level: 70, color: 'yellow' },
  ],
};

// ===== PROJECTS =====
export const projects = [
  {
    id: 'alien-forge',
    name: 'Alien Forge',
    desc: 'A strategic resource management game set on an alien planet, featuring colony building and dynamic weather systems.',
    tags: ['Unity', 'C#', 'Strategy', 'Game Dev'],
    github: 'https://github.com/xplon/Alien-Forge',
    status: 'active',
  },
  {
    id: 'answer-quest',
    name: 'Answer Quest',
    desc: 'An educational web app combining trivia gameplay with RPG progression to make learning engaging and fun.',
    tags: ['JavaScript', 'Education', 'Web App', 'RPG'],
    github: 'https://github.com/xplon/Answer-Quest',
    status: 'completed',
  },
  {
    id: 'lstm-particle',
    name: 'LSTM Sim-Particle',
    desc: 'Using LSTM to classify simulated Trident particle events into two types for physics research.',
    tags: ['Python', 'PyTorch', 'LSTM', 'Physics'],
    github: 'https://github.com/xplon/LSTM-to-Classify-Sim-Particles',
    status: 'completed',
  },
  {
    id: 'cg-homework',
    name: 'CG Homework',
    desc: 'Computer Graphics coursework covering ray tracing, global illumination, and advanced rendering techniques.',
    tags: ['C++', 'OpenGL', 'Ray Tracing', 'Graphics'],
    github: 'https://github.com/xplon/CG_Homework',
    status: 'completed',
  },
  {
    id: 'qq-bot',
    name: 'QQ Bot',
    desc: 'Automated bot for QQ messaging platform with natural language understanding, group management, and custom commands.',
    tags: ['JavaScript', 'NLP', 'QQ API', 'Automation'],
    github: 'https://github.com/xplon/QQ-Bot',
    status: 'completed',
  },
];

// ===== ASCII ART BANNERS (randomization ready — activate later) =====
export const asciiBanners = [
  // 1. Blocky "WUYOU" logo (currently active)
  {
    lines: [
      { text: '  ██╗    ██╗██╗   ██╗    ██╗   ██╗ ██████╗ ██╗   ██╗ ', type: 'purple', tight: true },
      { text: '  ██║    ██║██║   ██║    ╚██╗ ██╔╝██╔═══██╗██║   ██║ ', type: 'purple', tight: true },
      { text: '  ██║ █╗ ██║██║   ██║     ╚████╔╝ ██║   ██║██║   ██║ ', type: 'purple', tight: true },
      { text: '  ██║███╗██║██║   ██║      ╚██╔╝  ██║   ██║██║   ██║ ', type: 'purple', tight: true },
      { text: '  ╚███╔███╔╝╚██████╔╝       ██║   ╚██████╔╝╚██████╔╝ ', type: 'purple', tight: true },
      { text: '   ╚══╝╚══╝  ╚═════╝        ╚═╝    ╚═════╝  ╚═════╝  ', type: 'purple', tight: true },
      { text: '                                                          ', type: 'dim', tight: true },
      { text: '         GAME DEV  +  AI RESEARCHER  @  SJTU           ', type: 'green', tight: true },
    ],
  },
  // 2. Terminal box — TODO: replace with your own art
  {
    lines: [
      { text: '╔══════════════════════════════════════╗', type: 'purple', tight: true },
      { text: '║  ██████╗ ██╗   ██╗ █████╗ ██████╗  ║', type: 'purple', tight: true },
      { text: '║  ██╔══██╗╚██╗ ██╔╝██╔══██╗██╔══██╗ ║', type: 'purple', tight: true },
      { text: '║  ██████╔╝ ╚████╔╝ ███████║██║  ██║ ║', type: 'purple', tight: true },
      { text: '║  ██╔══██╗  ╚██╔╝  ██╔══██║██║  ██║ ║', type: 'purple', tight: true },
      { text: '║  ██║  ██║   ██║   ██║  ██║██████╔╝ ║', type: 'purple', tight: true },
      { text: '║  ╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝╚═════╝  ║', type: 'purple', tight: true },
      { text: '║            @ xplon / SJTU             ║', type: 'green', tight: true },
      { text: '╚══════════════════════════════════════╝', type: 'purple', tight: true },
    ],
  },
  // 3. Pixel robot — TODO: replace with your own art
//         ▄▄████████████▄▄
//        ██              ██
//  ▄▄    ██  ██░    ██░  ██    ▄▄
// ████   ██              ██   ████
//  ▀▀    ██   ▀██████▀   ██    ▀▀
//          ▀▀██████████▀▀
//        ▄▄██████████████▄▄
//        ███            ███
  {
    lines: [
      { text: '      ████████████        ', type: 'purple', tight: true },
      { text: '    ████░░░░░░░░░████     ', type: 'purple', tight: true },
      { text: '   ██  ░░██████░░  ███    ', type: 'purple', tight: true },
      { text: '   ██  ░░██████░░  ███    ', type: 'purple', tight: true },
      { text: '   ████████████████  ███  ', type: 'purple', tight: true },
      { text: '      ██████████████  ███  ', type: 'purple', tight: true },
      { text: '  ████          ████  ███  ', type: 'purple', tight: true },
      { text: '   ████████████████       ', type: 'purple', tight: true },
      { text: '         WU YOU           ', type: 'green', tight: true },
      { text: '       AI RESEARCHER       ', type: 'cyan', tight: true },
    ],
  },
];

// Randomization helper — uncomment to enable:
// const activeBanner = asciiBanners[Math.floor(Math.random() * asciiBanners.length)];
// export const welcomeLines = activeBanner.lines.concat([...]);
export const welcomeLines = asciiBanners[0].lines.concat([
  { blank: true, tight: true },
  { text: '  Welcome to my interactive terminal portfolio.', type: 'dim' },
  { text: '  Type "help" to see available commands.', type: 'dim' },
  { blank: true },
]);

export const commandHelp = [
  { text: '  Available commands:', type: 'yellow' },
  { text: '  ─────────────────────────────────────', type: 'dim' },
  { text: '  about          ', type: 'purple' }, { text: '  Learn about me', type: 'dim' },
  { text: '  projects       ', type: 'purple' }, { text: '  Browse my work', type: 'dim' },
  { text: '  skills         ', type: 'purple' }, { text: '  View technical skills', type: 'dim' },
  { text: '  contact        ', type: 'purple' }, { text: '  Get in touch', type: 'dim' },
  { text: '  cat resume     ', type: 'purple' }, { text: '  Read my resume', type: 'dim' },
  { text: '  clear          ', type: 'purple' }, { text: '  Clear terminal', type: 'dim' },
  { text: '  help           ', type: 'purple' }, { text: '  Show this help', type: 'dim' },
  { text: '  ─────────────────────────────────────', type: 'dim' },
  { text: '  Pro tips: Try "skill agentic" or "matrix"', type: 'dim' },
];

export const aboutOutput = [
  { blank: true },
  { text: '  Hi, I\'m Wu You (吴优) — a game developer & AI researcher.', type: 'green' },
  { blank: true },
  { text: '  Currently pursuing my degree at Shanghai Jiao Tong University.', type: 'dim' },
  { text: '  I\'m passionate about the intersection of game design and AI —', type: 'dim' },
  { text: '  building systems that are both fun to play AND smart.', type: 'dim' },
  { blank: true },
  { text: '  Right now I\'m working on Agentic & Skill systems research,', type: 'cyan' },
  { text: '  exploring how agents can learn, adapt, and use skills in', type: 'cyan' },
  { text: '  dynamic environments. Fascinating stuff.', type: 'cyan' },
  { blank: true },
  { text: '  When I\'m not coding, I\'m probably thinking about coding.', type: 'yellow' },
  { blank: true },
];

export const contactOutput = [
  { blank: true },
  { text: '  Let\'s connect:', type: 'yellow' },
  { blank: true },
  { text: '  GitHub     →  https://github.com/xplon', type: 'purple' },
  { text: '  Email      →  xplon-wu@sjtu.edu.cn', type: 'purple' },
  { text: '  Location   →  Shanghai, China', type: 'purple' },
  { blank: true },
  { text: '  Open to interesting collaborations!', type: 'dim' },
  { blank: true },
];

// ===== EASTER EGGS =====
export const easterEggs = {
  'matrix': {
    text: [
      { blank: true },
      { text: '  Initiating matrix protocol...', type: 'green' },
      { text: '  Wake up, Neo...', type: 'green' },
    ],
    matrix: true,
  },
  'skill agentic': {
    text: [
      { blank: true },
      { text: '  > Agentic & Skill Framework Research', type: 'cyan' },
      { blank: true },
      { text: '  I\'m currently researching how autonomous agents can', type: 'dim' },
      { text: '  decompose tasks, select appropriate skills, and adapt', type: 'dim' },
      { text: '  their behavior in dynamic environments. Think LLM-based', type: 'dim' },
      { text: '  agents with a rich skill library that can be dynamically', type: 'dim' },
      { text: '  composed to handle novel situations.', type: 'dim' },
      { blank: true },
      { text: '  Ask me about it sometime — I\'d love to chat!', type: 'yellow' },
      { blank: true },
    ],
  },
  'skill skill': {
    text: [
      { blank: true },
      { text: '  Skills are the building blocks of agentic behavior.', type: 'green' },
      { text: '  They encode domain knowledge, decision patterns, and', type: 'dim' },
      { text: '  procedural expertise that agents can invoke contextually.', type: 'dim' },
      { blank: true },
      { text: '  (This is literally what I\'m writing a paper about)', type: 'yellow' },
      { blank: true },
    ],
  },
  'unlock konami': {
    text: [
      { blank: true },
      { text: '  +30 LIVES', type: 'green' },
      { text: '  Just kidding, you already have infinite lives here.', type: 'dim' },
      { blank: true },
    ],
  },
  'sudo': {
    text: [
      { blank: true },
      { text: '  Permission denied.', type: 'red' },
      { text: '  (Nice try though)', type: 'dim' },
      { blank: true },
    ],
  },
  'exit': {
    text: [
      { blank: true },
      { text: '  You can check out any time you like,', type: 'yellow' },
      { text: '  but you can never leave.', type: 'yellow' },
      { blank: true },
    ],
  },
  'ls': {
    text: [
      { blank: true },
      { text: '  drwxr-xr-x  projects/', type: 'purple' },
      { text: '  drwxr-xr-x  skills/', type: 'purple' },
      { text: '  drwxr-xr-x  papers/', type: 'purple' },
      { text: '  -rw-r--r--  resume.pdf', type: 'green' },
      { blank: true },
    ],
  },
  'whoami': {
    text: [
      { blank: true },
      { text: '  xplon', type: 'green' },
      { text: '  (that\'s me!)', type: 'dim' },
      { blank: true },
    ],
  },
  'date': {
    text: null,
  },
  'echo': {
    text: null,
  },
  'ping': {
    text: [
      { blank: true },
      { text: '  Pong! (latency: ~42ms — that\'s pretty good!)', type: 'green' },
      { blank: true },
    ],
  },
  'neofetch': {
    text: [
      { blank: true },
      { text: '       ████████       xplon@SJTU', type: 'purple' },
      { text: '     ██        ██     ───────────────────────', type: 'dim' },
      { text: '   ██    ██    ██     OS: macOS (probably)', type: 'yellow' },
      { text: '   ██    ██    ██     Host: Shanghai Jiao Tong', type: 'yellow' },
      { text: '   ██          ██    Kernel: neural_network.so', type: 'yellow' },
      { text: '     ██      ██      Shell: unity + pytorch', type: 'yellow' },
      { text: '       ██████        DE: VS Code', type: 'yellow' },
      { text: '   Games: ████████   CPU: C++ × Unity Engine', type: 'green' },
      { text: '   AI:    ███████░░   Memory: Coffee-powered', type: 'green' },
      { text: '   Sleep: ░░░░░░░░░░   Uptime: 23.5 years', type: 'red' },
      { blank: true },
    ],
  },
};

// ===== ADVENTURE MAP =====
// Map: 25 cols × 14 rows
// . = floor, # = wall, P = project, A = about, C = contact, S = skills
const MAP_CHARS = [
  '#########################',  // 0: P@3, A@7, C@19, wall@16-20, P@6
  '#.......................#',  // 1
  '#..P...A...........C....#',  // 2: P@3, A@7, C@19, dots@20-23
  '#..P...........#####....#',  // 3: P@3, wall@14-18, dots@19-23
  '#.......................#',  // 4
  '#.......S...............#',  // 5: S@9
  '#.......................#',  // 6
  '#..P.............#####..#',  // 7: P@3, wall@17-21, dots@22-23
  '#..P.................P..#',  // 8: P@3, P@21
  '#.......................#',  // 9
  '#......P........S.......#',  // 10: P@6, S@15
  '#.......................#',  // 11
  '#.......................#',  // 12
  '#########################',  // 13
];

// Project tile positions (row/col maps to projects[] index)
const PROJECT_TILES = [
  { row: 2, col: 3, projectIdx: 0 },   // Alien Forge
  { row: 3, col: 3, projectIdx: 1 },   // Answer Quest
  { row: 8, col: 3, projectIdx: 2 },   // LSTM
  { row: 8, col: 21, projectIdx: 3 },  // CG Homework
  { row: 10, col: 6, projectIdx: 4 },  // QQ Bot
];

export const adventureMap = {
  chars: MAP_CHARS,
  rows: MAP_CHARS.length,
  cols: MAP_CHARS[0].length,
  tileSize: 28,
  playerStart: { row: 1, col: 1 },
  projectTiles: PROJECT_TILES,
  aboutTile: { row: 2, col: 7 },
  contactTile: { row: 2, col: 19 },
  skillsTile: { row: 5, col: 9 },
  skillsTile2: { row: 10, col: 15 },
};

// ===== RANDOM ENCOUNTERS =====
export const encounters = [
  {
    type: 'trivia',
    prompt: 'What game engine uses C# as its primary scripting language?',
    options: ['Unity', 'Unreal', 'Godot', 'CryEngine'],
    answer: 0,
    reward: { type: 'project', projectIdx: 0 }, // Alien Forge
  },
  {
    type: 'trivia',
    prompt: 'Which framework is commonly used for training LSTM networks?',
    options: ['TensorFlow', 'Pandas', 'PyTorch', 'D3.js'],
    answer: 2,
    reward: { type: 'project', projectIdx: 2 }, // LSTM
  },
  {
    type: 'trivia',
    prompt: 'What university does Wu You attend?',
    options: ['Fudan University', 'Shanghai Jiao Tong', 'Tongji University', 'ECNU'],
    answer: 1,
    reward: { type: 'about' },
  },
  {
    type: 'trivia',
    prompt: 'Which technique renders 3D scenes by tracing light paths?',
    options: ['Rasterization', 'Ray Tracing', 'Voxel Rendering', 'Splatting'],
    answer: 1,
    reward: { type: 'project', projectIdx: 3 }, // CG Homework
  },
  {
    type: 'trivia',
    prompt: 'What field combines autonomous agents with dynamic skill composition?',
    options: ['Web Development', 'Agentic Systems', 'Database Design', 'Network Security'],
    answer: 1,
    reward: { type: 'skills' },
  },
  {
    type: 'trivia',
    prompt: 'What programming language is Unity primarily scripted in?',
    options: ['C++', 'JavaScript', 'C#', 'Swift'],
    answer: 2,
    reward: { type: 'project', projectIdx: 0 },
  },
  {
    type: 'reaction',
    prompt: 'Click as fast as you can!',
    reward: { type: 'project', projectIdx: 4 }, // QQ Bot
  },
  {
    type: 'rps',
    prompt: 'Rock Paper Scissors!',
    reward: { type: 'contact' },
  },
  {
    type: 'trivia',
    prompt: 'Which Python library is used for deep learning research?',
    options: ['NumPy', 'Matplotlib', 'PyTorch', 'Flask'],
    answer: 2,
    reward: { type: 'project', projectIdx: 2 },
  },
  {
    type: 'trivia',
    prompt: 'What does RPG stand for in game design?',
    options: ['Rapid Pixel Graphics', 'Role Playing Game', 'Random Password Generator', 'Real-time Physics Grid'],
    answer: 1,
    reward: { type: 'project', projectIdx: 1 }, // Answer Quest
  },
];
