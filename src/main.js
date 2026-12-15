import { Game } from './core/Game.js';
import { LoadingScreen } from './ui/LoadingScreen.js';
import { Intro } from './ui/Intro.js';
import { applyDom } from './core/i18n.js';
import { Ambience } from './core/Ambience.js';
import { IslandPortfolio } from './ui/IslandPortfolio.js';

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
    if (detail) {
      const message = error && (error.stack || error.message)
        ? String(error.stack || error.message).split('\\n').slice(0, 5).join(' | ')
        : '未知启动错误';
      detail.textContent = '启动错误：' + message;
      detail.style.maxWidth = 'min(900px, 90vw)';
      detail.style.margin = '18px auto';
      detail.style.fontSize = '14px';
      detail.style.lineHeight = '1.6';
      detail.style.overflowWrap = 'anywhere';
    }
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
    new IslandPortfolio({ ambience });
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
