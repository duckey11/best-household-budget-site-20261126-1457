/* Hearth & Ledger: seed data and saved state.
   One job: hold the household's real numbers and the small localStorage
   layer that keeps the family's own edits (added transactions, budget
   changes, paid bills, goal deposits) on their own device. */

(function (global) {
  'use strict';

  var STORE_KEY = 'hearth-ledger-v1';

  var MONTHS = [
    { id: '2026-11', label: 'November 2026', shortLabel: 'Nov 2026', income: 5850 },
    { id: '2026-10', label: 'October 2026', shortLabel: 'Oct 2026', income: 5800 }
  ];

  var CATEGORIES = [
    { id: 'housing', name: 'Housing', planned: 1850, color: '#1d4a38', blurb: 'Rent and home' },
    { id: 'groceries', name: 'Groceries', planned: 720, color: '#c65d3b', blurb: 'Food for the house' },
    { id: 'transport', name: 'Transport', planned: 410, color: '#d9a441', blurb: 'Fuel, transit, rides' },
    { id: 'utilities', name: 'Utilities', planned: 285, color: '#4a7a96', blurb: 'Power, water, internet' },
    { id: 'dining', name: 'Dining Out', planned: 260, color: '#b3546e', blurb: 'Restaurants and cafes' },
    { id: 'entertainment', name: 'Entertainment', planned: 180, color: '#6a994e', blurb: 'Films, books, streaming' },
    { id: 'health', name: 'Health', planned: 220, color: '#2a9d8f', blurb: 'Pharmacy, dental, gym' },
    { id: 'clothing', name: 'Clothing', planned: 150, color: '#7d5ba6', blurb: 'Clothes and shoes' }
  ];

  /* November 2026: 47 transactions, $4,312.00 in all.
     Category totals: Housing 1850, Groceries 905, Transport 386,
     Utilities 398, Dining Out 244, Entertainment 171, Health 210,
     Clothing 148. */
  var NOVEMBER_TX = [
    { id: 'n01', date: '2026-11-01', merchant: 'Harborview Apartments', category: 'housing', amount: 1850.00 },
    { id: 'n02', date: '2026-11-01', merchant: 'Netflix', category: 'entertainment', amount: 15.00 },
    { id: 'n03', date: '2026-11-02', merchant: 'Whole Foods Market', category: 'groceries', amount: 142.35 },
    { id: 'n04', date: '2026-11-02', merchant: 'Shell', category: 'transport', amount: 48.20 },
    { id: 'n05', date: '2026-11-02', merchant: 'Spotify', category: 'entertainment', amount: 11.99 },
    { id: 'n06', date: '2026-11-03', merchant: 'Hearth Gas Co.', category: 'utilities', amount: 11.00 },
    { id: 'n07', date: '2026-11-03', merchant: 'The Corner Diner', category: 'dining', amount: 38.50 },
    { id: 'n08', date: '2026-11-04', merchant: "Trader Joe's", category: 'groceries', amount: 98.40 },
    { id: 'n09', date: '2026-11-04', merchant: 'CVS Pharmacy', category: 'health', amount: 28.40 },
    { id: 'n10', date: '2026-11-05', merchant: 'Metro Transit', category: 'transport', amount: 85.00 },
    { id: 'n11', date: '2026-11-06', merchant: 'Shell', category: 'transport', amount: 52.75 },
    { id: 'n12', date: '2026-11-06', merchant: "Papa's Pizzeria", category: 'dining', amount: 27.80 },
    { id: 'n13', date: '2026-11-07', merchant: 'Costco Wholesale', category: 'groceries', amount: 187.20 },
    { id: 'n14', date: '2026-11-07', merchant: 'Regal Cinemas', category: 'entertainment', amount: 32.00 },
    { id: 'n15', date: '2026-11-08', merchant: 'Sushi House', category: 'dining', amount: 54.25 },
    { id: 'n16', date: '2026-11-08', merchant: 'City Dental Care', category: 'health', amount: 85.00 },
    { id: 'n17', date: '2026-11-09', merchant: 'Chevron', category: 'transport', amount: 44.90 },
    { id: 'n18', date: '2026-11-09', merchant: 'Hulu', category: 'entertainment', amount: 7.99 },
    { id: 'n19', date: '2026-11-09', merchant: 'Old Navy', category: 'clothing', amount: 62.30 },
    { id: 'n20', date: '2026-11-10', merchant: 'Whole Foods Market', category: 'groceries', amount: 76.55 },
    { id: 'n21', date: '2026-11-11', merchant: 'Kindle Books', category: 'entertainment', amount: 24.99 },
    { id: 'n22', date: '2026-11-12', merchant: 'City Power & Light', category: 'utilities', amount: 132.00 },
    { id: 'n23', date: '2026-11-12', merchant: 'Uber', category: 'transport', amount: 22.40 },
    { id: 'n24', date: '2026-11-13', merchant: 'Shell', category: 'transport', amount: 38.60 },
    { id: 'n25', date: '2026-11-13', merchant: 'The Corner Diner', category: 'dining', amount: 31.40 },
    { id: 'n26', date: '2026-11-14', merchant: "Trader Joe's", category: 'groceries', amount: 54.80 },
    { id: 'n27', date: '2026-11-14', merchant: 'AMC Theatres', category: 'entertainment', amount: 28.50 },
    { id: 'n28', date: '2026-11-15', merchant: 'Northstar Broadband', category: 'utilities', amount: 79.00 },
    { id: 'n29', date: '2026-11-15', merchant: 'CVS Pharmacy', category: 'health', amount: 19.75 },
    { id: 'n30', date: '2026-11-15', merchant: 'Disney+', category: 'entertainment', amount: 13.99 },
    { id: 'n31', date: '2026-11-16', merchant: 'Bluebird Cafe', category: 'dining', amount: 42.60 },
    { id: 'n32', date: '2026-11-16', merchant: 'Target', category: 'clothing', amount: 48.75 },
    { id: 'n33', date: '2026-11-17', merchant: 'Costco Wholesale', category: 'groceries', amount: 132.60 },
    { id: 'n34', date: '2026-11-17', merchant: 'FitLife Gym', category: 'health', amount: 45.00 },
    { id: 'n35', date: '2026-11-18', merchant: 'City Water Works', category: 'utilities', amount: 64.00 },
    { id: 'n36', date: '2026-11-18', merchant: 'Barnes & Noble', category: 'entertainment', amount: 19.99 },
    { id: 'n37', date: '2026-11-19', merchant: 'Shell', category: 'transport', amount: 46.15 },
    { id: 'n38', date: '2026-11-20', merchant: 'Taco Fiesta', category: 'dining', amount: 18.95 },
    { id: 'n39', date: '2026-11-21', merchant: 'Whole Foods Market', category: 'groceries', amount: 118.45 },
    { id: 'n40', date: '2026-11-21', merchant: 'Metro Mobile', category: 'utilities', amount: 112.00 },
    { id: 'n41', date: '2026-11-22', merchant: 'City Parking Garage', category: 'transport', amount: 28.00 },
    { id: 'n42', date: '2026-11-22', merchant: 'Walgreens', category: 'health', amount: 31.85 },
    { id: 'n43', date: '2026-11-23', merchant: 'Sushi House', category: 'dining', amount: 30.50 },
    { id: 'n44', date: '2026-11-23', merchant: 'Old Navy', category: 'clothing', amount: 36.95 },
    { id: 'n45', date: '2026-11-24', merchant: 'Whole Foods Market', category: 'groceries', amount: 94.65 },
    { id: 'n46', date: '2026-11-24', merchant: 'FunZone Arcade', category: 'entertainment', amount: 16.55 },
    { id: 'n47', date: '2026-11-25', merchant: 'Uber', category: 'transport', amount: 20.00 }
  ];

  /* October 2026: 24 transactions, $3,886.00 in all.
     Category totals: Housing 1850, Groceries 690, Transport 372,
     Utilities 268, Dining Out 231, Entertainment 158, Health 196,
     Clothing 121. */
  var OCTOBER_TX = [
    { id: 'o01', date: '2026-10-01', merchant: 'Harborview Apartments', category: 'housing', amount: 1850.00 },
    { id: 'o02', date: '2026-10-02', merchant: 'Whole Foods Market', category: 'groceries', amount: 210.45 },
    { id: 'o03', date: '2026-10-03', merchant: 'Shell', category: 'transport', amount: 142.30 },
    { id: 'o04', date: '2026-10-05', merchant: 'Metro Transit', category: 'transport', amount: 85.00 },
    { id: 'o05', date: '2026-10-06', merchant: 'City Power & Light', category: 'utilities', amount: 118.00 },
    { id: 'o06', date: '2026-10-07', merchant: 'Costco Wholesale', category: 'groceries', amount: 306.85 },
    { id: 'o07', date: '2026-10-09', merchant: 'The Corner Diner', category: 'dining', amount: 94.20 },
    { id: 'o08', date: '2026-10-10', merchant: 'Chevron', category: 'transport', amount: 94.15 },
    { id: 'o09', date: '2026-10-12', merchant: 'Netflix', category: 'entertainment', amount: 15.00 },
    { id: 'o10', date: '2026-10-13', merchant: 'Spotify', category: 'entertainment', amount: 11.99 },
    { id: 'o11', date: '2026-10-14', merchant: "Trader Joe's", category: 'groceries', amount: 172.70 },
    { id: 'o12', date: '2026-10-15', merchant: 'Northstar Broadband', category: 'utilities', amount: 79.00 },
    { id: 'o13', date: '2026-10-16', merchant: 'Sushi House', category: 'dining', amount: 78.55 },
    { id: 'o14', date: '2026-10-18', merchant: 'City Dental Care', category: 'health', amount: 85.00 },
    { id: 'o15', date: '2026-10-19', merchant: 'Regal Cinemas', category: 'entertainment', amount: 60.50 },
    { id: 'o16', date: '2026-10-20', merchant: 'Uber', category: 'transport', amount: 50.55 },
    { id: 'o17', date: '2026-10-21', merchant: 'City Water Works', category: 'utilities', amount: 71.00 },
    { id: 'o18', date: '2026-10-22', merchant: 'Bluebird Cafe', category: 'dining', amount: 58.25 },
    { id: 'o19', date: '2026-10-23', merchant: 'Kindle Books', category: 'entertainment', amount: 24.99 },
    { id: 'o20', date: '2026-10-24', merchant: 'CVS Pharmacy', category: 'health', amount: 66.00 },
    { id: 'o21', date: '2026-10-25', merchant: 'Old Navy', category: 'clothing', amount: 58.40 },
    { id: 'o22', date: '2026-10-27', merchant: 'FitLife Gym', category: 'health', amount: 45.00 },
    { id: 'o23', date: '2026-10-28', merchant: 'AMC Theatres', category: 'entertainment', amount: 45.52 },
    { id: 'o24', date: '2026-10-28', merchant: 'Target', category: 'clothing', amount: 62.60 }
  ];

  var SEED_TX = { '2026-11': NOVEMBER_TX, '2026-10': OCTOBER_TX };

  /* Six months of income vs spending, June to November 2026. */
  var HISTORY = [
    { label: 'Jun', income: 5800, spent: 3740 },
    { label: 'Jul', income: 5800, spent: 3925 },
    { label: 'Aug', income: 5850, spent: 4010 },
    { label: 'Sep', income: 5850, spent: 3988 },
    { label: 'Oct', income: 5800, spent: 3886 },
    { label: 'Nov', income: 5850, spent: 4312 }
  ];

  var GOALS_SEED = [
    { id: 'emergency', name: 'Emergency fund', target: 12000, saved: 8450, note: 'Six months of essential costs, for a layoff or a big repair.' },
    { id: 'vacation', name: 'Family vacation', target: 3200, saved: 1875, note: 'A week at Lake Tahoe next summer, cabin and fuel included.' },
    { id: 'washer', name: 'New washing machine', target: 900, saved: 640, note: 'The old one leaks. Replace it before it floods the laundry room.' }
  ];

  /* Recurring bills. November: five paid, three still open (water, phone,
     insurance), $2,483 in all. October: the same eight, all paid. */
  var BILLS_SEED = [
    { id: 'rent', name: 'Rent', detail: 'Harborview Apartments', amount: 1850, day: 1 },
    { id: 'gym', name: 'Gym membership', detail: 'FitLife Gym', amount: 45, day: 5 },
    { id: 'streaming', name: 'Streaming', detail: 'Netflix', amount: 15, day: 8 },
    { id: 'electric', name: 'Electric', detail: 'City Power & Light', amount: 132, day: 12 },
    { id: 'internet', name: 'Internet', detail: 'Northstar Broadband', amount: 79, day: 15 },
    { id: 'water', name: 'Water', detail: 'City Water Works', amount: 64, day: 18 },
    { id: 'phone', name: 'Phone', detail: 'Metro Mobile', amount: 112, day: 21 },
    { id: 'insurance', name: 'Home insurance', detail: 'Hearthstone Mutual', amount: 186, day: 25 }
  ];

  var BILLS_PAID_SEED = {
    '2026-11': { rent: true, gym: true, streaming: true, electric: true, internet: true, water: false, phone: false, insurance: false },
    '2026-10': { rent: true, gym: true, streaming: true, electric: true, internet: true, water: true, phone: true, insurance: true }
  };

  /* ---- saved state (the family's own edits, kept in localStorage) ---- */

  function blankState() {
    return { month: '2026-11', added: {}, deleted: [], budgets: {}, billsPaid: {}, goals: {} };
  }

  function loadState() {
    try {
      var raw = global.localStorage.getItem(STORE_KEY);
      if (!raw) return blankState();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return blankState();
      var state = blankState();
      if (parsed.month === '2026-11' || parsed.month === '2026-10') state.month = parsed.month;
      if (parsed.added && typeof parsed.added === 'object') state.added = parsed.added;
      if (Array.isArray(parsed.deleted)) state.deleted = parsed.deleted;
      if (parsed.budgets && typeof parsed.budgets === 'object') state.budgets = parsed.budgets;
      if (parsed.billsPaid && typeof parsed.billsPaid === 'object') state.billsPaid = parsed.billsPaid;
      if (parsed.goals && typeof parsed.goals === 'object') state.goals = parsed.goals;
      return state;
    } catch (e) {
      return blankState();
    }
  }

  var state = loadState();

  function saveState() {
    try {
      global.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) { /* private mode or full storage: the site still works in memory */ }
  }

  /* ---- small money helpers (integer cents, so totals never drift) ---- */

  function toCents(amount) {
    return Math.round(Number(amount) * 100);
  }

  function fromCents(cents) {
    return cents / 100;
  }

  function money(amount, decimals) {
    var n = Number(amount);
    var places = decimals === undefined ? 2 : decimals;
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: places, maximumFractionDigits: places });
  }

  function monthOf(monthId) {
    for (var i = 0; i < MONTHS.length; i++) {
      if (MONTHS[i].id === monthId) return MONTHS[i];
    }
    return MONTHS[0];
  }

  function categoryById(id) {
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].id === id) return CATEGORIES[i];
    }
    return null;
  }

  function dueDate(monthId, day) {
    var parts = monthId.split('-');
    var mm = parts[1];
    var dd = day < 10 ? '0' + day : String(day);
    return parts[0] + '-' + mm + '-' + dd;
  }

  function prettyDate(iso) {
    var parts = iso.split('-');
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[Number(parts[1]) - 1] + ' ' + Number(parts[2]);
  }

  /* ---- public API ---- */

  var api = {
    months: function () { return MONTHS.slice(); },
    currentMonth: function () { return state.month; },
    setMonth: function (monthId) {
      if (monthId === '2026-11' || monthId === '2026-10') {
        state.month = monthId;
        saveState();
      }
    },
    monthLabel: function (monthId) { return monthOf(monthId).label; },
    incomeOf: function (monthId) { return monthOf(monthId).income; },
    categories: function () { return CATEGORIES.slice(); },
    categoryById: categoryById,
    money: money,
    prettyDate: prettyDate,

    transactions: function (monthId) {
      var seed = SEED_TX[monthId] || [];
      var added = (state.added[monthId] || []).slice();
      var deleted = {};
      state.deleted.forEach(function (id) { deleted[id] = true; });
      var all = seed.filter(function (t) { return !deleted[t.id]; })
        .concat(added.filter(function (t) { return !deleted[t.id]; }));
      all.sort(function (a, b) {
        if (a.date !== b.date) return a.date < b.date ? 1 : -1;
        return a.id < b.id ? 1 : -1;
      });
      return all;
    },

    addTransaction: function (monthId, tx) {
      var clean = {
        id: 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36),
        date: tx.date,
        merchant: String(tx.merchant).slice(0, 60),
        category: categoryById(tx.category) ? tx.category : 'groceries',
        amount: Math.round(Number(tx.amount) * 100) / 100
      };
      if (!state.added[monthId]) state.added[monthId] = [];
      state.added[monthId].push(clean);
      saveState();
      return clean;
    },

    deleteTransaction: function (id) {
      if (state.deleted.indexOf(id) === -1) state.deleted.push(id);
      saveState();
    },

    spentByCategory: function (monthId) {
      var totals = {};
      CATEGORIES.forEach(function (c) { totals[c.id] = 0; });
      api.transactions(monthId).forEach(function (t) {
        totals[t.category] = fromCents(toCents(totals[t.category]) + toCents(t.amount));
      });
      return totals;
    },

    totals: function (monthId) {
      var spentCents = 0;
      api.transactions(monthId).forEach(function (t) { spentCents += toCents(t.amount); });
      var income = monthOf(monthId).income;
      var spent = fromCents(spentCents);
      var remaining = fromCents(toCents(income) - spentCents);
      return {
        income: income,
        spent: spent,
        remaining: remaining,
        rate: income > 0 ? Math.round((remaining / income) * 100) : 0
      };
    },

    plannedBudget: function (monthId, categoryId) {
      var over = state.budgets[monthId] && state.budgets[monthId][categoryId];
      if (typeof over === 'number') return over;
      var cat = categoryById(categoryId);
      return cat ? cat.planned : 0;
    },

    setBudget: function (monthId, categoryId, amount) {
      var value = Math.max(0, Math.round(Number(amount) * 100) / 100);
      if (!state.budgets[monthId]) state.budgets[monthId] = {};
      state.budgets[monthId][categoryId] = value;
      saveState();
    },

    totalPlanned: function (monthId) {
      var sum = 0;
      CATEGORIES.forEach(function (c) { sum += api.plannedBudget(monthId, c.id); });
      return sum;
    },

    bills: function (monthId) {
      var paidSeed = BILLS_PAID_SEED[monthId] || {};
      var paidOver = state.billsPaid[monthId] || {};
      return BILLS_SEED.map(function (b) {
        var paid = paidOver[b.id] !== undefined ? paidOver[b.id] : !!paidSeed[b.id];
        return {
          id: b.id, name: b.name, detail: b.detail, amount: b.amount,
          due: dueDate(monthId, b.day), day: b.day, paid: paid
        };
      });
    },

    setBillPaid: function (monthId, billId, paid) {
      if (!state.billsPaid[monthId]) state.billsPaid[monthId] = {};
      state.billsPaid[monthId][billId] = !!paid;
      saveState();
    },

    billsTotals: function (monthId) {
      var list = api.bills(monthId);
      var total = 0;
      var paid = 0;
      list.forEach(function (b) {
        total += b.amount;
        if (b.paid) paid += b.amount;
      });
      return { total: total, paid: paid, unpaid: total - paid, count: list.length };
    },

    goals: function () {
      return GOALS_SEED.map(function (g) {
        var saved = state.goals[g.id];
        return {
          id: g.id, name: g.name, target: g.target,
          saved: typeof saved === 'number' ? saved : g.saved,
          note: g.note
        };
      });
    },

    addToGoal: function (goalId, amount) {
      var value = Math.round(Number(amount) * 100) / 100;
      if (!(value > 0)) return null;
      var goals = api.goals();
      for (var i = 0; i < goals.length; i++) {
        if (goals[i].id === goalId) {
          var next = fromCents(toCents(goals[i].saved) + toCents(value));
          state.goals[goalId] = next;
          saveState();
          return next;
        }
      }
      return null;
    },

    history: function () { return HISTORY.slice(); },

    resetAll: function () {
      state = blankState();
      saveState();
    }
  };

  global.HearthLedger = api;
})(typeof window !== 'undefined' ? window : globalThis);
