const CountryService = require('../services/countryService');

exports.getCountry = async (req, res) => {
    const countryName = req.params.name;

    try {
        const countryDetails = await CountryService.getCountryDetails(countryName);
        res.json({ country: countryDetails });
    } catch (error) {
        console.error(`Error fetching details for country ${req.params.name}:`, error);
        
        if (error.message.includes('not found')) {
            return res.status(404).json({ error: 'Country not found' });
        }
        
        res.status(500).json({ error: 'Error retrieving country data' });
    }
};

exports.getAllCountries = async (req, res) => {
    try {
        const countries = await CountryService.getAllCountries();
        res.json({ countries });
    } catch (error) {
        console.error('Error fetching countries:', error);
        res.status(500).json({ error: 'Error fetching countries' });
    }
};


exports.searchCountries = async (req, res) => {
    try {
        const { query } = req.query;
        const countries = await CountryService.searchCountries(query);
        res.json({ countries });
    } catch (error) {
        console.error('Error searching countries:', error);
        res.status(500).json({ error: 'Error searching countries' });
    }
};