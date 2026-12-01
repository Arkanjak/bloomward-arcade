// Keyboard and mouse state, sampled once per frame by the world.
// The ship answers in the same frame the key or mouse moves.

export function makeInput(canvas) {
  const keys = new Set();
  const mouse = { x: 480, y: 480, down: false, seen: false };
  const pressed = new Set();

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (!keys.has(key)) pressed.add(key);
    keys.add(key);
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.key.toLowerCase());
  });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
    mouse.seen = true;
  });
  canvas.addEventListener('mousedown', () => { mouse.down = true; });
  window.addEventListener('mouseup', () => { mouse.down = false; });

  function axis() {
    let x = 0;
    let y = 0;
    if (keys.has('a') || keys.has('arrowleft')) x -= 1;
    if (keys.has('d') || keys.has('arrowright')) x += 1;
    if (keys.has('w') || keys.has('arrowup')) y -= 1;
    if (keys.has('s') || keys.has('arrowdown')) y += 1;
    return { x, y };
  }

  function firing() {
    return mouse.down || keys.has(' ');
  }

  function dashing() {
    return keys.has('shift');
  }

  function takePressed(key) {
    const hit = pressed.has(key);
    pressed.delete(key);
    return hit;
  }

  function endFrame() {
    pressed.clear();
  }

  return { mouse, axis, firing, dashing, takePressed, endFrame };
}
