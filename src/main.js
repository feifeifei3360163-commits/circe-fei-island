import { Game } from './core/Game.js';
import { AssetLoader } from './core/AssetLoader.js';
import { LoadingScreen } from './ui/LoadingScreen.js';
import { Intro } from './ui/Intro.js';
import { applyDom } from './core/i18n.js';
import { Ambience } from './core/Ambience.js';

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch (e) {
    return false;
  }
}

async function boot() {
  applyDom(); // fill [data-i18n] text (default English)
  const loading = new LoadingScreen();

  if (!webglAvailable()) {
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('fallback').classList.remove('hidden');
    return;
  }

  const loader = new AssetLoader();
  loader.onProgress((f) => loading.setProgress(f));

  // External GLB files are optional. Some browsers/networks finish downloading
  // them but take a very long time to parse them, leaving the 100% screen stuck.
  // Start the playable island after a short deadline with whatever models are
  // already available; missing models use the built-in lightweight geometry.
  const asset = (name) => `https://raw.githubusercontent.com/holokat/game-assets/main/site/collections/farm/beach/optimized-glb/${name}`;
  const modelTask = loader.loadOptional({
    house1: asset('Cottage.glb'),
    house2: asset('Farmhouse.glb'),
    house3: asset('Mushroom-House.glb'),
    tree1: asset('crop-cherry-blossom-tree-stage-4-full-bloom.glb'),
    tree2: asset('crop-peach-tree-stage-4-fruiting.glb'),
    flowers: asset('Flower-beds.glb'),
    grass: asset('Wildflower-meadow.glb'),
  }).catch((error) => {
    console.warn('[assets] Optional models failed; starting with built-in models.', error);
    return loader.models;
  });

  let modelTimer;
  const models = await Promise.race([
    modelTask,
    new Promise((resolve) => {
      modelTimer = setTimeout(() => {
        console.warn('[assets] Model loading deadline reached; starting island now.');
        resolve(loader.models);
      }, 8000);
    }),
  ]);
  clearTimeout(modelTimer);
  loading.setProgress(1);

  const canvas = document.getElementById('game');
  const game = new Game(canvas, models);
  game.paused = true; // gate input until the intro modal is dismissed
  game.start();

  // Small delay so the loading screen is perceptible and the first frame is ready.
  setTimeout(() => loading.hide(), 400);

  // Looping ambience; starts on the first user gesture (intro dismiss).
  const ambience = new Ambience();

  // Show the intro just as the loading screen fades, over the live scene.
  const intro = new Intro();
  setTimeout(() => intro.show(() => {
    game.paused = false;
    ambience.start();
  }), 500);

  // Escape opens the same modal as a pause menu ("Continuar").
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
}

boot();
