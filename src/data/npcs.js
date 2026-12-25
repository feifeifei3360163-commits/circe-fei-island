// Island guide dialogue based on the owner's verified finance, project and campus profile.
export const CONTACT_EMAIL = '';

export const NPCS = [
  {
    id: 'innkeeper',
    name: '小岛向导 · Nia',
    color: 0xffa6b8,
    model: 'npc1',
    position: { x: 4.95, z: 0.44 },
    lines: {
      zh: [
        '欢迎来到 Circe Fei Island！这里是吴怡霏的个人数字小岛。',
        '岛主是金融学专业学生，正在学习 Python，探索 AI Agent、科研与创意表达。',
        '沿着小路逛逛吧：每间小屋分别介绍她的个人经历、学习实践、项目与技能。',
      ],
      en: [
        'Welcome to Circe Fei Island, the personal portfolio island of Yi-Fei Wu.',
        'She studies finance and is learning Python while exploring AI agents, research, and creative expression.',
        'Follow the paths to discover her profile, learning, projects, and skills.',
      ],
      es: [
        '¡Bienvenido a Circe Fei Island, el portafolio personal de Yi-Fei Wu!',
        'Estudia finanzas y está aprendiendo Python mientras explora agentes de IA, investigación y expresión creativa.',
        'Sigue los caminos para descubrir su perfil, aprendizaje, proyectos y habilidades.',
      ],
    },
  },
  {
    id: 'blacksmith',
    name: '学习伙伴 · Rowan',
    color: 0x9aa4ad,
    model: 'npc2',
    position: { x: -4.66, z: -1.26 },
    lines: {
      zh: [
        '这里记录金融学学习、数据处理和 AI 工具探索。',
        '岛主正在学习 Python，尝试使用 DeepSeek API 搭建 Agent，进行文献抽取与表格整理。',
        '去左边的绿瓦小屋看看吧。她还做过一个叫 FinLens 的金融决策实验室。',
      ],
      en: [
        'This cottage presents finance learning, data work, and exploration of AI tools.',
        'She is learning Python and experimenting with DeepSeek API agents for literature extraction and table organization.',
        'Plant-immunity material was an elective assignment, not her major.',
      ],
      es: [
        'Esta casa presenta sus estudios de finanzas, análisis de datos y herramientas de IA.',
        'Está aprendiendo Python y probando agentes con la API de DeepSeek.',
        'El material sobre inmunidad vegetal fue un trabajo optativo, no su especialidad.',
      ],
    },
  },
  {
    id: 'merchant',
    name: '项目管家 · Pip',
    color: 0xcf9b3b,
    model: 'npc3',
    position: { x: 8.71, z: -2.15 },
    lines: {
      zh: [
        '欢迎来到项目工坊。这里展示真实参与过的课题、竞赛作品和数字项目。',
        '包括科学 DV、仲景八大宛药文创、邮票里的中国交通发展，以及 FinLens 金融决策工具。',
        '那间金色屋顶的小屋就是项目工坊。',
      ],
      en: [
        'Welcome to the project workshop, featuring research projects, competitions, and digital work.',
        'Projects include a science video, a traditional medicine cultural-creative project, transport-history stamps, and FinLens.',
        'Each entry distinguishes individual contributions from team achievements.',
      ],
      es: [
        'Bienvenido al taller de proyectos: investigación, concursos y proyectos digitales.',
        'Cada entrada distingue las contribuciones personales de los logros del equipo.',
      ],
    },
  },
  {
    id: 'bard',
    name: '灵感收藏家 · Lumi',
    color: 0x6b8fbf,
    model: 'npc4',
    position: { x: -11.33, z: 1.76 },
    lines: {
      zh: [
        '这里收藏视觉表达、PPT、展板、板绘和视频剪辑作品。',
        '也会逐步加入校园活动、团队协作和项目成果的真实记录。',
        '如果想看小岛的风景，沿着木桥往瀑布走吧。',
      ],
      en: [
        'This gallery collects visual presentations, posters, drawing, and video editing.',
        'It will also include real records of campus activities, teamwork, and project outcomes.',
        'The gallery uses authentic materials rather than invented examples.',
      ],
      es: [
        'Esta galería reúne presentaciones, carteles, ilustraciones y edición de vídeo.',
        'Se añadirán registros reales de actividades y proyectos.',
      ],
    },
  },
  {
    id: 'mayor',
    name: '岛主留言 · Fei',
    color: 0x8a6bbf,
    model: 'npc5',
    position: { x: 8.6, z: 11.64 },
    lines: {
      zh: [
        '谢谢你来到我的小岛。',
        '我把学习和创作中的片段放进了这些小屋。窗上的花箱和屋前的小桥，也是我想留给访客的风景。',
        '欢迎从右侧菜单进入不同的小屋，了解我的经历与项目。',
      ],
      en: [
        'Thank you for visiting my island.',
        'I want this place to show how learning, practice, and creativity become real work.',
        'Choose a cottage from the menu to explore my experience and projects.',
      ],
      es: [
        'Gracias por visitar mi isla.',
        'Este espacio muestra cómo el aprendizaje y la creatividad se convierten en proyectos.',
        'Elige una casa del menú para explorar mis experiencias y proyectos.',
      ],
    },
  },
];
