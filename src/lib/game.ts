/** Infinity Tic-Tac-Toe: players alternate and each keeps three marks, so only the last six moves are on the board. */
export type Mark = 'X' | 'O' | '';
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

export const owner = (index: number): Mark => (index % 2 ? 'O' : 'X');

export function readGame(moves: number[]) {
  const board: Mark[] = Array(9).fill('');
  const first = Math.max(0, moves.length - 6);
  for (let i = first; i < moves.length; i++) board[moves[i]] = owner(i);
  const line = LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]);
  return { board, line, turn: owner(moves.length), leaving: !line && moves.length >= 6 ? moves[first] : -1 };
}

/** Wins if it can, blocks if it must, otherwise plays a random free cell. */
export function botMove(moves: number[], random = Math.random): number {
  const { board } = readGame(moves);
  const free = board.flatMap((mark, cell) => (mark ? [] : [cell]));
  const wins = free.find(cell => readGame([...moves, cell]).line);
  if (wins !== undefined) return wins;
  const safe = free.filter(cell => {
    const next = [...moves, cell], after = readGame(next).board;
    return !after.some((mark, reply) => !mark && readGame([...next, reply]).line);
  });
  const options = safe.length ? safe : free;
  return options[Math.floor(random() * options.length)];
}
