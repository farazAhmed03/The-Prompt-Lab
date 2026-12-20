import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { getMongoStatus } from '../config/db.js';
import { getJwtSecret, getAdminConfig } from '../config/env.js';
import { loadStoredUsers, persistUsers } from '../config/storage.js';
import { isCleanString, sanitizeHtml } from '../utils/security.js';

const adminConfig = getAdminConfig();
const defaultUsers = adminConfig
  ? [
      {
        _id: 'admin_master',
        name: 'Site Administrator',
        email: adminConfig.email,
        password: bcrypt.hashSync(adminConfig.password, 10),
        role: 'admin',
        createdAt: new Date().toISOString(),
      },
    ]
  : [];

// Persistent user store
export const memoryUsers = loadStoredUsers(defaultUsers);

// Provision initial memory admin once if configured and absent (never overwrite existing password)
if (adminConfig && !memoryUsers.some((u) => u.role === 'admin' || u.email === adminConfig.email)) {
  memoryUsers.unshift(defaultUsers[0]);
  persistUsers(memoryUsers);
}

export const findMemoryUserById = (id) => {
  const user = memoryUsers.find((u) => u._id === id);
  if (!user) return null;
  const { password, ...userWithoutPass } = user;
  return userWithoutPass;
};

const generateToken = (id) => {
  return jwt.sign(
    { id },
    getJwtSecret(),
    { expiresIn: '30d' }
  );
};

export const ensureAdminAccount = async () => {
  if (!getMongoStatus()) return;
  const config = getAdminConfig();
  if (!config) {
    console.log('[Auth] Skipping admin auto-provisioning (ADMIN_EMAIL/strong ADMIN_PASSWORD not set).');
    return;
  }

  try {
    // Only provision an initial administrator if none exists (never overwrite rotated passwords)
    const existingAdmin = await User.findOne({ $or: [{ role: 'admin' }, { email: config.email }] });
    if (existingAdmin) {
      return;
    }

    await User.create({
      name: 'Site Administrator',
      email: config.email,
      password: config.password,
      role: 'admin',
    });
    console.log(`[Auth] Initial Administrator account provisioned: ${config.email}`);
  } catch (err) {
    console.error('[Auth] Failed to seed admin account in DB:', err.message);
  }
};

export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  if (!isCleanString(name) || !isCleanString(email) || !isCleanString(password)) {
    return res.status(400).json({ message: 'Name, email, and password are required and must be valid strings.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
  }

  const cleanName = sanitizeHtml(name.trim());
  const cleanEmail = email.trim().toLowerCase();
  const assignedRole = 'user';

  try {
    if (getMongoStatus()) {
      const userExists = await User.findOne({ email: cleanEmail });
      if (userExists) {
        return res.status(400).json({ message: 'An account with this email already exists.' });
      }

      const user = await User.create({
        name: cleanName,
        email: cleanEmail,
        password,
        role: assignedRole,
      });

      return res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    }

    // In-memory persistent mode
    const userExists = memoryUsers.find((u) => u.email === cleanEmail);
    if (userExists) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUser = {
      _id: 'user_' + Date.now(),
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: assignedRole,
      createdAt: new Date().toISOString(),
    };

    memoryUsers.push(newUser);
    persistUsers(memoryUsers); // Save to disk immediately

    return res.status(201).json({
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      token: generateToken(newUser._id),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!isCleanString(email) || !isCleanString(password)) {
    return res.status(400).json({ message: 'Please provide both valid email and password.' });
  }

  const cleanEmail = email.trim().toLowerCase();

  try {
    if (getMongoStatus()) {
      const user = await User.findOne({ email: cleanEmail });
      if (user && (await user.matchPassword(password))) {
        return res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          token: generateToken(user._id),
        });
      }
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // In-memory persistent mode
    const user = memoryUsers.find((u) => u.email === cleanEmail);
    if (user && (await bcrypt.compare(password, user.password))) {
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    }
    return res.status(401).json({ message: 'Invalid email or password.' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getMe = async (req, res) => {
  res.json(req.user);
};

export const getAllUsers = async (req, res) => {
  try {
    if (getMongoStatus()) {
      const users = await User.find().select('-password');
      return res.json(users);
    }
    const safeUsers = memoryUsers.map(({ password, ...u }) => u);
    return res.json(safeUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
