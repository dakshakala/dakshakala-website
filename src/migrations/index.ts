import * as migration_20261217_001320_initial from './20261217_001320_initial';

export const migrations = [
  {
    up: migration_20261217_001320_initial.up,
    down: migration_20261217_001320_initial.down,
    name: '20261217_001320_initial'
  },
];
