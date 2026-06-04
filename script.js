async function geocode(city){
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
  const res = await fetch(url);
  if(!res.ok) throw new Error('Geocoding failed');
  const data = await res.json();
  return (data.results && data.results[0]) || null;
}

function weatherCodeToText(code){
  // simplified mapping from Open-Meteo weather codes
  const map = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    71: 'Slight snow',
    73: 'Moderate snow',
    80: 'Rain showers',
    81: 'Heavy rain showers',
    95: 'Thunderstorm'
  };
  return map[code] || 'Unknown';
}

async function getWeatherFor(city){
  const geo = await geocode(city);
  if(!geo) throw new Error('Location not found');
  const lat = geo.latitude;
  const lon = geo.longitude;
  const displayName = `${geo.name}${geo.country ? ', '+geo.country : ''}`;

  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`;
  const res = await fetch(weatherUrl);
  if(!res.ok) throw new Error('Weather fetch failed');
  const data = await res.json();
  return { location: displayName, current: data.current_weather };
}

function showResult(obj){
  const result = document.getElementById('result');
  const loc = document.getElementById('location');
  const temp = document.getElementById('temp');
  const details = document.getElementById('details');
  const err = document.getElementById('error');
  err.textContent = '';
  loc.textContent = obj.location;
  temp.textContent = `${obj.current.temperature}°C`;
  details.textContent = `Wind ${obj.current.windspeed} km/h • ${weatherCodeToText(obj.current.weathercode)}`;
  result.classList.remove('hidden');
}

function showError(message){
  const err = document.getElementById('error');
  err.textContent = message;
  document.getElementById('result').classList.add('hidden');
}

document.getElementById('search').addEventListener('click', async ()=>{
  const city = document.getElementById('city').value.trim();
  if(!city){ showError('Please enter a city name'); return; }
  showError('Loading...');
  try{
    const data = await getWeatherFor(city);
    showResult(data);
  }catch(e){
    showError(e.message || 'Failed to load weather');
  }
});

// allow Enter key
document.getElementById('city').addEventListener('keyup', (e)=>{ if(e.key === 'Enter') document.getElementById('search').click(); });
