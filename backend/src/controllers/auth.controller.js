const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { getPrisma } = require('../prisma/client');

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function getDefaultAvatar(gender, name) {
  const seed = encodeURIComponent(name);
  if (gender === 'female') {
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&gender=female&top=longHair&topColor=brown`;
  }
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&gender=male&top=shortHair`;
}

async function register(req, res, next) {
  try {
    const { name, email, phone, password, gender } = req.body;
    const prisma = getPrisma();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 12);
    const avatarUrl = getDefaultAvatar(gender || 'male', name);

    const user = await prisma.user.create({
      data: { name, email, phone, passwordHash, gender: gender || 'male', avatarUrl },
      select: { id: true, name: true, email: true, phone: true, avatarUrl: true, gender: true, createdAt: true }
    });
    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (err) { next(err); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const prisma = getPrisma();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: 'No account with that email. Want to register?' });
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Password incorrect. Try again.' });
    const token = signToken(user);
    const { passwordHash, resetToken, resetExpiry, ...safeUser } = user;
    res.json({ token, user: safeUser });
  } catch (err) { next(err); }
}

async function me(req, res, next) {
  try {
    const prisma = getPrisma();
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, phone: true, avatarUrl: true, gender: true, createdAt: true }
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) { next(err); }
}

// Forgot password - generates reset token
async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const prisma = getPrisma();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ error: 'No account with that email.' });

    const resetToken = crypto.randomBytes(4).toString('hex').toUpperCase(); // 8 char token
    const resetExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    await prisma.user.update({
      where: { email },
      data: { resetToken, resetExpiry }
    });

    // In production send email - for demo return token directly
    res.json({
      message: 'Reset token generated',
      resetToken, // show in UI for demo
      expiresIn: '15 minutes'
    });
  } catch (err) { next(err); }
}

// Reset password with token
async function resetPassword(req, res, next) {
  try {
    const { email, resetToken, newPassword } = req.body;
    const prisma = getPrisma();
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || user.resetToken !== resetToken) {
      return res.status(400).json({ error: 'Invalid reset token.' });
    }
    if (new Date() > user.resetExpiry) {
      return res.status(400).json({ error: 'Reset token expired. Request a new one.' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { email },
      data: { passwordHash, resetToken: null, resetExpiry: null }
    });

    res.json({ message: 'Password reset successful. Please login.' });
  } catch (err) { next(err); }
}

module.exports = { register, login, me, forgotPassword, resetPassword };
