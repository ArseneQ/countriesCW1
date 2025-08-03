const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

class CountryService {
    static async getAllCountries() {
        try {
            const response = await fetch('https://restcountries.com/v3.1/all?fields=name,cca2,cca3');
            
            if (!response.ok) {
                throw new Error('Failed to fetch countries');
            }
            
            const countries = await response.json();
            
            return countries
                .map(country => ({
                    code: country.cca2,
                    name: country.name.common
                }))
                .sort((a, b) => a.name.localeCompare(b.name));
                
        } catch (error) {
            console.error('Error fetching countries:', error);
            throw error;
        }
    }
    
    static async getCountryDetails(name) {
        try {
            const response = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(name)}`);
            
            if (!response.ok) {
                throw new Error('Country not found');
            }
            
            const data = await response.json();
            
            if (!data || data.length === 0) {
                throw new Error('Country not found');
            }
            
            const country = data[0];
            
            return {
                name: country.name.common,
                officialName: country.name.official,
                capital: country.capital ? country.capital[0] : 'N/A',
                region: country.region,
                subregion: country.subregion,
                population: country.population,
                currencies: country.currencies ? 
                    Object.entries(country.currencies).map(([code, curr]) => ({
                        code,
                        name: curr.name,
                        symbol: curr.symbol
                    })) : [],
                languages: country.languages ? 
                    Object.values(country.languages) : [],
                flag: country.flags.png,
                flagAlt: country.flags.alt || `Flag of ${country.name.common}`,
            };
        } catch (error) {
            console.error(`Error fetching country details for ${name}:`, error);
            throw error;
        }
    }
    
    static async searchCountries(query) {
        try {
            const allCountries = await this.getAllCountries();
            
            if (!query || query.trim() === '') {
                return allCountries;
            }
            
            const searchTerm = query.toLowerCase().trim();
            return allCountries.filter(country => 
                country.name.toLowerCase().includes(searchTerm)
            );
        } catch (error) {
            console.error('Error searching countries:', error);
            throw error;
        }
    }
}

module.exports = CountryService;