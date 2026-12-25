import nipplejs from 'nipplejs';

// Mounts an on-screen virtual joystick (bottom-left) + action button (bottom-right)
// and feeds them into the shared Input. Only used on touch devices.
export class TouchControls {
  constructor(input) {
    this.input = input;
    this.root = document.getElementById('touch-controls');
    this.zone = document.getElementById('joystick-zone');
    this.button = document.getElementById('action-button');
  }

  mount() {
    this.root.classList.remove('hidden');

    this.joystick = nipplejs.create({
      zone: this.zone,
      mode: 'static',
      position: { left: '50%', top: '50%' },
      color: '#fef5da',
      size: 103,
    });

    this.joystick.on('move', (_evt, data) => {
      if (!data.vector) return;
      // nipplejs vector: y is up-positive; game moveY is up-negative.
      this.input.setTouchMove(data.vector.x, -data.vector.y);
    });
    this.joystick.on('end', () => this.input.setTouchMove(0, 0));

    this.button.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.input.tap();
    });
  }
}
