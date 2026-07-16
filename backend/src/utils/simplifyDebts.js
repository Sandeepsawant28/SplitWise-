/**
 * Simplifies debts among group members using a greedy matching algorithm.
 * 
 * @param {Array} members - Array of user objects in the group: [{ id, name, email, avatarUrl }]
 * @param {Array} expenses - Array of group expenses with splits: [{ amount, paidById, splits: [{ userId, amountOwed }] }]
 * @param {Array} settlements - Array of group settlements: [{ amount, fromUserId, toUserId }]
 * @returns {Object} { balances: { userId: number }, payments: [{ from: userId, to: userId, amount: number }] }
 */
function simplifyDebts(members, expenses, settlements) {
  // Initialize all member balances to 0
  const balances = {};
  members.forEach(member => {
    balances[member.id] = 0;
  });

  // Process expenses
  expenses.forEach(expense => {
    const payerId = expense.paidById;
    const amount = expense.amount;
    
    // The person who paid gets credit for the full amount
    if (balances[payerId] !== undefined) {
      balances[payerId] += amount;
    }

    // Each person in splits owes their share
    if (expense.splits && Array.isArray(expense.splits)) {
      expense.splits.forEach(split => {
        if (balances[split.userId] !== undefined) {
          balances[split.userId] -= split.amountOwed;
        }
      });
    }
  });

  // Process settlements (direct payments to settle debts)
  settlements.forEach(settlement => {
    const payerId = settlement.fromUserId;
    const payeeId = settlement.toUserId;
    const amount = settlement.amount;

    // Payer's balance increases (owes less / gets closer to 0)
    if (balances[payerId] !== undefined) {
      balances[payerId] += amount;
    }

    // Payee's balance decreases (received money / credit is reduced)
    if (balances[payeeId] !== undefined) {
      balances[payeeId] -= amount;
    }
  });

  // Separate members into debtors and creditors
  let debtors = [];
  let creditors = [];

  Object.keys(balances).forEach(userId => {
    const balance = balances[userId];
    const member = members.find(m => m.id === userId) || { id: userId, name: 'Unknown User' };

    // Round to 2 decimal places to avoid floating point issues
    const roundedBalance = Math.round(balance * 100) / 100;
    
    if (roundedBalance < -0.01) {
      debtors.push({ id: userId, name: member.name, balance: roundedBalance });
    } else if (roundedBalance > 0.01) {
      creditors.push({ id: userId, name: member.name, balance: roundedBalance });
    }
  });

  const payments = [];

  // Greedy algorithm: Match largest debtor with largest creditor
  while (debtors.length > 0 && creditors.length > 0) {
    // Sort debtors ascending (biggest debtor first, i.e., most negative)
    debtors.sort((a, b) => a.balance - b.balance);
    // Sort creditors descending (biggest creditor first, i.e., most positive)
    creditors.sort((a, b) => b.balance - a.balance);

    const debtor = debtors[0];
    const creditor = creditors[0];

    const debtAmount = Math.abs(debtor.balance);
    const creditAmount = creditor.balance;

    const settleAmount = Math.round(Math.min(debtAmount, creditAmount) * 100) / 100;

    payments.push({
      from: debtor.id,
      fromName: debtor.name,
      to: creditor.id,
      toName: creditor.name,
      amount: settleAmount
    });

    // Update balances
    debtor.balance += settleAmount;
    creditor.balance -= settleAmount;

    // Filter out settled users (near 0)
    debtors = debtors.filter(d => Math.abs(d.balance) > 0.01);
    creditors = creditors.filter(c => Math.abs(c.balance) > 0.01);
  }

  // Round final balances map for frontend consumption
  const roundedBalances = {};
  Object.keys(balances).forEach(id => {
    roundedBalances[id] = Math.round(balances[id] * 100) / 100;
  });

  return {
    balances: roundedBalances,
    payments: payments
  };
}

module.exports = simplifyDebts;
