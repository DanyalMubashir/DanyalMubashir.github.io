// Mate in two.
const $ = (s, r = document) => r.querySelector(s);
export const puzzle = root => {
  const start = { g1: 'K', e6: 'Q', h6: 'N', h8: 'k', d8: 'r', g7: 'p', h7: 'p' }, glyph = { K: '♚', Q: '♛', N: '♞', R: '♜', k: '♚', r: '♜', p: '♟' }, names = { K: 'White king', Q: 'White queen', N: 'White knight', k: 'Black king', r: 'Black rook', p: 'Black pawn' };
  let at = { ...start }, stage = 0, from = null; const board = $('.board', root), msg = $('.msg', root), sq = {};
  const draw = () => { for (const k in sq) { const p = at[k]; sq[k].textContent = p ? glyph[p] + '\uFE0E' : ''; sq[k].className = `${(k.charCodeAt(0) + Number(k[1])) % 2 ? 'l' : 'd'}${p ? (p < 'a' ? ' w' : ' b') : ''}${from === k ? ' from' : ''}`; sq[k].setAttribute('aria-label', `${k}${p ? ', ' + names[p] : ''}`); } };
  board.replaceChildren(); for (let r = 8; r > 0; r--) for (const f of 'abcdefgh') { const b = document.createElement('button'); b.type = 'button'; sq[f + r] = b; board.append(b); b.addEventListener('click', () => tap(f + r)); }
  const tap = k => {
    if (stage > 1) return; if (at[k] && at[k] < 'a') { from = from === k ? null : k; return draw(); } if (!from) return;
    const m = from + k; from = null;
    if (stage === 0 && m === 'e6g8') { delete at.e6; at.g8 = 'Q'; msg.textContent = 'The queen? Really? Black has to take it.'; draw(); setTimeout(() => { delete at.d8; at.g8 = 'r'; stage = 1; draw(); msg.textContent = 'Now finish it.'; }, 750); stage = 0.5; }
    else if (stage === 1 && m === 'h6f7') { delete at.h6; at.f7 = 'N'; stage = 2; draw(); msg.textContent = 'Checkmate. A king buried by its own pieces.'; }
    else { msg.textContent = 'Not that one. Black gets away.'; draw(); }
  };
  draw();
};
