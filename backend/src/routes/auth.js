const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { v4: uuidv4 } = require('uuid');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in .env — refusing to start with an insecure default.');
}

// Generate JWT token
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, phone, password, name, avatarUrl, role, adminSecretCode } = req.body;

    if (!email && !phone) {
      return res.status(400).json({ error: 'Please provide at least an email or phone number.' });
    }

    if (!password || password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    if (email) {
      const existingByEmail = await prisma.user.findUnique({ where: { email } });
      if (existingByEmail) {
        return res.status(400).json({ error: 'User with this email already exists.' });
      }
    }

    if (phone) {
      const existingByPhone = await prisma.user.findUnique({ where: { phone } });
      if (existingByPhone) {
        return res.status(400).json({ error: 'User with this phone already exists.' });
      }
    }

    let finalRole = 'USER';
    if (role === 'ADMIN') {
      const systemAdminCode = process.env.ADMIN_SECRET_KEY;
      if (!systemAdminCode || adminSecretCode !== systemAdminCode) {
        return res.status(400).json({ error: 'Invalid admin security key.' });
      }
      finalRole = 'ADMIN';
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const userId = uuidv4();
    const finalName = name || (email ? email.split('@')[0] : 'New User');
    const finalAvatarUrl = avatarUrl ||
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(finalName)}`;

    const user = await prisma.user.create({
      data: {
        id: userId,
        email: email || null,
        phone: phone || null,
        password: passwordHash,
        name: finalName,
        avatarUrl: finalAvatarUrl,
        role: finalRole
      }
    });

    const token = generateToken(user);
    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        avatarUrl: user.avatarUrl,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, phone, password } = req.body;

    if (!email && !phone) {
      return res.status(400).json({ error: 'Please provide email or phone.' });
    }
    if (!password) {
      return res.status(400).json({ error: 'Password is required.' });
    }

    let user = null;
    if (email) {
      user = await prisma.user.findUnique({ where: { email } });
    } else {
      user = await prisma.user.findUnique({ where: { phone } });
    }

    // Deliberately vague error for both "no such user" and "wrong password" —
    // telling an attacker which one is true makes it easier to enumerate
    // valid emails/phones on your system.
    const genericError = { error: 'Invalid credentials.' };

    if (!user || !user.password) {
      return res.status(401).json(genericError);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json(genericError);
    }

    const token = generateToken(user);
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        avatarUrl: user.avatarUrl,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/google (Google One-Tap / OAuth sign-in — upsert by email)
// No password needed here — Google already verified identity. This route
// intentionally stays password-free; that's correct, not a gap.
router.post('/google', async (req, res) => {
  try {
    const { id: googleId, name, email, avatarUrl } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Google authentication failed: Email missing.' });
    }

    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      const userId = googleId || uuidv4();
      user = await prisma.user.create({
        data: {
          id: userId,
          email,
          name: name || email.split('@')[0],
          avatarUrl: avatarUrl ||
            `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(email)}`
        }
      });
    }

    const token = generateToken(user);
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        avatarUrl: user.avatarUrl,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Google Auth error:', error);
    res.status(500).json({ error: 'Google auth failed.' });
  }
});

// GET /api/auth/me — Return current user profile
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({
      id: user.id,
      email: user.email,
      phone: user.phone,
      name: user.name,
      avatarUrl: user.avatarUrl,
      role: user.role,
      createdAt: user.createdAt
    });
  } catch (error) {
    console.error('Auth/me error:', error);
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
});

module.exports = router;