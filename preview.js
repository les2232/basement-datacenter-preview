/* A preview gets its own storage namespace, including settings, backups and Undo. */
(function (root) {
  'use strict';

  const REAL_SAVE_KEY = 'basement-datacenter-save';

  function createChannel(release, playtest) {
    const preview = release !== 'live';
    const workingLaptopCounts = {
      'second-laptop-screen': 1, 'third-laptop-screen': 2, 'fourth-laptop-screen': 3, 'fifth-laptop-screen': 4,
      'box-fan': 6, 'sibling-backup': 6, 'first-shift': 6,
    };
    const scenarios = ['nine-towers', 'nine-towers-lights', 'cafe-setup', 'cafe-regular', 'first-laptop', 'first-laptop-screen',
      ...Object.keys(workingLaptopCounts)];
    const scenario = release === 'preview' && scenarios.includes(playtest) ? playtest : null;
    function key(name) {
      if (scenario) return name + '-preview-' + scenario;
      return preview ? name + '-preview' : name;
    }

    function initialState(economy, now) {
      const state = economy.newState(now);
      if (!scenario || scenario === 'first-laptop' || scenario === 'first-laptop-screen') return state;

      const cafe = scenario === 'cafe-setup' || scenario === 'cafe-regular';
      const firstShift = scenario === 'first-shift';
      const siblingBackup = scenario === 'sibling-backup' || firstShift;
      const workingLaptops = workingLaptopCounts[scenario];
      const inventory = workingLaptops ? [['machine', 'laptop', workingLaptops]] : cafe ? [
        ['machine', 'laptop', 10], ['machine', 'tower', 5], ['cooler', 'fan', 2],
        ['cooler', 'ac', 1], ['staff', 'sysadmin', 1],
      ] : [
        // The active simulator's basement immediately before it buys tower ten.
        ['machine', 'laptop', 19], ['machine', 'tower', 9], ['machine', 'rack', 1],
        ['cooler', 'fan', 8], ['cooler', 'ac', 1], ['staff', 'sibling', 1],
        ['upgrade', 'macros', 1], ['upgrade', 'paste', 1], ['upgrade', 'ssd', 1],
      ];
      if (siblingBackup) inventory.push(['cooler', 'fan', 1]);
      if (firstShift) inventory.push(['staff', 'sibling', 1]);
      for (const [kind, id, count] of inventory) {
        economy.earn(state, economy.bulkCost(state, kind, id, count));
        if (!economy.buyMany(state, kind, id, count).ok) throw new Error('Invalid playtest purchase: ' + id);
      }
      if (firstShift) {
        // One tower or four laptops. The player books the backup before expanding.
        economy.earn(state, economy.cost(state, 'machine', 'tower'));
      } else if (siblingBackup) {
        economy.earn(state, economy.cost(state, 'staff', 'sibling'));
      } else if (!cafe) {
        const purchase = scenario === 'box-fan' ? ['cooler', 'fan'] : ['machine', workingLaptops ? 'laptop' : 'tower'];
        economy.earn(state, economy.cost(state, ...purchase));
      }
      if (workingLaptops) state.flags.firstLaptop = true;
      if (cafe || siblingBackup) {
        economy.setCustomersEnabled(state, true);
        const customers = state.customers;
        const ticket = { id: ++customers.seq, type: siblingBackup ? 'photos' : 'lan' };
        if (siblingBackup) ticket.siblingVisit = true;
        if (scenario === 'cafe-regular') ticket.cafeVisit = 1;
        customers.waiting.push(ticket);
        customers.counters.arrived++;
        if (firstShift) {
          customers.waiting.push({ id: ++customers.seq, type: 'science' });
          customers.waiting.push({ id: ++customers.seq, type: 'lan', cafeVisit: 1 });
          customers.counters.arrived += 2;
        }
        customers.nextIn = economy.CUSTOMERS.gapSeconds[1];
      }
      Object.assign(state.flags, economy.legacyTipFlags(state));
      if (siblingBackup) economy.restoreSiblingReturn(state);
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
    return { preview, playtest: scenario, key, saveKey: key(REAL_SAVE_KEY), initialState, readRealSave };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { createChannel };
  else {
    const { release, playtest } = document.documentElement.dataset;
    root.GameChannel = createChannel(release, playtest);
  }
})(typeof window === 'undefined' ? globalThis : window);
