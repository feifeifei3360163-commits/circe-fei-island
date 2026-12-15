// Island guide characters introduce the real owner and the sections of this
// personal space. Keep claims grounded in the profile already shown on the island.
export const CONTACT_EMAIL = '';

export const NPCS = [
  {
    id: 'innkeeper',
    name: '小岛向导 · Nia',
    color: 0xffa6b8,
    model: 'npc1',
    position: { x: 3.5, z: 0 },
    lines: {
      zh: [
        '欢迎来到 Circe Fei Island！这里是吴怡霏的个人数字小岛。',
        '这座岛记录着她的学习、研究、项目和生活灵感。你可以自由走动，靠近建筑和岛民，按 E 与他们互动。',
        '先从中央的小路开始吧。每一处小屋都藏着一部分她的故事。',
      ],
      en: [
        'Welcome to Circe Fei Island, the personal digital island of Yi-Fei Wu.',
        'This is a place for learning, research, projects, and everyday inspiration. Walk around and press E near a place or islander to interact.',
        'Follow the path from the center. Each little house holds a part of the story.',
      ],
      es: [
        '¡Bienvenido a Circe Fei Island, la isla digital personal de Yi-Fei Wu!',
        'Este espacio reúne aprendizaje, investigación, proyectos e inspiración cotidiana. Camina y pulsa E cerca de un lugar o habitante para interactuar.',
        'Sigue el sendero central: cada casita guarda una parte de su historia.',
      ],
    },
  },
  {
    id: 'blacksmith',
    name: '研究员 · Rowan',
    color: 0x9aa4ad,
    model: 'npc2',
    position: { x: 1.1, z: 3.3 },
    lines: {
      zh: [
        '这里是研究小屋。研究不是一串名词，而是从一个问题出发，查找证据、设计实验，再慢慢形成自己的判断。',
        '岛主近期整理过植物免疫相关内容，包括疫霉菌效应子、植物受体识别与病原互作机制。',
        '你可以把这里当作研究笔记的入口，之后还会继续补充课题、阅读和阶段性成果。',
      ],
      en: [
        'This is the research cottage: a place for questions, evidence, experiments, and independent thinking.',
        'Recent work has included plant immunity, Phytophthora effectors, plant receptor recognition, and host–pathogen interactions.',
        'Think of this as an entrance to research notes, topics, reading, and future findings.',
      ],
      es: [
        'Esta es la casa de investigación: un espacio para preguntas, evidencias, experimentos y pensamiento propio.',
        'Entre los temas recientes están la inmunidad vegetal, los efectores de Phytophthora y el reconocimiento entre receptores vegetales y patógenos.',
        'Aquí se irán reuniendo notas, temas de estudio y resultados.',
      ],
    },
  },
  {
    id: 'merchant',
    name: '项目管家 · Pip',
    color: 0xcf9b3b,
    model: 'npc3',
    position: { x: -2.8, z: 2.1 },
    lines: {
      zh: [
        '欢迎来到项目工坊。这里展示正在做的数字作品、课程实践和个人项目。',
        'Circe Fei Island 本身也是一个持续迭代的作品：从场景设计、3D 模型到交互和网页部署，都在这里逐步完善。',
        '之后每个项目都可以拥有独立介绍、图片、链接和完成进度，不会只放一张静态图片。',
      ],
      en: [
        'Welcome to the project workshop, where digital creations, coursework, and personal projects will be presented.',
        'Circe Fei Island is itself an evolving project, from world design and 3D models to interaction and web deployment.',
        'Each project can have its own description, images, links, and progress.',
      ],
      es: [
        'Bienvenido al taller de proyectos, donde se mostrarán creaciones digitales, trabajos académicos y proyectos personales.',
        'Circe Fei Island también es un proyecto en evolución: diseño del mundo, modelos 3D, interacción y publicación web.',
        'Cada proyecto tendrá su descripción, imágenes, enlaces y progreso.',
      ],
    },
  },
  {
    id: 'bard',
    name: '灵感收藏家 · Lumi',
    color: 0x6b8fbf,
    model: 'npc4',
    position: { x: -2.8, z: -2.1 },
    lines: {
      zh: [
        '灵感画廊收藏的是作品、照片、设计尝试和生活中的小发现。',
        '这里不只展示“完成品”，也会保留创作过程，让人看到想法如何慢慢变成作品。',
        '花园、樱花树和小桥也属于这座岛的故事。欢迎慢慢逛，不必赶路。',
      ],
      en: [
        'The inspiration gallery collects creations, photographs, design experiments, and small discoveries.',
        'It is not only for finished work; it can also show the process behind each idea.',
        'The garden, cherry trees, and little bridge are part of the island story too. Take your time.',
      ],
      es: [
        'La galería reúne creaciones, fotografías, pruebas de diseño y pequeños descubrimientos.',
        'No solo muestra obras terminadas: también puede contar el proceso detrás de cada idea.',
        'El jardín, los cerezos y el pequeño puente también forman parte de la historia. Tómate tu tiempo.',
      ],
    },
  },
  {
    id: 'mayor',
    name: '岛主留言 · Fei',
    color: 0x8a6bbf,
    model: 'npc5',
    position: { x: 1.1, z: -3.3 },
    lines: {
      zh: [
        '谢谢你来到我的小岛。',
        '我希望这里不只是一个简历网页，而是一个可以走进去、可以互动，也能持续生长的个人空间。',
        '如果你想了解某个部分，可以从小屋开始探索。更多个人介绍和联系方式会在资料确认后补全。',
      ],
      en: [
        'Thank you for visiting my island.',
        'I want this to be more than a résumé page: a personal space you can enter, explore, interact with, and watch grow.',
        'Start with the cottages to explore each section. More profile details and contact information will be added once confirmed.',
      ],
      es: [
        'Gracias por visitar mi isla.',
        'Quiero que sea algo más que una página de currículum: un espacio personal al que puedas entrar, explorar e interactuar.',
        'Empieza por las casitas. Añadiré más detalles del perfil y contacto cuando estén confirmados.',
      ],
    },
  },
];
