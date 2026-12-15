import { Game } from './core/Game.js';
import { AssetLoader } from './core/AssetLoader.js';

const $ = (id) => document.getElementById(id);
const content = {
 about:{title:'About Me',sub:'关于吴怡霏 · A little introduction',html:`<div class="note-card"><strong>Hi, I’m 吴怡霏！</strong>南京农业大学金融学院金融学专业学生。</div><p>在学习金融的同时，我也喜欢用技术和创意记录成长，让每一次尝试都成为通往更大世界的阶梯。</p><div class="note-card"><strong>正在探索</strong>Python、AI Agent、科研实践与创意表达。</div><p>我希望将金融知识与新兴技术结合，把有趣的想法变成可以实际使用的成果。</p><div class="note-card"><strong>岛主标签</strong>金融学｜科研实践｜AI 探索者</div>`},
 research:{title:'Research Garden',sub:'科研花园 · Questions worth exploring',html:`<div class="note-card"><strong>植物科学与生命探索</strong>记录研究兴趣、课程学习、实验思考与阶段性成果。</div><div class="note-card"><strong>研究笔记</strong>这里将逐步整理文献阅读、研究方法、实验记录和学术写作。</div><p>目前先搭建内容入口，尚未添加未经核实的论文、课题或成果信息。</p>`},
 projects:{title:'Project Workshop',sub:'项目工坊 · Ideas into things',html:`<div class="note-card"><strong>数字作品</strong>收纳网页、交互体验、创意工具与课程项目。</div><div class="note-card"><strong>进行中的想法</strong>把灵感拆成可实践的小步骤，让每个项目都有自己的展示空间。</div><p>项目详情和演示链接将在资料整理后逐项补充。</p>`},
 skills:{title:'Skills Collection',sub:'技能收藏 · Tools in my backpack',html:`<div class="note-card"><strong>学习与研究</strong>资料检索、文献阅读、信息整理、科学表达。</div><div class="note-card"><strong>数字创作</strong>网页体验、视觉表达、内容设计与 AI 辅助工具。</div><p>这里展示的是内容框架，不代表已经核验的熟练度清单。</p>`},
 gallery:{title:'Inspiration Gallery',sub:'灵感画廊 · Small moments, bright ideas',html:`<div class="note-card"><strong>岛屿灵感</strong>樱花、溪流、木桥、花园与温暖的小屋，是这座岛的视觉起点。</div><div class="note-card"><strong>作品与记录</strong>后续可以放入照片、插画、海报、演示文稿和视频。</div><p>画廊会优先展示真实作品，不用占位图片冒充个人成果。</p>`},
 guide:{title:'Island Guide',sub:'游览指南 · Find your way around',html:`<div class="note-card"><strong>电脑</strong>W / A / S / D 移动角色；鼠标右键拖动旋转视角；滚轮缩放；靠近角色可按 E 互动。</div><div class="note-card"><strong>手机或平板</strong>使用屏幕左侧虚拟摇杆移动，右侧按钮进行互动。</div><p>右侧木牌可直接打开各个主题空间；左下角地图可以显示或隐藏。</p>`},
 journal:{title:'Island Journal',sub:'岛屿手记 · Notes from the journey',html:`<div class="note-card"><strong>建岛日记 · 01</strong>先把一座小岛搭起来，再慢慢把真实的经历、作品与想法放进每一间小屋。</div><div class="note-card"><strong>下一步</strong>完善岛屿场景、个人资料、可进入的主题空间与作品展示。</div>`}}
};
function openPanel(key){const item=content[key];if(!item)return;$('panel-title').textContent=item.title;$('panel-subtitle').textContent=item.sub;$('panel-content').innerHTML=item.html;$('panel').classList.remove('hidden')}
function closePanel(){$('panel').classList.add('hidden')}
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();openPanel(b.dataset.open)}));
$('panel-close').addEventListener('click',closePanel);$('panel').addEventListener('click',e=>{if(e.target===$('panel'))closePanel()});
window.addEventListener('keydown',e=>{if(e.key==='Escape')closePanel()});
$('map-button').addEventListener('click',()=>$('island-map').classList.toggle('map-hidden'));
$('map-toggle').addEventListener('click',()=>$('island-map').classList.toggle('map-hidden'));
$('home-view').addEventListener('click',()=>{if(window.__islandGame){window.__islandGame.player.position.set(0,0,6);window.__islandGame.player.group.position.copy(window.__islandGame.player.position);}});
function webglAvailable(){try{const c=document.createElement('canvas');return !!(window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl')))}catch{return false}}
async function boot(){
 if(!webglAvailable()){$('loading').classList.add('hidden');$('fallback').classList.remove('hidden');return}
 const loading=$('loading');const loader=new AssetLoader();loader.onProgress(f=>{$('progress-bar').style.width=Math.round(f*100)+'%';$('progress-label').textContent=Math.round(f*100)+'%'});
 const models=await loader.loadOptional({hero:'assets/hero.glb',house1:'assets/house1.glb',house2:'assets/house2.glb',house3:'assets/house3.glb',tree1:'assets/tree1.glb',tree2:'assets/tree2.glb',grass:'assets/grass.glb',flowers:'assets/flowers.glb',bush:'assets/bush.glb',rock:'assets/rock.glb',mushroom:'assets/mushroom.glb',npc1:'assets/npc1.glb',npc2:'assets/npc2.glb',npc3:'assets/npc3.glb',npc4:'assets/npc4.glb',npc5:'assets/npc5.glb',enemy:'assets/skeleton.glb'});
 const game=new Game($('game'),models);window.__islandGame=game;game.paused=false;game.start();
 setTimeout(()=>{loading.classList.add('fade-out');setTimeout(()=>loading.classList.add('hidden'),550)},250);
}
boot().catch(err=>{console.error(err);$('loading').classList.add('hidden');$('fallback').classList.remove('hidden')});