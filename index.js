import https from 'https';

/**
 * Fetches weather data for a given city using wttr.in API
 * @param {string} city - The city name to fetch weather for
 * @returns {Promise<object>} Weather data object
 */
function fetchWeather(city) {
  return new Promise((resolve, reject) => {
    // Using wttr.in - a free weather API that doesn't require authentication
    const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1`;

    https.get(url, (response) => {
      let data = '';

      // Collect response data chunks
      response.on('data', (chunk) => {
        data += chunk;
      });

      // Process complete response
      response.on('end', () => {
        try {
          const jsonData = JSON.parse(data);

          // Check if the API returned valid data
          if (
            !jsonData.current_condition ||
            jsonData.current_condition.length === 0
          ) {
            reject(new Error(`City not found: ${city}`));
            return;
          }

          resolve(jsonData);
        } catch (error) {
          reject(new Error('Failed to parse weather data'));
        }
      });
    }).on('error', (error) => {
      reject(new Error(`Network error: ${error.message}`));
    });
  });
}

/**
 * Formats and displays weather information in a user-friendly way
 * @param {object} weatherData - The weather data object from the API
 * @param {string} city - The city name
 */
function displayWeather(weatherData, city) {
  try {
    const current = weatherData.current_condition[0];
    const temperature = current.temp_C;
    const condition = current.weatherDesc[0].value;
    const humidity = current.humidity;
    const windSpeed = current.windspeedKmph;

    console.log('\n╔════════════════════════════════════════════╗');
    console.log(`║  Weather in ${city.padEnd(30)} ║`);
    console.log('╠════════════════════════════════════════════╣');
    console.log(`║  Temperature: ${temperature}°C`.padEnd(44) + '║');
    console.log(`║  Condition:   ${condition}`.padEnd(44) + '║');
    console.log(`║  Humidity:    ${humidity}%`.padEnd(44) + '║');
    console.log(`║  Wind Speed:  ${windSpeed} km/h`.padEnd(44) + '║');
    console.log('╚════════════════════════════════════════════╝\n');
  } catch (error) {
    console.error(
      'Error displaying weather data. API response may have changed.'
    );
    throw error;
  }
}

/**
 * Main function - Entry point for the CLI application
 */
async function main() {
  // Get city name from command-line arguments
  const args = process.argv.slice(2);

  // Validate that a city name was provided
  if (args.length === 0) {
    console.error('Usage: node index.js <city-name>');
    console.error('Example: node index.js "New York"');
    process.exit(1);
  }

  const city = args.join(' ');

  try {
    console.log(`\nFetching weather for ${city}...`);
    const weatherData = await fetchWeather(city);
    displayWeather(weatherData, city);
  } catch (error) {
    console.error(`\nError: ${error.message}`);
    process.exit(1);
  }
}

// Run the application
main();
