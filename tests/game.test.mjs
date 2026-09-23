import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import ts from 'typescript';

// Load the TypeScript rules with the existing compiler, without build artifacts.
const load = createRequire(import.meta.url);
load.extensions['.ts'] = (module, filename) => {
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  });
  module._compile(outputText, filename);
};
const { DuelForMiddleEarth: game } = load('../src/game/Game.ts');
const { INITIAL_STATE, CHAPTER_3_CARDS } = load('../src/game/constants.ts');
const { INVALID_MOVE } = load('boardgame.io/core');

function fixture(cardId = 'c3-6') {
  const G = structuredClone(INITIAL_STATE);
  G.currentChapter = 3;
  const card = CHAPTER_3_CARDS.find(card => card.id === cardId);
  G.cardPool[card.id] = card;
  G.pyramid = [[
    { id: 'chosen', cardId, isFaceUp: true, isAvailable: true },
    { id: 'remaining', cardId: 'c3-1', isFaceUp: true, isAvailable: true },
  ]];
  G.players.SAURON.coins = 20;
  let ended = 0;
  return {
    G,
    ctx: { currentPlayer: '0' },
    events: { endTurn: () => ended++ },
    get ended() { return ended; },
  };
}

function clearEnemyUnits(G) {
  for (const region of Object.values(G.map)) region.units.FELLOWSHIP = 0;
}

function finishMovements(context) {
  game.moves.moveUnit(context, { fromRegionId: 'MORDOR', toRegionId: 'ROHAN' });
  game.moves.moveUnit(context, { fromRegionId: 'MORDOR', toRegionId: 'GONDOR' });
  assert.equal(context.G.map.ROHAN.units.SAURON, 1);
  assert.equal(context.G.map.GONDOR.units.SAURON, 1);
  assert.equal(context.G.pendingMovementsCount, 0);
  assert.equal(context.ended, 1);
}

test('a kill/move card retains both movements when there are no enemies', () => {
  const context = fixture();
  clearEnemyUnits(context.G);
  game.moves.takeCard(context, { rowIndex: 0, colIndex: 0 });
  assert.equal(context.G.pendingRemovalCount, 0);
  assert.equal(context.G.pendingMovementsCount, 2);
  assert.equal(context.ended, 0);
  finishMovements(context);
});

test('recovering a kill/move card from discard retains its movements', () => {
  const context = fixture();
  clearEnemyUnits(context.G);
  context.G.pendingDiscardTake = true;
  context.G.discardPile = ['c3-6'];
  game.moves.takeDiscardCard(context, 'c3-6');
  assert.equal(context.G.pendingRemovalCount, 0);
  assert.equal(context.G.pendingMovementsCount, 2);
  finishMovements(context);
});

test('removing the last enemy clears surplus removals but keeps movements', () => {
  const context = fixture();
  clearEnemyUnits(context.G);
  context.G.map.ARNOR.units.FELLOWSHIP = 1;
  context.G.pendingRemovalCount = 2;
  context.G.pendingMovementsCount = 2;
  game.moves.removeUnit(context, { regionId: 'ARNOR', side: 'FELLOWSHIP' });
  assert.equal(context.G.pendingRemovalCount, 0);
  assert.equal(context.ended, 0);
  finishMovements(context);
});

test('valid removals stay pending while enemy units remain', () => {
  const context = fixture();
  game.moves.takeCard(context, { rowIndex: 0, colIndex: 0 });
  assert.equal(context.G.pendingRemovalCount, 1);
  assert.equal(context.G.pendingMovementsCount, 2);
  assert.equal(context.ended, 0);
});

test('an impossible removal-only card finishes the turn', () => {
  const context = fixture('c3-4');
  clearEnemyUnits(context.G);
  game.moves.takeCard(context, { rowIndex: 0, colIndex: 0 });
  assert.equal(context.G.pendingRemovalCount, 0);
  assert.equal(context.ended, 1);
});

for (const move of ['takeCard', 'discardCard']) {
  test(`${move} rejects invalid coordinates without mutating state`, () => {
    const context = fixture();
    const before = structuredClone(context.G);
    for (const coordinates of [
      { rowIndex: -1, colIndex: 0 },
      { rowIndex: 99, colIndex: 0 },
      { rowIndex: 0, colIndex: -1 },
      { rowIndex: 0, colIndex: 99 },
    ]) {
      assert.equal(game.moves[move](context, coordinates), INVALID_MOVE);
      assert.deepEqual(context.G, before);
      assert.equal(context.ended, 0);
    }
  });
}
