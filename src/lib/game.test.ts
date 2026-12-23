import assert from 'node:assert/strict';
import { test } from 'node:test';
import { botMove, readGame } from './game.ts';

test('the oldest mark leaves on the fourth move', () => {
  const six = [0, 1, 2, 4, 3, 8];
  assert.equal(readGame(six).leaving, 0);
  const { board } = readGame([...six, 7]);
  assert.equal(board[0], '');
  assert.equal(board.filter(mark => mark === 'X').length, 3);
});
test('three in a row wins', () => assert.deepEqual(readGame([0, 3, 1, 4, 2]).line, [0, 1, 2]));
test('the bot wins before it blocks', () => assert.equal(botMove([0, 3, 1, 4, 8]), 5));
test('the bot blocks', () => assert.equal(botMove([0, 4, 1]), 2));
test('the bot only plays free cells', () => {
  for (let run = 0; run < 200; run++) {
    const moves: number[] = [];
    while (moves.length < 30 && !readGame(moves).line) {
      const cell = botMove(moves);
      assert.equal(readGame(moves).board[cell], '');
      moves.push(cell);
    }
  }
});
