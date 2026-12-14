const depositService = require('../services/deposit.service');

async function pay(req, res, next) {
  try {
    const result = await depositService.payDeposit(req.user.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

async function balance(req, res, next) {
  try {
    const result = await depositService.getBalance(req.user.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function deduct(req, res, next) {
  try {
    const result = await depositService.deductDeposit(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { pay, balance, deduct };
