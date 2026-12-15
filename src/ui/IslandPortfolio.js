const SECTIONS = {
  about: {
    eyebrow: 'ABOUT THE ISLANDER', title: '关于我',
    intro: '你好，我是吴怡霏。欢迎来到我的数字小岛。这里收纳学习、研究、项目实践与生活灵感，也记录一个想法逐渐长成作品的过程。',
    cards: [
      ['🌷','我的小岛','我希望这里不只是简历页面，而是一个可以自由走进、慢慢探索、持续更新的个人空间。'],
      ['📚','学习与思考','关注植物科学相关知识，也喜欢把阅读、课程和研究中的问题整理成清晰的表达。'],
      ['🧩','数字创作','正在尝试把网页、交互设计与三维场景结合，让个人作品拥有更有温度的呈现方式。'],
      ['✉️','联系与交流','欢迎围绕研究学习、项目合作和创意想法展开交流。正式联系方式将在确认后补充。']
    ]
  },
  research: {
    eyebrow: 'RESEARCH NOTES', title: '研究小屋',
    intro: '从问题出发，查找证据、理解机制，再形成自己的判断。这里优先展示有来源、有过程的学习与研究记录。',
    cards: [
      ['🌱','植物免疫','围绕植物如何识别病原、启动防御，以及病原效应子与植物受体之间的互作展开学习。'],
      ['🔬','效应子与受体识别','关注疫霉菌 XEG1 / XLP1 效应子与植物 RXEG1 受体相关机制，整理分子互作与识别过程。'],
      ['📝','阅读与写作','把文献阅读、课程作业和阶段性思考整理成可追溯的笔记，而不是只罗列术语。'],
      ['🧭','持续更新','后续可按研究主题补充文献、实验思路、图表和阶段成果；未核实的数据不会作为结论展示。']
    ]
  },
  projects: {
    eyebrow: 'PROJECT WORKSHOP', title: '项目工坊',
    intro: '这里展示正在制作和逐步完善的作品。每个项目都应有清楚的目标、真实的进度，以及可以实际打开或体验的成果。',
    cards: [
      ['🏝️','Circe Fei Island','正在迭代的个人 3D 数字岛屿，使用 Three.js 与 Vite 构建，包含探索、人物对话和种植互动。'],
      ['📖','植物免疫主题整理','围绕病原效应子与植物免疫识别机制进行资料梳理和写作，持续改善论证与图表表达。'],
      ['🎨','视觉与交互实验','尝试将温暖的绘本式视觉、场景叙事和直观导航结合，提升数字作品的体验。'],
      ['🪴','下一步计划','逐步加入可查看的项目详情、过程图片、成果链接与更新记录。']
    ]
  },
  skills: {
    eyebrow: 'GROWING SKILLS', title: '技能花园',
    intro: '技能会随着学习和实践不断生长。这里先呈现目前能从作品与学习记录中确认的方向，不虚构熟练度或证书。',
    cards: [
      ['🌿','植物科学学习','植物免疫、植物—病原互作相关知识的阅读、理解与整理。'],
      ['✍️','学术表达','资料归纳、结构梳理、论点组织与文字修改。'],
      ['💻','数字工具探索','参与网页内容规划、Three.js 场景体验与前端交互迭代。'],
      ['🤝','持续学习','重视反馈、验证与迭代，逐步把想法落实为可展示的成果。']
    ]
  },
  gallery: {
    eyebrow: 'INSPIRATION GALLERY', title: '灵感画廊',
    intro: '收集作品、照片、设计尝试和日常观察。画廊会随着真实素材逐步补充，不用空白占位图冒充个人作品。',
    cards: [
      ['🌸','岛屿四季','樱花、花园、小桥与溪流构成这座岛的视觉主题。'],
      ['🦋','自然细节','花瓣、蝴蝶与萤火虫等动态细节，让场景更有生命感。'],
      ['📷','作品记录','后续展示经确认的摄影、插画、设计和项目过程图片。'],
      ['💡','灵感收藏','保留从草图到成品的过程，也记录每一次尝试背后的想法。']
    ]
  },
  map: {
    eyebrow: 'ISLAND MAP', title: '小岛导览',
    intro: '把小岛当作一张可以走进去的个人主页。你可以使用键盘移动角色，也可以直接点击右侧导航查看内容。',
    cards: [
      ['🏡','关于我','了解岛主的个人介绍与创作方向。'],
      ['🔬','研究小屋','查看植物科学学习与研究笔记。'],
      ['🛠️','项目工坊','浏览正在制作的数字作品。'],
      ['🌼','技能花园 / 灵感画廊','查看学习方向、技能成长与创作灵感。']
    ]
  },
  help: {
    eyebrow: 'HOW TO EXPLORE', title: '游览指南',
    intro: '不用担心迷路。你可以自由探索，也可以使用页面上的导航按钮直接打开每个空间。',
    cards: [
      ['⌨️','电脑操作','W / A / S / D 或方向键移动；按住鼠标右键拖动旋转视角；滚轮缩放。'],
      ['🚪','进入空间','点击右侧“关于我 / 研究小屋 / 项目工坊”等按钮，直接阅读对应内容。'],
      ['🌱','花园互动','走近菜地按 E：播种、浇水，等待作物成熟后收获。'],
      ['💬','与岛民交谈','靠近岛民按 E 或空格键；按 Esc 可打开继续探索菜单。']
    ]
  }
};

export class IslandPortfolio {
  constructor({ ambience } = {}) {
    this.ambience = ambience;
    this.root = document.getElementById('portfolio-panel');
    this.title = document.getElementById('panel-title');
    this.eyebrow = document.getElementById('panel-eyebrow');
    this.intro = document.getElementById('panel-intro');
    this.content = document.getElementById('panel-content');
    document.querySelectorAll('[data-open-section]').forEach(button => {
      button.addEventListener('click', () => this.open(button.dataset.openSection));
    });
    document.querySelectorAll('[data-panel-close]').forEach(button => {
      button.addEventListener('click', () => this.close());
    });
    document.getElementById('map-open')?.addEventListener('click', () => this.open('map'));
    document.getElementById('help-open')?.addEventListener('click', () => this.open('help'));
    document.getElementById('sound-toggle')?.addEventListener('click', event => {
      const button = event.currentTarget;
      if (!this.ambience) return;
      if (this.ambience.enabled) {
        this.ambience.pause();
        this.ambience.enabled = false;
        button.classList.add('muted');
        button.textContent = '♪';
      } else {
        this.ambience.enabled = true;
        this.ambience.resume?.();
        button.classList.remove('muted');
        button.textContent = '♫';
      }
    });
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !this.root.classList.contains('hidden')) this.close();
    });
  }

  open(key) {
    const data = SECTIONS[key];
    if (!data) return;
    this.eyebrow.textContent = data.eyebrow;
    this.title.textContent = data.title;
    this.intro.textContent = data.intro;
    this.content.replaceChildren(...data.cards.map(([icon, title, body]) => {
      const card = document.createElement('section');
      card.className = 'info-card';
      const symbol = document.createElement('div');
      symbol.className = 'card-icon';
      symbol.textContent = icon;
      const heading = document.createElement('h3');
      heading.textContent = title;
      const paragraph = document.createElement('p');
      paragraph.textContent = body;
      card.append(symbol, heading, paragraph);
      return card;
    }));
    this.root.classList.remove('hidden');
    this.root.querySelector('.panel-close')?.focus();
  }

  close() {
    this.root.classList.add('hidden');
  }
}
