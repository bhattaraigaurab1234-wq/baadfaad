const axios = require('axios');
const { getPrisma } = require('../prisma/client');

const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages';

// Built-in answers that work WITHOUT API key
const BUILTIN_ANSWERS = {
  'split': 'To split a bill: open a group, tap "Add Expense", enter the amount, choose Equal/Exact/Percentage split, and save. Everyone sees their share instantly!',
  'friend': 'To add friends: go to Friends tab (bottom nav), search by name or email, tap Add. Once accepted you can chat and split bills together.',
  'settle': 'To settle a debt: go to Balances tab, tap any balance you owe, then tap "Settle Up". Pay via eSewa or use Simulate for demo.',
  'esewa': "eSewa is Nepal's digital wallet. In demo mode tap Simulate Payment to test. For real payments add your eSewa credentials in settings.",
  'group': 'To create a group: tap "+ New Group" on home page, enter name, add member emails. Only registered Baadfaad users can be added.',
  'balance': 'Balances show who owes whom. Green = owed to you, Red = you owe. Tap any red balance to settle it.',
  'expense': 'Add expenses inside a group. You can split equally, by exact amounts, or by percentage. The payer can edit expenses anytime.',
  'notification': 'You get notifications when someone adds an expense, sends a friend request, or settles a debt. Check the Alerts tab.',
  'password': 'Forgot password? Tap "Forgot password?" on login page, enter your email, get a reset token, then set a new password.',
  'chat': 'Chat with friends: go to Chats tab, tap a friend or group. You can send text, GIFs, photos, and emojis.',
  'report': 'View transaction reports in Settings > Transaction Reports. See bar charts, pie charts, and download CSV.',
  'profile': 'Tap your avatar (top right on home) to view profile. In Settings you can edit name, bio, gender, upload photo.',
  'dark': 'Toggle dark/light mode in Settings. Tap the toggle switch next to Moon/Sun icon.',
  'register': 'New to Baadfaad? Tap Register on login page. Enter name, email, phone, choose gender (affects avatar), set password.',
}

function findBuiltinAnswer(query) {
  const lq = query.toLowerCase()
  for (const [keyword, answer] of Object.entries(BUILTIN_ANSWERS)) {
    if (lq.includes(keyword)) return answer
  }
  return null
}

async function callClaude(systemPrompt, userMessage) {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey || apiKey.trim() === '' || apiKey === 'your-key-here') {
    return null // signal to use fallback
  }
  try {
    const res = await axios.post(ANTHROPIC_API, {
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }]
    }, {
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      timeout: 15000
    })
    return res.data.content?.[0]?.text || null
  } catch (err) {
    console.error('Claude API error:', err.response?.data?.error?.message || err.message)
    return null
  }
}

async function handleAIQuery(query, userId) {
  const prisma = getPrisma()
  const lq = query.toLowerCase()

  // 1. Split bill: "split 5000 between 3 people" or "split 3000 siwani gaurab sneha"
  if (lq.includes('split') && /\d/.test(lq)) {
    const amount = parseFloat(lq.match(/\d+(\.\d+)?/)?.[0] || 0)
    if (amount > 0) {
      // count people mentioned
      const numMatch = lq.match(/(\d+)\s*(people|persons|friends|members)/)
      let count = numMatch ? parseInt(numMatch[1]) : 0
      if (!count) {
        const names = lq.replace(/split|between|and|rs\.?|npr|,|\d+/gi, ' ').trim().split(/\s+/).filter(w => w.length > 1)
        count = names.length > 0 ? names.length : 2
      }
      const share = (amount / count).toFixed(2)
      return 'Rs. ' + amount.toLocaleString() + ' split ' + count + ' ways = Rs. ' + share + ' each.'
    }
  }

  // 2. User lookup: "is sneha@baadfaad.demo registered?"
  const emailMatch = query.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
  if (emailMatch) {
    const email = emailMatch[0]
    try {
      const user = await prisma.user.findUnique({ where: { email }, select: { name: true } })
      if (user) return user.name + ' (' + email + ') is registered on Baadfaad!'
      return email + ' is NOT registered on Baadfaad.'
    } catch { return 'Could not check user registration.' }
  }

  // 3. Built-in answers (works without API key)
  const builtin = findBuiltinAnswer(query)
  if (builtin) return builtin

  // 4. Try Claude API
  const system = 'You are a helpful assistant for Baadfaad, a Nepal expense-splitting app. ' +
    'Help users with: splitting bills, adding friends, settling debts, eSewa payments, groups, notifications. ' +
    'Be concise (under 80 words). Use Rs./NPR for currency. Be friendly.'
  const aiReply = await callClaude(system, query)
  if (aiReply) return aiReply

  // 5. Final fallback
  return 'I can help with: splitting bills, adding friends, settling debts, eSewa, groups, and more. Try asking something specific like "how do I split a bill?" or "split 5000 between 3 people".'
}

module.exports = { handleAIQuery }
