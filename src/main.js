import { Game } from './core/Game.js';
import { LoadingScreen } from './ui/LoadingScreen.js';
import { Intro } from './ui/Intro.js';
import { applyDom } from './core/i18n.js';
import { Ambience } from './core/Ambience.js';

// Boot with procedural geometry only. The project already contains complete
// placeholder world models; remote GLB downloads are deliberately not required
// for the island to start. This avoids a network/decoder dependency at startup.
function showStartupError(error) {
  console.error('[Circe Fei Island] Startup failed:', error);
  const loading = document.getElementById('loading');
  const fallback = document.getElementById('fallback');
  if (loading) loading.classList.add('hidden');
  if (fallback) {
    fallback.classList.remove('hidden');
    const title = fallback.querySelector('.loading-title');
    const detail = fallback.querySelector('p[data-i18n="fallback.text"]');
    if (title) title.textContent = '小岛暂时无法启动';
    if (detail) detail.textContent = '浏览器可能暂时无法创建 3D 场景。请刷新页面，或尝试更新浏览器/开启硬件加速。';
  }
}

function boot() {
  try {
    applyDom();
    const loading = new LoadingScreen();
    loading.setProgress(1);

    const canvas = document.getElementById('game');
    // No external model downloads: Game uses the built-in procedural houses,
    // trees, villagers and island geometry immediately.
    const game = new Game(canvas, {});
    game.paused = true;
    game.start();

    setTimeout(() => loading.hide(), 250);

    const ambience = new Ambience();
    const intro = new Intro();
    setTimeout(() => intro.show(() => {
      game.paused = false;
      ambience.start();
    }), 350);

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && !game.paused) {
        game.paused = true;
        ambience.pause();
        intro.show(() => {
          game.paused = false;
          ambience.resume();
        }, 'continue');
      }
    });
  } catch (error) {
    showStartupError(error);
  }
}

window.addEventListener('error', (event) => {
  console.error('[Circe Fei Island] Runtime error:', event.error || event.message);
});
window.addEventListener('unhandledrejection', (event) => {
  console.error('[Circe Fei Island] Unhandled promise rejection:', event.reason);
});

boot();
