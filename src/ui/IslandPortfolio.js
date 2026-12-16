const SECTIONS = {
  about: {
    eyebrow: 'ABOUT THE ISLANDER',
    title: '关于我',
    intro: '你好，我是吴怡霏，一名金融学专业学生。正在深入学习 Python，探索 AI Agent、科研与创意表达。希望把每一次尝试都变成看得见的成长。',
    cards: [
      ['🌷','Carpe Diem','珍惜当下。这里记录我的学习、项目、校园经历与创意实践。'],
      ['🎓','金融学与数字探索','以金融学为专业基础，同时学习 Python、数据处理与 AI Agent，尝试把技术应用到真实问题中。'],
      ['🧩','做中学','从课题研究、团队协作到数字作品，重视把想法落实为可以展示和验证的成果。'],
      ['✉️','交流与合作','欢迎围绕金融、数据分析、AI 应用、项目实践与创意表达交流。']
    ]
  },
  research: {
    eyebrow: 'RESEARCH & LEARNING',
    title: '研究与学习',
    intro: '这里呈现真实参与过的课题与学习实践。植物免疫相关内容属于课程专题作业，不代表我的专业方向。',
    cards: [
      ['📊','FinLens 金融决策实验室','面向大学生的智能金融决策工具，尝试连接金融知识、数据分析与 AI 辅助，让投资学习更简单、更理性。'],
      ['🔎','课题全流程实践','熟悉课题申报、过程推进、结题、成果展评与答辩，累计参与五个课题与作品。'],
      ['🤖','AI Agent 学习','学习 Python，尝试使用 DeepSeek API 搭建 Agent，进行文献抽取、表格整理，并接触 Agent 评测框架。'],
      ['📝','专题课程作业','课程中的跨学科专题会单独标注为课程作业，不与金融学专业或长期研究方向混淆。']
    ]
  },
  projects: {
    eyebrow: 'PROJECT WORKSHOP',
    title: '项目工坊',
    intro: '这里展示有明确分工、过程和成果的项目经历。每项经历都按实际参与情况呈现。',
    cards: [
      ['🏝️','Carpe Diem Island / Circe Fei Island','个人作品集从二维网页发展为可探索的三维互动岛屿，尝试把个人介绍、项目成果与兴趣方向放进可进入的场景。'],
      ['🧪','牛顿第三定律探究及科学 DV · 第一作者','三人课题，负责实验设计与验证、拍摄和剪辑；获 2023 年河南省青少年科技创新大赛科学 DV 一等奖、校园发明创意作品征集高中组金奖。'],
      ['🌿','中药文创：仲景八大宛药 · 主讲人','八人团队，负责各级汇报答辩、视觉设计、展板与影像制作；项目入围中国国际大学生创新大赛（2023）总决赛，并获多项省级与校级成果。'],
      ['🚆','邮票里的中国交通发展 · 第一作者','两人课题，独立完成选题、资料整理与报告；获 2024 年河南省青少年科技创新大赛青少年科技创意三等奖。'],
      ['🧬','青蒿素分子结构研究 · 课题组成员','参与课题设计与成果材料整理，获校课题研究综合创新成果奖。']
    ]
  },
  skills: {
    eyebrow: 'GROWING SKILLS',
    title: '技能花园',
    intro: '技能以实际学习和项目经历为依据，不虚构熟练度、证书或专业资质。',
    cards: [
      ['💻','编程与 AI','Python 基础；使用 DeepSeek API 搭建 Agent，进行文献抽取与表格整理；学习 Agent 评测框架。'],
      ['📊','数据处理','Excel 函数、数据透视表、图表、问卷录入、数据清洗、基础统计与学术排版。'],
      ['🔬','科研全流程','课题申报、结题、成果展评、材料整理、项目汇报与答辩准备。'],
      ['🎨','呈现与表达','国赛项目主讲、汇报稿、PPT、展板、板绘、视觉设计与视频剪辑。']
    ]
  },
  gallery: {
    eyebrow: 'CAMPUS & CREATIVE GALLERY',
    title: '灵感画廊',
    intro: '收录真实的项目过程、校园活动与创意作品。后续以本人提供的照片和作品素材为准，不用虚构图片代替。',
    cards: [
      ['🏅','竞赛与荣誉','研究性学习创新研究之星、征文奖项、科学营优秀营员、三好学生等经历。'],
      ['🎤','汇报与答辩','记录项目主讲、成果展评、答辩准备和团队协作中的重要片段。'],
      ['🖼️','视觉创作','展示 PPT、展板、板绘、视频剪辑与网页交互设计。'],
      ['🌱','成长记录','保留从想法、草图、尝试到成果的过程。']
    ]
  },
  map: {
    eyebrow: 'ISLAND MAP',
    title: '小岛导览',
    intro: '每一间小屋对应一个真实的个人内容板块。你也可以通过右侧菜单直接进入。',
    cards: [
      ['🏡','关于我','金融学专业、Carpe Diem 理念与个人介绍。'],
      ['📚','研究与学习','金融决策工具、AI Agent 学习与课题实践。'],
      ['🛠️','项目工坊','科研项目、竞赛作品与个人数字作品。'],
      ['🌼','技能与画廊','数据处理、AI、表达能力、校园经历与创作记录。']
    ]
  },
  help: {
    eyebrow: 'HOW TO EXPLORE',
    title: '游览指南',
    intro: '可以自由探索小岛，也可以直接点击右侧的木质导航。',
    cards: [
      ['⌨️','电脑操作','W / A / S / D 或方向键移动；按住鼠标右键拖动旋转视角；滚轮缩放。'],
      ['🚪','进入空间','点击右侧“关于我 / 研究与学习 / 项目工坊”等入口，打开对应内容。'],
      ['🗺️','岛屿地图','点击左下方地图按钮，查看岛屿内容分区。'],
      ['↩️','返回小岛','点击内容面板右上角关闭按钮，或按 Esc 返回场景。']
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
