/* A preview gets its own storage namespace, including settings, backups and Undo. */
(function (root) {
  'use strict';

  const REAL_SAVE_KEY = 'basement-datacenter-save';

  function createChannel(release, playtest) {
    const preview = release !== 'live';
    const nineTowers = release === 'preview' && (playtest === 'nine-towers' || playtest === 'nine-towers-lights');
    function key(name) {
      if (nineTowers) return name + '-preview-' + playtest;
      return preview ? name + '-preview' : name;
    }

    function initialState(economy, now) {
      const state = economy.newState(now);
      if (!nineTowers) return state;

      // The active simulator's basement immediately before it buys tower ten.
      const inventory = [
        ['machine', 'laptop', 19], ['machine', 'tower', 9], ['machine', 'rack', 1],
        ['cooler', 'fan', 8], ['cooler', 'ac', 1], ['staff', 'sibling', 1],
        ['upgrade', 'macros', 1], ['upgrade', 'paste', 1], ['upgrade', 'ssd', 1],
      ];
      for (const [kind, id, count] of inventory) {
        economy.earn(state, economy.bulkCost(state, kind, id, count));
        if (!economy.buyMany(state, kind, id, count).ok) throw new Error('Invalid playtest purchase: ' + id);
      }
      economy.earn(state, economy.cost(state, 'machine', 'tower'));
      Object.assign(state.flags, economy.legacyTipFlags(state));
      return state;
    }

    function readRealSave(storage, readSave, now) {
      if (!preview) throw new Error('Save copying is only available in the preview.');
      let serialized;
      try { serialized = storage.getItem(REAL_SAVE_KEY); }
      catch { throw new Error('Your browser could not read the save on this device.'); }
      if (!serialized) throw new Error('No game save was found in this browser. You can also import a backup code.');
      try { return readSave(serialized, now); }
      catch { throw new Error('This game save could not be read. Try importing a backup code.'); }
    }
    return { preview, key, saveKey: key(REAL_SAVE_KEY), initialState, readRealSave };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { createChannel };
  else {
    const { release, playtest } = document.documentElement.dataset;
    root.GameChannel = createChannel(release, playtest);
  }
})(typeof window === 'undefined' ? globalThis : window);
