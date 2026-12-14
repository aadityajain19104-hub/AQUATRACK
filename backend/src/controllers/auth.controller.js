const authService = require('../services/auth.service');

function setAuthCookie(res, token) {
  res.cookie('aquatrack_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000,
  });
}

async function register(req, res, next) {
  try {
    const result = await authService.registerUser(req.body);
    setAuthCookie(res, result.token);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.body);
    setAuthCookie(res, result.token);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

async function logout(req, res) {
  res.clearCookie('aquatrack_token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  res.json({ message: 'Logged out' });
}

async function me(req, res, next) {
  try {
    const helplinePhone = await authService.getHelplinePhone();
    const token = authService.signToken(req.user);
    res.json({
      user: req.user,
      token,
      helplinePhone,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, logout, me };
