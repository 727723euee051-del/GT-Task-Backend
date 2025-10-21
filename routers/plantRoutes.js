const express = require('express');
const router = express.Router();
const controller = require('../controllers/plantController');

router.post('/plants', controller.addPlant);
router.get('/plants', controller.getPlants);
router.get('/plants/plan', controller.getCarePlan);
router.delete('/plants/:id', controller.deletePlant);
router.put('/plants/:id', controller.updatePlant); // Added update route

module.exports = router;
