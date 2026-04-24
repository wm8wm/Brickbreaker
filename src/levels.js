// Each row is 12 characters wide. Characters:
//   .  empty        n  normal          t  tough (2 HP)
//   s  steel (indestructible, doesn't count toward clearing)
//   m  normal + drops Multi-ball
//   p  normal + drops speed-boost (P for Power)
//   e  normal + drops Explosion ball

export const LEVELS = [
  // Level 1 — intro. One of each powerup near center.
  [
    'nnnnnnnnnnnn',
    'nnnnnmennnnn',
    'nnnnnnnnnnnn',
    'nnnnnnpnnnnn',
  ],

  // Level 2 — introduces tough bricks, more powerups.
  [
    'tttttttttttt',
    'nnnnnnnnnnnn',
    'nn..nmen..nn',
    'nnnnnnpnnnnn',
    'tnnnnnnnnnnt',
  ],

  // Level 3 — fortress with steel obstacles + all three drops.
  [
    'ssnnnnnnnnss',
    'nnttnnnnttnn',
    'nn.mnnnne.nn',
    'nntntntntnnn',
    'nnnnnnpnnnnn',
    'ssnnnnnnnnss',
  ],
];
