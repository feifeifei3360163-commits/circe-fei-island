import { drawMap, stops } from './Map.js';
const SECTIONS = {
  about: {
    eyebrow: 'ABOUT THE ISLANDER',
    title: '关于我',
    intro:
      '你好，我是吴怡霏，一名金融学专业学生。正在深入学习 Python，探索 AI Agent、科研与创意表达。希望把每一次尝试都变成看得见的成长。',
    cards: [
      ['🌷', 'circe fei', '珍惜当下。这里记录我的学习、项目、校园经历与创意实践。'],
      [
        '🎓',
        '金融学与数字探索',
        '以金融学为专业基础，同时学习 Python、数据处理与 AI Agent，尝试把技术应用到真实问题中。',
      ],
      ['🧩', '做中学', '从课题研究、团队协作到数字作品，重视把想法落实为可以展示和验证的成果。'],
      ['✉️', '交流与合作', '欢迎围绕金融、数据分析、AI 应用、项目实践与创意表达交流。'],
    ],
  },
  research: {
    eyebrow: 'RESEARCH & LEARNING',
    title: '研究与学习',
    intro: '从金融决策到文献整理，我在学习怎样把数据和模型用在具体问题里。',
    cards: [
      [
        '📊',
        'FinLens 金融决策实验室',
        '面向大学生的智能金融决策工具，尝试连接金融知识、数据分析与 AI 辅助，让投资学习更简单、更理性。',
      ],
      ['🔎', '课题全流程实践', '熟悉课题申报、过程推进、结题、成果展评与答辩，累计参与五个课题与作品。'],
      [
        '🤖',
        'AI Agent 学习',
        '学习 Python，尝试使用 DeepSeek API 搭建 Agent，进行文献抽取、表格整理，并接触 Agent 评测框架。',
      ],
      [
        '📝',
        '专题课程作业',
        '在一篇选修课作业里，我用图表梳理了植物免疫中的“诱饵战术”，也练习了如何把复杂的原理讲清楚。',
      ],
    ],
  },
  projects: {
    eyebrow: 'PROJECT WORKSHOP',
    title: '项目工坊',
    intro: '从第一次拍科学短片，到搭建这座岛，我在项目里做过实验、剪过视频，也站上过答辩台。',
    cards: [
      [
        '🏝️',
        'circe fei Island',
        '个人作品集从二维网页发展为可探索的三维互动岛屿，尝试把个人介绍、项目成果与兴趣方向放进可进入的场景。',
      ],
      [
        '🧪',
        '牛顿第三定律探究及科学 DV · 第一作者',
        '三人课题，负责实验设计与验证、拍摄和剪辑；获 2023 年河南省青少年科技创新大赛科学 DV 一等奖、校园发明创意作品征集高中组金奖。',
      ],
      [
        '🌿',
        '中药文创：仲景八大宛药 · 主讲人',
        '八人团队，负责各级汇报答辩、视觉设计、展板与影像制作；项目入围中国国际大学生创新大赛（2023）总决赛，并获多项省级与校级成果。',
      ],
      [
        '🚆',
        '邮票里的中国交通发展 · 第一作者',
        '两人课题，独立完成选题、资料整理与报告；获 2024 年河南省青少年科技创新大赛青少年科技创意三等奖。',
      ],
      ['🧬', '青蒿素分子结构研究 · 课题组成员', '参与课题设计与成果材料整理，获校课题研究综合创新成果奖。'],
    ],
  },
  skills: {
    eyebrow: 'GROWING SKILLS',
    title: '技能花园',
    intro: '我常用 Excel 整理数据，用图表和影像讲述过程。最近也在用 Python 试着减少重复工作。',
    cards: [
      [
        '💻',
        '编程与 AI',
        'Python 基础；使用 DeepSeek API 搭建 Agent，进行文献抽取与表格整理；学习 Agent 评测框架。',
      ],
      ['📊', '数据处理', 'Excel 函数、数据透视表、图表、问卷录入、数据清洗、基础统计与学术排版。'],
      ['🔬', '科研全流程', '课题申报、结题、成果展评、材料整理、项目汇报与答辩准备。'],
      ['🎨', '呈现与表达', '国赛项目主讲、汇报稿、PPT、展板、板绘、视觉设计与视频剪辑。'],
    ],
  },
  gallery: {
    eyebrow: 'CAMPUS & CREATIVE GALLERY',
    title: '灵感画廊',
    intro: '这里收着我在校园与创作中留下的一些片段。选一处岛上的风景，去看看我给它设计的细节。',
    cards: [
      ['🏅', '竞赛与荣誉', '研究性学习创新研究之星、征文奖项、科学营优秀营员、三好学生等经历。'],
      ['🎤', '汇报与答辩', '记录项目主讲、成果展评、答辩准备和团队协作中的重要片段。'],
      ['🖼️', '视觉创作', '展示 PPT、展板、板绘、视频剪辑与网页交互设计。'],
      ['🌱', '成长记录', '保留从想法、草图、尝试到成果的过程。'],
    ],
  },
  map: {
    eyebrow: 'ISLAND MAP',
    title: '小岛地图',
    intro: '选一处目的地，就能直接走到那里。到达小屋门前后，按 E 或点互动按钮进入。',
    cards: [],
  },
  life: { eyebrow: 'ISLAND LIFE', title: '岛民手记', cards: [] },
  help: {
    eyebrow: 'FIELD GUIDE',
    title: '游览指南',
    intro: '从樱花树下出发，走近小屋、菜地或岛民就会看到互动提示。',
    cards: [
      ['', '走动和转身', '按方向键或 W A S D 移动。按住鼠标右键拖动环视，滚轮缩放。'],
      ['', '触屏操作', '推左侧摇杆移动，在空白处滑动转向，双指缩放。A 互动，B 攻击。'],
      ['', '拜访和种植', '用 E 或空格交谈、进屋、播种和收获。鼠标也可以直接点屏幕上的提示。'],
      [
        '',
        '探索和挑战',
        '按 M 选目的地，按 H 打开指南。挑战时靠近守卫，点击鼠标左键或按 F 挥动花杖。Esc 返回。',
      ],
    ],
  },
};

