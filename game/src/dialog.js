// Dialogue: every line the game can say, and the NPC memory behind it.
// The gull and the door answer differently once Mara has done something,
// so the story is solved from what happened, not by trying everything.

export const LINES = {
  intro: {
    speaker: 'Mara',
    text: 'Dusk in five minutes. The lamp must burn tonight, or no ship finds the shore.',
  },
  letterUnread: {
    speaker: 'Mara',
    text: '"Dear Mara — the chest key is gone. That thieving gull took it again. — Old Tomas"',
  },
  letterRead: {
    speaker: 'Mara',
    text: 'Tomas warned me about the gull. The key is shiny, and gulls love shiny things.',
  },
  lantern: {
    speaker: 'Mara',
    text: 'My old lantern. It burns low, but it still remembers the way up the stairs.',
  },
  chestLocked: {
    speaker: 'Mara',
    text: 'Locked tight. The key must be somewhere around the pier.',
  },
  chestLockedAgain: {
    speaker: 'Mara',
    text: 'Still locked. Something shiny would open it — if I had the key.',
  },
  gullFirst: {
    speaker: 'Seagull',
    text: 'The gull hops aside, and something brass glints beneath its foot. A key!',
  },
  gullAgain: {
    speaker: 'Seagull',
    text: 'The gull eyes you, then settles. It remembers you — and it remembers the key.',
  },
  keyTaken: {
    speaker: 'Mara',
    text: 'A brass key, warm from the gull’s foot. The chest, then the door.',
  },
  chestOpen: {
    speaker: 'Mara',
    text: 'Inside: a flask of lamp oil, and Tomas’s note — "Oil first, then the lamp."',
  },
  chestEmpty: {
    speaker: 'Mara',
    text: 'Empty now, save for straw and the smell of old rope.',
  },
  doorLocked: {
    speaker: 'Mara',
    text: 'Locked. The keeper’s key opens it — the brass one, not wishes.',
  },
  doorUnlocked: {
    speaker: 'Mara',
    text: 'The brass key turns. The door swings open onto the winding stair.',
  },
  lampRoom: {
    speaker: 'Mara',
    text: 'The lamp room. The great lamp waits, dark and cold, above the sea.',
  },
  lampNoOil: {
    speaker: 'Mara',
    text: 'The lamp is dry. It needs oil before it can burn.',
  },
  lampLit: {
    speaker: 'Mara',
    text: 'The wick catches! Light pours over the water — the shore is safe tonight.',
  },
  windowView: {
    speaker: 'Mara',
    text: 'From up here the whole coast glows amber. Five minutes, and then the dark.',
  },
  wrongUse: {
    speaker: 'Mara',
    text: 'That won’t work here. Think, Mara — what does this place actually need?',
  },
  walkHint: {
    speaker: 'Mara',
    text: 'One thing at a time. First the key, then the chest, then the lamp.',
  },
};

// Pick the line for an event, honouring what Mara already did.
export function lineFor(event, state) {
  const f = state.flags;
  switch (event) {
    case 'letter':
      return f.readLetter ? LINES.letterRead : LINES.letterUnread;
    case 'lantern':
      return LINES.lantern;
    case 'chest':
      if (f.chestOpen) return LINES.chestEmpty;
      if (f.hasKey) return LINES.chestOpen;
      return f.metGull ? LINES.chestLockedAgain : LINES.chestLocked;
    case 'gull':
      return f.metGull ? LINES.gullAgain : LINES.gullFirst;
    case 'door':
      if (f.doorUnlocked) return LINES.doorUnlocked;
      return LINES.doorLocked;
    case 'lamp':
      if (f.lampLit) return LINES.lampLit;
      return f.hasOil ? LINES.lampLit : LINES.lampNoOil;
    case 'window':
      return LINES.windowView;
    case 'wrong-use':
      return LINES.wrongUse;
    default:
      return LINES.intro;
  }
}

export function showDialog(state, line) {
  state.dialog = { speaker: line.speaker, text: line.text, shown: 0 };
}

export function closeDialog(state) {
  state.dialog = null;
}
