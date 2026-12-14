const fs = require('fs');
const camperService = require('../services/camper.service');

async function create(req, res, next) {
  try {
    const camper = await camperService.createCamper();
    res.status(201).json({ camper });
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const campers = await camperService.listCampers();
    res.json({ campers });
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const camper = await camperService.getCamperById(req.params.id, req.user);
    res.json({ camper });
  } catch (err) {
    next(err);
  }
}

async function downloadQr(req, res, next) {
  try {
    const camper = await camperService.getCamperById(req.params.id, req.user);
    const filePath = camperService.getQrFilePath(camper.id);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'QR image file not found' });
    }
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `attachment; filename="camper-${camper.id.slice(0, 8)}.png"`);
    return fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    return next(err);
  }
}

async function assign(req, res, next) {
  try {
    const result = await camperService.assignCamper(req.params.id, req.body.userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function returnOne(req, res, next) {
  try {
    const result = await camperService.returnCamper(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function damage(req, res, next) {
  try {
    const result = await camperService.markCamperDamaged(req.params.id, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list, getOne, downloadQr, assign, returnOne, damage };
