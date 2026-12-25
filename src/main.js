import { Game } from './core/Game.js';
import { LoadingScreen } from './ui/LoadingScreen.js';
import { Ambience } from './core/Ambience.js';
import { IslandPortfolio } from './ui/IslandPortfolio.js';

const loading = new LoadingScreen();
const canvas = document.getElementById('game');
const portfolio = new IslandPortfolio({ ambience: new Ambience() });
loading.setProgress(0.26);
requestAnimationFrame(() => {
  try {
    const game = new Game(canvas);
    portfolio.attach(game);
    game.portfolio = portfolio;
    loading.setProgress(0.85);
    game.start();
    requestAnimationFrame(() => {
      loading.setProgress(1);
      loading.hide();
    });
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      game.paused = true;
      fallback();
    });
  } catch (error) {
    console.error(error);
    fallback();
  }
});
function fallback() {
  loading.hide();
  document.getElementById('fallback').classList.remove('hidden');
  document.getElementById('app').classList.add('roaming');
  document.querySelectorAll('#map-open,.tools,#touch-controls').forEach((el) => el.classList.add('hidden'));
}