export class IslandPortfolio {
  constructor({ ambience }) {
    this.ambience = ambience;
    this.root = document.getElementById('portfolio-panel');
    this.content = document.getElementById('panel-content');
    this.footer = this.root.querySelector('footer');
    document.querySelectorAll('[data-open-section]').forEach((button) => {
      button.onclick = () => this.open(button.dataset.openSection);
    });
    this.root
      .querySelectorAll('[data-panel-close]')
      .forEach((button) => (button.onclick = () => this.close()));
    this.root.addEventListener('cancel', (e) => {
      e.preventDefault();
      this.close();
    });
    this.root.addEventListener('click', (e) => {
      if (e.target === this.root) this.close();
    });
    window.addEventListener('keydown', (event) => {
      if (!this.game || this.root.open || event.repeat || event.ctrlKey || event.metaKey || event.altKey)
        return;
      if (event.code === 'KeyM') this.open('map');
      if (event.code === 'KeyH') this.open('help');
    });
    drawMap(document.getElementById('minimap'));
  }
  attach(game) {
    this.game = game;
    document.getElementById('paw').classList.add('unread');
  }
  destination(index) {
    const [label, detail, x, z] = stops[index];
    const b = document.createElement('button');
    b.className = 'visit';
    b.innerHTML = '<b>' + label + '　↗</b><small>' + detail + '</small>';
    b.onclick = () => {
      this.close();
      this.game.travel(x, z, index);
    };
    this.content.append(b);
  }
  open(key) {
    const data = SECTIONS[key],
      g = this.game;
    if (!data || (g && !g.player.alive)) return;
    if (g) {
      g.paused = true;
      g.input.reset();
      g.dialogue.close();
      g.dialogue.hidePrompt();
    }
    document.getElementById('panel-eyebrow').textContent = data.eyebrow;
    document.getElementById('panel-title').textContent = data.title;
    document.getElementById('panel-intro').textContent =
      key === 'life'
        ? '已收获 ' +
          g.farm.harvested +
          ' 份番茄　·　体力 ' +
          g.player.health +
          ' / 100　·　森林守卫' +
          (g.enemy.alive ? '正在等候' : '已被击败')
        : data.intro;
    this.content.replaceChildren();
    this.footer.querySelectorAll('.extra').forEach((b) => b.remove());
    if (g) {
      if (key === 'map') stops.forEach((_, i) => this.destination(i));
      if (key === 'life') {
        document.getElementById('paw').classList.remove('unread');
        [1, 3, 9, 0].forEach((i) => this.destination(i));
      }
      if (key === 'gallery') [0, 2].forEach((i) => this.destination(i));
      if (key === 'help') {
        const sound = document.createElement('button');
        sound.className = 'extra';
        const update = () => {
          sound.textContent = this.ambience.enabled ? '关闭海浪声' : '开启海浪声';
        };
        sound.onclick = () => {
          this.ambience.enabled = !this.ambience.enabled;
          if (this.ambience.enabled) this.ambience.start();
          else this.ambience.pause();
          update();
        };
        update();
        this.footer.prepend(sound);
      }
    }
    for (const [icon, title, body] of data.cards) {
      const card = document.createElement('section');
      card.className = 'info-card';
      for (const [tag, value] of [
        ['div', icon],
        ['h3', title],
        ['p', body],
      ]) {
        const el = document.createElement(tag);
        el.textContent = value;
        if (tag === 'div') el.className = 'card-icon';
        card.append(el);
      }
      this.content.append(card);
    }
    if (!this.root.open) this.root.showModal();
    this.root.scrollTop = 0;
  }
  close() {
    this.root.close();
    if (this.game) {
      this.game.paused = false;
      this.game.input.reset();
      this.game.canvas.focus({ preventScroll: true });
    }
  }
}
