let allCountries = [];

document.addEventListener('DOMContentLoaded', async () => {
  await loadAllCountries();
  
  const countrySearch = document.getElementById('country-search');
  if (countrySearch) {
    countrySearch.addEventListener('input', handleCountrySearch);
  }
  
  const countryDropdown = document.getElementById('country-dropdown');
  if (countryDropdown) {
    countryDropdown.addEventListener('change', handleCountrySelect);
  }
  
  const countryName = getUrlParameter('country');
  if (countryName) {
    loadCountryDetails(countryName);
    
    let checkInterval = setInterval(() => {
      if (countryDropdown.options.length > 1) {
        clearInterval(checkInterval);
        
        for (let i = 0; i < countryDropdown.options.length; i++) {
          if (countryDropdown.options[i].value.toLowerCase() === countryName.toLowerCase()) {
            countryDropdown.selectedIndex = i;
            break;
          }
        }
      }
    }, 100);
  }
});


async function loadAllCountries() {
  try {
    const response = await fetch(`${API_BASE_URL}/countries/all`);
    
    if (!response.ok) {
      throw new Error('Failed to load countries');
    }
    
    const data = await response.json();
    allCountries = data.countries;
    
    populateCountryDropdown(allCountries);
  } catch (error) {
    console.error('Error loading countries:', error);
    alert('Failed to load countries. Please try again later.');
  }
}

function populateCountryDropdown(countries) {
  const countryDropdown = document.getElementById('country-dropdown');
  if (!countryDropdown) return;
  

  countryDropdown.innerHTML = '<option value="">-- Select a country --</option>';
  
  countries.forEach(country => {
    const option = document.createElement('option');
    option.value = country.name;
    option.textContent = country.name;
    countryDropdown.appendChild(option);
  });
}


function handleCountrySearch() {
  const searchTerm = document.getElementById('country-search').value.trim().toLowerCase();
  
  let filteredCountries = allCountries;
  if (searchTerm) {
    filteredCountries = allCountries.filter(country => 
      country.name.toLowerCase().includes(searchTerm)
    );
  }
  
  populateCountryDropdown(filteredCountries);
}

function handleCountrySelect() {
  const countryName = document.getElementById('country-dropdown').value;
  if (!countryName) {
    document.getElementById('country-details').style.display = 'none';
    return;
  }
  
  loadCountryDetails(countryName);
}

async function loadCountryDetails(countryName) {
  if (!countryName) return;
  
  const countryDetails = document.getElementById('country-details');
  if (!countryDetails) return;
  
  countryDetails.style.display = 'none';
  
  try {
    const response = await fetch(`${API_BASE_URL}/countries/details/${encodeURIComponent(countryName)}`);
    
    if (!response.ok) {
      throw new Error('Failed to load country details');
    }
    
    const data = await response.json();
    const country = data.country;
    
    document.title = `${country.name} - Travel Blog`;
    
    document.getElementById('country-flag').src = country.flag;
    document.getElementById('country-flag').alt = country.flagAlt;
    document.getElementById('country-name').textContent = country.name;
    document.getElementById('country-capital').textContent = country.capital;
    document.getElementById('country-region').textContent = country.region + (country.subregion ? `, ${country.subregion}` : '');
    document.getElementById('country-population').textContent = country.population.toLocaleString();
    
    const languagesElement = document.getElementById('country-languages');
    if (country.languages.length > 0) {
      languagesElement.textContent = country.languages.join(', ');
    } else {
      languagesElement.textContent = 'N/A';
    }
    
    const currenciesElement = document.getElementById('country-currencies');
    if (country.currencies.length > 0) {
      currenciesElement.innerHTML = '';
      country.currencies.forEach(currency => {
        const currencyItem = document.createElement('div');
        currencyItem.textContent = `${currency.name} (${currency.symbol || currency.code})`;
        currenciesElement.appendChild(currencyItem);
      });
    } else {
      currenciesElement.textContent = 'N/A';
    }

    countryDetails.style.display = 'block';
    
    const searchParams = new URLSearchParams(window.location.search);
    searchParams.set('country', country.name);
    const newUrl = window.location.pathname + '?' + searchParams.toString();
    history.pushState(null, '', newUrl);
    
  } catch (error) {
    console.error('Error loading country details:', error);
    alert('Failed to load country details. Please try again later.');
  }
}