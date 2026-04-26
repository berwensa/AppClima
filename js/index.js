const searchForm = document.querySelector('.search-loaction');
const cityValue = document.querySelector('.search-loaction input');
const cityName = document.querySelector('.city-name p');
const cardBody = document.querySelector('.card-body');
const timeImage = document.querySelector('.card-top img');
const cardInfo = document.querySelector('.back-card');
const forecastContainer = document.querySelector('#forecast'); 

const API_KEY = "21f4d085e42f8a1bdf5f8d72f986cc48";

const spitOutCelcius = (kelvin) => {
    return Math.round(kelvin - 273.15);
}

const isDayTime = (icon) => icon.includes('d');

const updateWeatherApp = (city) => {
    const imageName = city.weather[0].icon;
    const iconSrc = `http://openweathermap.org/img/wn/${imageName}@2x.png`;
    const temp = spitOutCelcius(city.main.temp);

    cityName.textContent = city.name;

    cardBody.innerHTML = `
    <div class="card-mid row">
        <div class="col-8 text-center temp">
            <span>${temp}°C</span>
        </div>
        <div class="col-4 condition-temp">
            <p class="condition">${city.weather[0].description}</p>
            <p class="high">${spitOutCelcius(city.main.temp_max)}°C</p>
            <p class="low">${spitOutCelcius(city.main.temp_min)}°C</p>
        </div>
    </div>

    <div class="icon-container card shadow mx-auto">
        <img src="${iconSrc}" />
    </div>

    <div class="card-bottom px-5 py-4 row">
        <div class="col text-center">
            <p>${spitOutCelcius(city.main.feels_like)}°C</p>
            <span>Sensación térmica</span>
        </div>
        <div class="col text-center">
            <p>${city.main.humidity}%</p>
            <span>Humedad</span>
        </div>
    </div>
    `;

    // --- LÓGICA DE COLORES DINÁMICOS ---
    if (temp <= 0) {
        // Frío extremo (Azul Hielo)
        cardInfo.style.background = "linear-gradient(180deg, rgba(161, 196, 253, 0.6) 0%, rgba(194, 233, 251, 0.6) 100%)";
    } else if (temp > 0 && temp <= 25) {
        // Templado (Verde Azulado / Fresco)
        cardInfo.style.background = "linear-gradient(180deg, rgba(132, 250, 176, 0.5) 0%, rgba(143, 211, 244, 0.5) 100%)";
    } else {
        // Calor (Naranja / Cálido)
        cardInfo.style.background = "linear-gradient(180deg, rgba(246, 211, 101, 0.6) 0%, rgba(253, 160, 133, 0.6) 100%)";
    }

    if (isDayTime(imageName)) {
        timeImage.setAttribute('src', 'img/day_image.svg');
        cityName.style.color = "black";
    } else {
        timeImage.setAttribute('src', 'img/night_image.svg');
        cityName.style.color = "white";
    }

    cardInfo.classList.remove('d-none');
};

const mostrarForecast = (data) => {
    forecastContainer.innerHTML = "";

    let dias = {};
    const hoy = new Date().toISOString().split(" ")[0]; // Para ignorar el día actual si ya pasó

    data.list.forEach(item => {
        let fecha = item.dt_txt.split(" ")[0];
        // Si no tenemos este día grabado Y no es el día de hoy, lo guardamos
        if (!dias[fecha] && fecha !== hoy) {
            dias[fecha] = item;
        }
    });

    // Mostramos los siguientes 6 días (para que quepan perfecto en horizontal)
    Object.values(dias).slice(0, 6).forEach(dia => {
        const fechaObj = new Date(dia.dt * 1000);
        const diaNombre = fechaObj.toLocaleDateString("es-ES", { weekday: "short" });
        const diaNumero = fechaObj.getDate();

        const icon = `http://openweathermap.org/img/wn/${dia.weather[0].icon}@2x.png`;

        forecastContainer.innerHTML += `
        <div class="col-4 col-md-2 mb-3 text-center">
            <div class="p-2 border-0">
                <p class="mb-0 fw-bold text-uppercase" style="font-size: 0.75rem;">${diaNombre}</p>
                <p class="mb-1 text-muted" style="font-size: 0.85rem;">${diaNumero}</p>
                <img src="${icon}" style="width: 40px; filter: drop-shadow(2px 2px 2px rgba(0,0,0,0.1));">
                <p class="mb-0 mt-1"><b>${Math.round(dia.main.temp)}°C</b></p>
                <small class="text-muted d-block" style="font-size: 0.65rem; line-height: 1.1; height: 20px; overflow: hidden;">
                    ${dia.weather[0].description}
                </small>
            </div>
        </div>
        `;
    });
};

searchForm.addEventListener('submit', e => {
    e.preventDefault();

    const citySearched = cityValue.value.trim();
    if(!citySearched) return;

    searchForm.reset();

    // Nota: requestCity debe estar definida en tu request.js
    requestCity(citySearched)
        .then((data) => {
            updateWeatherApp(data);

            const lat = data.coord.lat;
            const lon = data.coord.lon;

            return fetch(
                `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=es`
            );
        })
        .then(res => res.json())
        .then(data => {
            mostrarForecast(data);
        })
        .catch(err => console.log("Error al obtener el clima:", err));
});