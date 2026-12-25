import { Game } from './core/Game.js';
import { LoadingScreen } from './ui/LoadingScreen.js';
import { applyDom } from './core/i18n.js';
import { Ambience } from './core/Ambience.js';
import { IslandPortfolio } from './ui/IslandPortfolio.js';

// The island is built entirely from local Three.js geometry. Avoid remote GLB
// requests at startup so GitHub Pages can open the scene reliably on slow networks.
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
      detail.textContent = '启动错误：' + String(error?.stack || error?.message || '未知启动错误').split('\n').slice(0, 5).join(' | ');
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
    loading.setProgress(0.35);
    const canvas = document.getElementById('game');
    canvas.tabIndex = 0;

    const game = new Game(canvas, {});
    loading.setProgress(0.88);
    game.paused = false;
    game.start();

    const ambience = new Ambience();
    new IslandPortfolio({ ambience });
    loading.setProgress(1);
    setTimeout(() => loading.hide(), 220);
    // Enter directly into the island; the guide is available from the book icon.
    ambience.start();
  } catch (error) {
    showStartupError(error);
  }
}

window.addEventListener('error', event => {
  console.error('[Circe Fei Island] Runtime error:', event.error || event.message);
});
window.addEventListener('unhandledrejection', event => {
  console.error('[Circe Fei Island] Unhandled promise rejection:', event.reason);
});

boot();
