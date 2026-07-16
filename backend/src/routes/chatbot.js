const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { requireAuth } = require('../middleware/auth');
const simplifyDebts = require('../utils/simplifyDebts');

router.post('/', requireAuth, async (req, res) => {
  try {
    const { message, history } = req.body;
    const userId = req.user.id;
    const userName = req.user.name;

    if (!message) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    // 1. Fetch user groups and financial details
    const memberships = await prisma.groupMember.findMany({
      where: { userId },
      include: {
        group: {
          include: {
            members: {
              include: {
                user: { select: { id: true, name: true, email: true } }
              }
            },
            expenses: {
              include: {
                splits: true,
                paidBy: { select: { id: true, name: true } }
              },
              orderBy: { createdAt: 'desc' }
            },
            settlements: {
              include: {
                fromUser: { select: { id: true, name: true } },
                toUser: { select: { id: true, name: true } }
              }
            }
          }
        }
      }
    });

    // 2. Build detailed text context for AI
    let context = `You are "SplitWise AI Assistant", a smart and helpful chatbot integrated inside a premium bill-splitting application.
The current logged-in user is: ${userName} (ID: ${userId}).

Here is the user's current groups, members, recent expenses, and debt balances:
`;

    if (memberships.length === 0) {
      context += `- The user is not in any groups yet. Politely suggest they create their first group or ask friends to add them.\n`;
    } else {
      memberships.forEach((membership) => {
        const group = membership.group;
        const members = group.members.map(m => m.user);
        const calculations = simplifyDebts(members, group.expenses, group.settlements);
        const balance = calculations.balances[userId] || 0;

        context += `\nGroup Name: "${group.name}" (ID: ${group.id})\n`;
        context += `- Members: ${members.map(m => m.name === userName ? `${m.name} (You)` : m.name).join(', ')}\n`;
        
        if (balance > 0) {
          context += `- Your Balance: You are owed a total of $${balance.toFixed(2)} in this group.\n`;
        } else if (balance < 0) {
          context += `- Your Balance: You owe a total of $${Math.abs(balance).toFixed(2)} in this group.\n`;
        } else {
          context += `- Your Balance: You are completely settled up ($0.00) in this group.\n`;
        }
        
        // Simplified payments in group
        const groupPayments = calculations.payments;
        const userPayments = groupPayments.filter(p => p.from === userId || p.to === userId);
        if (userPayments.length > 0) {
          context += `- Pending simplified settlements to resolve in this group:\n`;
          userPayments.forEach(p => {
            if (p.from === userId) {
              context += `  * You need to pay $${p.amount.toFixed(2)} to ${p.toName}\n`;
            } else {
              context += `  * ${p.fromName} needs to pay you $${p.amount.toFixed(2)}\n`;
            }
          });
        }

        // Recent expenses in group (limit to top 5)
        const recentExpenses = group.expenses.slice(0, 5);
        if (recentExpenses.length > 0) {
          context += `- Recent Expenses:\n`;
          recentExpenses.forEach(e => {
            const payer = e.paidBy.name === userName ? 'You' : e.paidBy.name;
            context += `  * "${e.description}": $${e.amount.toFixed(2)} paid by ${payer} on ${new Date(e.createdAt).toLocaleDateString()} (Category: ${e.category})\n`;
          });
        } else {
          context += `- No expenses recorded in this group yet.\n`;
        }
      });
    }

    // 3. Construct messages for OpenAI
    const systemMessage = {
      role: 'system',
      content: `${context}
Instructions for the assistant:
1. Always identify as "SplitWise AI Assistant".
2. Keep your answers clear, concise, and helpful. Focus on answering their queries directly.
3. Present balances, lists, and summaries in simple markdown lists, code blocks, or tables where appropriate.
4. Keep the tone friendly, helpful, and professional.
5. If the user asks details not found in their context (e.g., personal finance suggestions, budgeting advice, general splitting strategies), you can provide helpful advice, but keep it brief.
6. Use dollar signs ($) for money format.`
    };

    const messages = [systemMessage];

    // Append history (up to last 8 messages)
    if (Array.isArray(history)) {
      history.slice(-8).forEach(msg => {
        if (msg.role === 'user' || msg.role === 'assistant') {
          messages.push({
            role: msg.role,
            content: msg.content
          });
        }
      });
    }

    messages.push({
      role: 'user',
      content: message
    });

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'OpenAI API key is missing on the server. Please check backend configuration.' });
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: messages,
        max_tokens: 500,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      let errMsg = 'Failed to generate response from AI service.';
      try {
        const errorData = await response.json();
        if (errorData?.error?.code === 'insufficient_quota') {
          errMsg = 'OpenAI API Quota Exceeded (insufficient_quota). Please check your OpenAI account billing details and credits.';
        } else if (errorData?.error?.message) {
          errMsg = `OpenAI API Error: ${errorData.error.message}`;
        }
      } catch (e) {
        console.error('Error parsing OpenAI error payload:', e);
      }
      return res.status(502).json({ error: errMsg });
    }

    const result = await response.json();
    const reply = result.choices[0].message.content;

    return res.json({ reply });
  } catch (error) {
    console.error('Chatbot error:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;
