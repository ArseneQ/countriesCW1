const express = require('express');
const router = express.Router();
const countryController = require('../controller/countryController');

router.get('/all', countryController.getAllCountries);
router.get('/details/:name', countryController.getCountry);
router.get('/search', countryController.searchCountries);


module.exports = router;