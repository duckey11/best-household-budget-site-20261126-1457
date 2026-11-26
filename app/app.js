/* Hearth & Ledger: router and pages.
   One job: turn the hash route into a page, render it from HearthLedger
   data, and wire every control on it (filters, forms, buttons) so each
   one does what it says and saves the result on the device. */

(function () {
  'use strict';

  var HL = window.HearthLedger;
  var Charts = window.HearthCharts;
  var view = document.getElementById('view');
  var monthSelect = document.getElementById('monthSelect');

  /* Filter and search text for the transactions page, kept while browsing. */
  var txFilter = 'all';
  var txSearch = '';

  function esc(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pct(part, whole) {
    if (whole <= 0) return 0;
    return Math.round((part / whole) * 100);
  }

  function progressBar(percent, over) {
    var capped = Math.min(100, percent);
    var cls = over ? 'bar-fill over' : 'bar-fill';
    return '<div class="bar" role="progressbar" aria-valuenow="' + percent +
      '" aria-valuemin="0" aria-valuemax="100"><div class="' + cls +
      '" style="width:' + capped + '%"></div></div>';
  }

  function categoryOptions(selected) {
    return HL.categories().map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === selected ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');
  }

  function currentRoute() {
    var hash = window.location.hash || '#/';
    var path = hash.replace(/^#/, '');
    if (path === '' || path === '/') return 'dashboard';
    var name = path.replace(/^\//, '').split('/')[0];
    var known = ['dashboard', 'transactions', 'budgets', 'bills', 'goals', 'reports'];
    return known.indexOf(name) === -1 ? 'dashboard' : name;
  }

  function markActiveNav(route) {
    var links = document.querySelectorAll('.nav a');
    links.forEach(function (a) {
      var target = a.getAttribute('href').replace(/^#\/?/, '') || 'dashboard';
      if (target === route) a.classList.add('active');
      else a.classList.remove('active');
    });
  }

  /* ---------------- dashboard ---------------- */

  function renderDashboard(month) {
    var totals = HL.totals(month);
    var spent = HL.spentByCategory(month);
    var recent = HL.transactions(month).slice(0, 5);
    var unpaid = HL.bills(month).filter(function (b) { return !b.paid; });
    var goals = HL.goals();
    var billsTotals = HL.billsTotals(month);

    var budgetRows = HL.categories().map(function (c) {
      var used = spent[c.id];
      var planned = HL.plannedBudget(month, c.id);
      var over = used > planned;
      return '<li class="budget-row">' +
        '<div class="budget-head"><span class="dot" style="background:' + c.color + '"></span>' +
        '<span class="budget-name">' + esc(c.name) + '</span>' +
        '<span class="budget-numbers">' + HL.money(used) + ' of ' + HL.money(planned, 0) + '</span></div>' +
        progressBar(pct(used, planned), over) +
        (over ? '<p class="over-note">' + HL.money(used - planned) + ' over budget</p>' : '') +
        '</li>';
    }).join('');

    var recentRows = recent.map(function (t) {
      var cat = HL.categoryById(t.category);
      return '<li class="tx-line"><span class="tx-date">' + HL.prettyDate(t.date) + '</span>' +
        '<span class="tx-merchant">' + esc(t.merchant) + '</span>' +
        '<span class="tag" style="--tag-color:' + (cat ? cat.color : '#666') + '">' + esc(cat ? cat.name : '') + '</span>' +
        '<span class="tx-amount">' + HL.money(t.amount) + '</span></li>';
    }).join('');

    var billRows = unpaid.slice(0, 3).map(function (b) {
      return '<li class="bill-line"><span><strong>' + esc(b.name) + '</strong> · ' + esc(b.detail) + '</span>' +
        '<span class="bill-due">Due ' + HL.prettyDate(b.due) + '</span>' +
        '<span class="tx-amount">' + HL.money(b.amount) + '</span></li>';
    }).join('');
    var billsCard = unpaid.length > 0
      ? '<ul class="plain-list">' + billRows + '</ul>' +
        '<p class="card-foot">' + HL.money(billsTotals.unpaid) + ' still to pay this month. <a href="#/bills">See all bills</a></p>'
      : '<p class="good-news">All ' + billsTotals.count + ' bills are paid for ' + esc(HL.monthLabel(month)) +
        ' (' + HL.money(billsTotals.total) + '). Nothing is waiting.</p>' +
        '<p class="card-foot"><a href="#/bills">See all bills</a></p>';
    var billsSub = unpaid.length > 0
      ? 'Due ' + HL.prettyDate(unpaid[unpaid.length - 1].due) + ' at the latest, ' + unpaid.length + ' still open.'
      : 'Every bill for this month is paid.';

    var goalRows = goals.map(function (g) {
      var p = pct(g.saved, g.target);
      return '<li class="goal-line"><div class="goal-head"><span>' + esc(g.name) + '</span>' +
        '<span>' + HL.money(g.saved, 0) + ' of ' + HL.money(g.target, 0) + ' · ' + p + '%</span></div>' +
        progressBar(p, false) + '</li>';
    }).join('');

    view.innerHTML =
      '<section class="summary-grid">' +
        '<article class="card stat"><p class="stat-label">Take-home pay</p><p class="stat-value">' + HL.money(totals.income, 0) + '</p><p class="stat-note">Paychecks after tax</p></article>' +
        '<article class="card stat"><p class="stat-label">Spent</p><p class="stat-value">' + HL.money(totals.spent, 0) + '</p><p class="stat-note">' + HL.transactions(month).length + ' transactions</p></article>' +
        '<article class="card stat highlight"><p class="stat-label">Left over</p><p class="stat-value">' + HL.money(totals.remaining, 0) + '</p><p class="stat-note">Goes to savings and goals</p></article>' +
        '<article class="card stat"><p class="stat-label">Savings rate</p><p class="stat-value">' + totals.rate + '%</p><p class="stat-note">Of take-home pay kept</p></article>' +
      '</section>' +
      '<section class="two-col">' +
        '<article class="card"><h2>Budget by category</h2>' +
          '<p class="card-sub">' + HL.money(totals.spent, 0) + ' spent against ' + HL.money(HL.totalPlanned(month), 0) + ' planned.</p>' +
          '<ul class="plain-list budget-list">' + budgetRows + '</ul>' +
          '<p class="card-foot"><a href="#/budgets">Adjust budgets</a></p></article>' +
        '<article class="card"><h2>Latest transactions</h2>' +
          '<ul class="plain-list">' + recentRows + '</ul>' +
          '<p class="card-foot"><a href="#/transactions">See all ' + HL.transactions(month).length + ' transactions</a></p></article>' +
      '</section>' +
      '<section class="two-col">' +
        '<article class="card"><h2>Bills due this week</h2>' +
          '<p class="card-sub">' + esc(billsSub) + '</p>' + billsCard + '</article>' +
        '<article class="card"><h2>Savings goals</h2>' +
          '<ul class="plain-list">' + goalRows + '</ul>' +
          '<p class="card-foot"><a href="#/goals">Add money to a goal</a></p></article>' +
      '</section>';
  }

  /* ---------------- transactions ---------------- */

  function renderTransactions(month) {
    var all = HL.transactions(month);
    var filtered = all.filter(function (t) {
      if (txFilter !== 'all' && t.category !== txFilter) return false;
      if (txSearch) {
        var hay = (t.merchant + ' ' + t.date).toLowerCase();
        if (hay.indexOf(txSearch.toLowerCase()) === -1) return false;
      }
      return true;
    });
    var shownTotal = filtered.reduce(function (sum, t) { return sum + t.amount; }, 0);
    var monthTotal = HL.totals(month).spent;

    var rows = filtered.map(function (t) {
      var cat = HL.categoryById(t.category);
      return '<tr><td>' + HL.prettyDate(t.date) + '</td><td>' + esc(t.merchant) + '</td>' +
        '<td><span class="tag" style="--tag-color:' + (cat ? cat.color : '#666') + '">' + esc(cat ? cat.name : '') + '</span></td>' +
        '<td class="num">' + HL.money(t.amount) + '</td>' +
        '<td><button type="button" class="btn small danger" data-delete="' + t.id + '">Delete</button></td></tr>';
    }).join('');

    var today = month === '2026-11' ? '2026-11-26' : '2026-10-28';

    view.innerHTML =
      '<section class="card"><h2>Transactions · ' + esc(HL.monthLabel(month)) + '</h2>' +
      '<p class="card-sub">' + filtered.length + ' of ' + all.length + ' transactions shown · ' +
        HL.money(shownTotal) + ' shown, ' + HL.money(monthTotal) + ' spent in the month.</p>' +
      '<div class="tx-tools">' +
        '<label>Category <select id="txCategory"><option value="all">All categories</option>' + categoryOptions(txFilter === 'all' ? '' : txFilter) + '</select></label>' +
        '<label>Search <input id="txSearch" type="search" placeholder="Merchant, e.g. Shell" value="' + esc(txSearch) + '"></label>' +
      '</div>' +
      '<div class="table-wrap"><table class="tx-table"><thead><tr><th>Date</th><th>Merchant</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>' +
      '<tbody>' + (rows || '<tr><td colspan="5">No transactions match. Try a different search or category.</td></tr>') + '</tbody></table></div>' +
      '</section>' +
      '<section class="card"><h2>Add a transaction</h2>' +
      '<p class="card-sub">It appears in the table at once, and the month total updates with it.</p>' +
      '<form id="txForm" class="form-grid">' +
        '<label>Date <input name="date" type="date" value="' + today + '" required></label>' +
        '<label>Merchant <input name="merchant" type="text" placeholder="e.g. Whole Foods Market" maxlength="60" required></label>' +
        '<label>Category <select name="category">' + categoryOptions('groceries') + '</select></label>' +
        '<label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>' +
        '<button class="btn primary" type="submit">Add transaction</button>' +
      '</form><p class="form-note" id="txFormNote" role="status"></p></section>';

    document.getElementById('txCategory').addEventListener('change', function (e) {
      txFilter = e.target.value;
      render();
    });
    document.getElementById('txSearch').addEventListener('input', function (e) {
      txSearch = e.target.value;
      render();
      var box = document.getElementById('txSearch');
      box.focus();
      box.setSelectionRange(box.value.length, box.value.length);
    });
    view.querySelectorAll('[data-delete]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        HL.deleteTransaction(btn.getAttribute('data-delete'));
        render();
      });
    });
    document.getElementById('txForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.target;
      var amount = Number(form.amount.value);
      if (!(amount > 0)) {
        document.getElementById('txFormNote').textContent = 'Enter an amount above $0.00.';
        return;
      }
      HL.addTransaction(month, {
        date: form.date.value || today,
        merchant: form.merchant.value.trim(),
        category: form.category.value,
        amount: amount
      });
      document.getElementById('txFormNote').textContent = 'Added ' + form.merchant.value.trim() + ' for ' + HL.money(amount) + '.';
      form.reset();
      form.date.value = today;
      render();
      var note = document.getElementById('txFormNote');
      if (note) note.textContent = 'Added. The table and the month total now include it.';
    });
  }

  /* ---------------- budgets ---------------- */

  function renderBudgets(month) {
    var spent = HL.spentByCategory(month);
    var totals = HL.totals(month);
    var rows = HL.categories().map(function (c) {
      var used = spent[c.id];
      var planned = HL.plannedBudget(month, c.id);
      var left = Math.round((planned - used) * 100) / 100;
      var over = used > planned;
      return '<article class="card budget-card">' +
        '<div class="budget-card-head"><span class="dot" style="background:' + c.color + '"></span>' +
        '<h3>' + esc(c.name) + '</h3><span class="budget-pct">' + pct(used, planned) + '% used</span></div>' +
        '<p class="card-sub">' + esc(c.blurb) + '</p>' +
        progressBar(pct(used, planned), over) +
        '<dl class="budget-figures">' +
          '<div><dt>Planned</dt><dd>' + HL.money(planned) + '</dd></div>' +
          '<div><dt>Spent</dt><dd>' + HL.money(used) + '</dd></div>' +
          '<div><dt>' + (over ? 'Over by' : 'Left') + '</dt><dd class="' + (over ? 'over-text' : '') + '">' + HL.money(Math.abs(left)) + '</dd></div>' +
        '</dl>' +
        '<label class="budget-edit">Monthly budget ($) <input type="number" min="0" step="1" value="' + planned + '" data-budget="' + c.id + '" aria-label="Monthly budget for ' + esc(c.name) + '"></label>' +
        '</article>';
    }).join('');

    view.innerHTML =
      '<section class="page-head"><h2>Budgets · ' + esc(HL.monthLabel(month)) + '</h2>' +
      '<p>Planned ' + HL.money(HL.totalPlanned(month), 0) + ' · spent ' + HL.money(totals.spent, 0) +
      ' · ' + HL.money(totals.spent - HL.totalPlanned(month), 0) + ' over the plan. ' +
      'Change any monthly budget below and the bars update right away.</p></section>' +
      '<section class="budget-grid">' + rows + '</section>' +
      '<p class="form-note" id="budgetNote" role="status"></p>';

    view.querySelectorAll('[data-budget]').forEach(function (input) {
      input.addEventListener('change', function () {
        var value = Number(input.value);
        if (!(value >= 0)) {
          input.value = HL.plannedBudget(month, input.getAttribute('data-budget'));
          return;
        }
        HL.setBudget(month, input.getAttribute('data-budget'), value);
        var cat = HL.categoryById(input.getAttribute('data-budget'));
        render();
        var note = document.getElementById('budgetNote');
        if (note && cat) note.textContent = cat.name + ' budget is now ' + HL.money(value) + ' a month.';
      });
    });
  }

  /* ---------------- bills ---------------- */

  function renderBills(month) {
    var bills = HL.bills(month);
    var sums = HL.billsTotals(month);
    var rows = bills.map(function (b) {
      return '<tr><td><strong>' + esc(b.name) + '</strong><br><span class="muted">' + esc(b.detail) + '</span></td>' +
        '<td>' + HL.prettyDate(b.due) + '</td>' +
        '<td class="num">' + HL.money(b.amount) + '</td>' +
        '<td><span class="status ' + (b.paid ? 'paid' : 'unpaid') + '">' + (b.paid ? 'Paid' : 'Not paid') + '</span></td>' +
        '<td><button type="button" class="btn small" data-bill="' + b.id + '" data-paid="' + (b.paid ? '0' : '1') + '">' +
        (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button></td></tr>';
    }).join('');

    view.innerHTML =
      '<section class="card"><h2>Bills · ' + esc(HL.monthLabel(month)) + '</h2>' +
      '<p class="card-sub">Recurring bills for the month. ' + HL.money(sums.paid) + ' paid, ' +
        HL.money(sums.unpaid) + ' still to pay, out of ' + HL.money(sums.total) + ' in all.</p>' +
      '<div class="table-wrap"><table class="tx-table"><thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>' +
      '<p class="card-sub">Rent, utilities, phone, gym and streaming also appear in the month’s transactions. ' +
      'Home insurance is paid once a year; the date here is the renewal reminder.</p></section>';

    view.querySelectorAll('[data-bill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        HL.setBillPaid(month, btn.getAttribute('data-bill'), btn.getAttribute('data-paid') === '1');
        render();
      });
    });
  }

  /* ---------------- goals ---------------- */

  function renderGoals() {
    var goals = HL.goals();
    var totalSaved = goals.reduce(function (s, g) { return s + g.saved; }, 0);
    var totalTarget = goals.reduce(function (s, g) { return s + g.target; }, 0);

    var cards = goals.map(function (g) {
      var p = pct(g.saved, g.target);
      var left = Math.round((g.target - g.saved) * 100) / 100;
      var monthsAt200 = left > 0 ? Math.ceil(left / 200) : 0;
      return '<article class="card goal-card">' +
        '<h3>' + esc(g.name) + '</h3>' +
        '<p class="card-sub">' + esc(g.note) + '</p>' +
        '<p class="goal-big">' + HL.money(g.saved, 0) + ' <span class="muted">of ' + HL.money(g.target, 0) + '</span></p>' +
        progressBar(p, false) +
        '<p class="goal-meta">' + p + '% funded · ' + HL.money(left, 0) + ' to go' +
        (left > 0 ? ' · about ' + monthsAt200 + ' months at $200 a month' : ' · fully funded') + '</p>' +
        '<form class="goal-form" data-goal="' + g.id + '">' +
          '<label>Add funds ($) <input type="number" name="amount" min="1" step="1" placeholder="100" required></label>' +
          '<button class="btn primary" type="submit">Add to goal</button>' +
        '</form></article>';
    }).join('');

    view.innerHTML =
      '<section class="page-head"><h2>Savings goals</h2>' +
      '<p>' + HL.money(totalSaved, 0) + ' saved toward ' + HL.money(totalTarget, 0) + ' across three goals. ' +
      'Deposits you add are saved on this device and keep counting toward each goal until you reset your edits.</p></section>' +
      '<section class="goal-grid">' + cards + '</section>' +
      '<p class="form-note" id="goalNote" role="status"></p>';

    view.querySelectorAll('.goal-form').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var amount = Number(form.amount.value);
        if (!(amount > 0)) return;
        var goalId = form.getAttribute('data-goal');
        var next = HL.addToGoal(goalId, amount);
        if (next === null) return;
        var goal = HL.goals().filter(function (g) { return g.id === goalId; })[0];
        render();
        var note = document.getElementById('goalNote');
        if (note && goal) note.textContent = HL.money(amount) + ' added to ' + goal.name + '. It now holds ' + HL.money(next) + '.';
      });
    });
  }

  /* ---------------- reports ---------------- */

  function renderReports(month) {
    var totals = HL.totals(month);
    var otherMonth = month === '2026-11' ? '2026-10' : '2026-11';
    var otherTotals = HL.totals(otherMonth);
    var spent = HL.spentByCategory(month);
    var otherSpent = HL.spentByCategory(otherMonth);

    var biggest = HL.categories().reduce(function (best, c) {
      return spent[c.id] > spent[best.id] ? c : best;
    }, HL.categories()[0]);
    var biggestShare = pct(spent[biggest.id], totals.spent);

    var mover = null;
    var moverAbs = -1;
    HL.categories().forEach(function (c) {
      var diff = spent[c.id] - otherSpent[c.id];
      if (Math.abs(diff) > moverAbs) {
        moverAbs = Math.abs(diff);
        mover = c;
      }
    });
    var moverDiff = Math.round((spent[mover.id] - otherSpent[mover.id]) * 100) / 100;
    var moverPct = otherSpent[mover.id] > 0 ? Math.round((Math.abs(moverDiff) / otherSpent[mover.id]) * 100) : 0;
    var moverWord = moverDiff >= 0 ? 'rose' : 'fell';

    var overCats = HL.categories().filter(function (c) { return spent[c.id] > HL.plannedBudget(month, c.id); });
    var overText = overCats.length === 0
      ? 'No category went over its budget in ' + HL.monthLabel(month) + '.'
      : overCats.map(function (c) {
          return c.name + ' ran ' + HL.money(spent[c.id] - HL.plannedBudget(month, c.id)) +
            ' over its ' + HL.money(HL.plannedBudget(month, c.id), 0) + ' budget (' +
            pct(spent[c.id], HL.plannedBudget(month, c.id)) + '% of plan)';
        }).join('; ') + '.';

    var monthDiff = Math.round((totals.spent - otherTotals.spent) * 100) / 100;
    var direction = monthDiff >= 0 ? 'more' : 'less';
    var emergency = HL.goals().filter(function (g) { return g.id === 'emergency'; })[0];
    var emergencyPct = emergency ? pct(emergency.saved, emergency.target) : 0;
    var vacation = HL.goals().filter(function (g) { return g.id === 'vacation'; })[0];
    var vacationLeft = vacation ? vacation.target - vacation.saved : 0;
    var lastHistory = HL.history()[HL.history().length - 1];

    var slices = HL.categories().map(function (c) {
      return { name: c.name, value: spent[c.id], color: c.color };
    });
    var legend = slices.map(function (s) {
      return '<li><span class="dot" style="background:' + s.color + '"></span>' + esc(s.name) +
        ' · ' + HL.money(s.value) + ' (' + pct(s.value, totals.spent) + '%)</li>';
    }).join('');

    view.innerHTML =
      '<section class="page-head"><h2>Reports · ' + esc(HL.monthLabel(month)) + '</h2>' +
      '<p>Income against spending for the last six months, where this month’s money went, and what the numbers mean for next month.</p></section>' +
      '<section class="two-col">' +
        '<article class="card"><h2>Income vs spending · Jun to Nov 2026</h2>' +
          '<canvas id="barChart" class="chart-bar" width="640" height="300" role="img" aria-label="Bar chart of monthly income and spending from June to November 2026"></canvas>' +
          '<p class="card-sub">November is the most expensive month so far: ' + HL.money(lastHistory.spent, 0) + ' out, against ' + HL.money(lastHistory.income, 0) + ' in.</p></article>' +
        '<article class="card"><h2>Where the money went</h2>' +
          '<div class="donut-wrap"><canvas id="donutChart" class="chart-donut" width="260" height="260" role="img" aria-label="Donut chart of spending by category"></canvas>' +
          '<ul class="plain-list legend">' + legend + '</ul></div></article>' +
      '</section>' +
      '<section class="card"><h2>What the numbers say</h2><ul class="insights">' +
        '<li><strong>Largest category:</strong> ' + esc(biggest.name) + ' at ' + HL.money(spent[biggest.id]) + ' is ' + biggestShare + '% of all spending. It is the fixed cost the budget is built around.</li>' +
        '<li><strong>Biggest mover:</strong> ' + esc(mover.name) + ' ' + moverWord + ' ' + HL.money(Math.abs(moverDiff)) + ' (' + moverPct + '%) against ' + esc(HL.monthLabel(otherMonth)) + ', from ' + HL.money(otherSpent[mover.id]) + ' to ' + HL.money(spent[mover.id]) + '.</li>' +
        '<li><strong>Against last month:</strong> ' + esc(HL.monthLabel(month)) + ' spending of ' + HL.money(totals.spent) + ' is ' + HL.money(Math.abs(monthDiff)) + ' ' + direction + ' than ' + esc(HL.monthLabel(otherMonth)) + ' (' + HL.money(otherTotals.spent) + ').</li>' +
        '<li><strong>Over budget:</strong> ' + esc(overText) + '</li>' +
        '<li><strong>Savings:</strong> ' + HL.money(totals.remaining) + ' stayed in the household this month, a ' + totals.rate + '% savings rate. The emergency fund sits at ' + emergencyPct + '% of its target.</li>' +
        '<li><strong>Looking ahead:</strong> if December follows ' + esc(HL.monthLabel(month)) + ', spending lands near ' + HL.money(totals.spent, 0) + ' and savings near ' + HL.money(totals.remaining, 0) + '. At $200 a month, the family vacation needs ' + Math.ceil(vacationLeft / 200) + ' more months to reach its ' + HL.money(3200, 0) + ' target.</li>' +
      '</ul></section>';

    Charts.drawMonthlyBars(document.getElementById('barChart'), HL.history());
    Charts.drawSpendingDonut(document.getElementById('donutChart'), slices, totals.spent);
  }

  /* ---------------- boot ---------------- */

  function render() {
    var month = HL.currentMonth();
    monthSelect.value = month;
    var route = currentRoute();
    markActiveNav(route);
    if (route === 'transactions') renderTransactions(month);
    else if (route === 'budgets') renderBudgets(month);
    else if (route === 'bills') renderBills(month);
    else if (route === 'goals') renderGoals();
    else if (route === 'reports') renderReports(month);
    else renderDashboard(month);
    window.scrollTo(0, 0);
  }

  HL.months().forEach(function (m) {
    var opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = m.label;
    monthSelect.appendChild(opt);
  });
  monthSelect.value = HL.currentMonth();
  monthSelect.addEventListener('change', function () {
    HL.setMonth(monthSelect.value);
    render();
  });

  document.getElementById('resetEdits').addEventListener('click', function () {
    if (window.confirm('Clear every edit you made on this device (added transactions, budget changes, paid bills, goal deposits)?')) {
      HL.resetAll();
      txFilter = 'all';
      txSearch = '';
      render();
    }
  });

  window.addEventListener('hashchange', render);
  render();
})();
