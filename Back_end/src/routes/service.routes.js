const express = require('express');
const ctrl = require('../controllers/service.controller');

const router = express.Router();

router.get('/', ctrl.getServices);
router.get('/:id/provinces', ctrl.getServiceProvinces);

module.exports = router;
