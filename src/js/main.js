const countrySelect = document.getElementById("global-country");
const citySelect = document.getElementById("global-city");
const exploreBtn = document.getElementById("global-search-btn");
const selectedBox = document.getElementById("selected-destination");
const selectedFlag = document.getElementById("selected-country-flag");
const selectedCountryName = document.getElementById("selected-country-name");
const selectedCityName = document.getElementById("selected-city-name");
const clearBtn = document.getElementById("clear-selection-btn");
const eventsContent = document.getElementById("events-content");

const countryInfoSection = document.getElementById(
  "dashboard-country-info-section",
);
const countryInfoContent = document.getElementById("dashboard-country-info");

const holidaysContent = document.getElementById("holidays-content");
const holidaysSelection = document.getElementById("holidays-selection");

let currentCountryCode = null;
let currentCountryName = null;
let currentYear = 2026;

function getFlagUrl(countryCode, size = 40) {
  if (!countryCode) return "";
  return `https://flagcdn.com/w${size}/${countryCode.toLowerCase()}.png`;
}

function showLoading(text = "Loading...") {
  const loadingOverlay = document.getElementById("loading-overlay");
  const loadingText = document.getElementById("loading-text");

  if (loadingOverlay) {
    if (loadingText) {
      loadingText.textContent = text;
    }
    loadingOverlay.classList.remove("hidden");
  }
}

function hideLoading() {
  const loadingOverlay = document.getElementById("loading-overlay");

  if (loadingOverlay) {
    loadingOverlay.classList.add("hidden");
  }
}

async function loadCountries() {
  showLoading("Loading countries...");

  try {
    const res = await fetch(
      "https://restcountries.com/v3.1/all?fields=name,cca2,capital,capitalInfo,flags",
    );

    if (!res.ok) {
      throw new Error("فشل تحميل الدول");
    }

    const countries = await res.json();

    countries.sort((a, b) => a.name.common.localeCompare(b.name.common));

    countrySelect.innerHTML = `<option value="">Select Country</option>`;

    countries.forEach((country) => {
      const option = document.createElement("option");

      option.value = country.cca2;
      option.textContent = country.name.common;
      option.dataset.flag = getFlagUrl(country.cca2, 80);
      option.dataset.name = country.name.common;

      if (country.capital && country.capital[0]) {
        option.dataset.capital = country.capital[0];
      }

      if (country.capitalInfo && country.capitalInfo.latlng) {
        option.dataset.lat = country.capitalInfo.latlng[0];
        option.dataset.lng = country.capitalInfo.latlng[1];
      }

      if (country.cca2 === "EG") {
        option.selected = true;
      }

      countrySelect.appendChild(option);
    });

    loadCapital();
    hideLoading();
  } catch (error) {
    console.error("فشل تحميل الدول من RestCountries:", error);
    console.log("جاري المحاولة مع API بديل...");
    loadCountriesAlternative();
  }
}

async function loadCountriesAlternative() {
  try {
    const res = await fetch("https://date.nager.at/api/v3/AvailableCountries");

    if (!res.ok) {
      throw new Error("فشل تحميل الدول من API البديل");
    }

    const countries = await res.json();

    countries.sort((a, b) => a.name.localeCompare(b.name));

    countrySelect.innerHTML = `<option value="">Select Country</option>`;

    countries.forEach((country) => {
      const option = document.createElement("option");

      option.value = country.countryCode;
      option.textContent = country.name;
      option.dataset.name = country.name;
      option.dataset.flag = getFlagUrl(country.countryCode, 40);

      if (country.countryCode === "EG") {
        option.selected = true;
      }

      countrySelect.appendChild(option);
    });

    loadCapitalAlternative();

    console.log("✅ تم التحميل بنجاح باستخدام API بديل");
    hideLoading();
  } catch (error) {
    console.error("فشل تحميل الدول من كل المصادر:", error);
    loadStaticCountries();
  }
}

function loadStaticCountries() {
  const staticCountries = [
    { code: "EG", name: "Egypt", capital: "Cairo" },
    { code: "US", name: "United States", capital: "Washington D.C." },
    { code: "GB", name: "United Kingdom", capital: "London" },
    { code: "FR", name: "France", capital: "Paris" },
    { code: "DE", name: "Germany", capital: "Berlin" },
    { code: "IT", name: "Italy", capital: "Rome" },
    { code: "ES", name: "Spain", capital: "Madrid" },
    { code: "CA", name: "Canada", capital: "Ottawa" },
    { code: "AU", name: "Australia", capital: "Canberra" },
    { code: "AE", name: "United Arab Emirates", capital: "Abu Dhabi" },
    { code: "SA", name: "Saudi Arabia", capital: "Riyadh" },
    { code: "JP", name: "Japan", capital: "Tokyo" },
    { code: "CN", name: "China", capital: "Beijing" },
    { code: "IN", name: "India", capital: "New Delhi" },
    { code: "BR", name: "Brazil", capital: "Brasília" },
    { code: "MX", name: "Mexico", capital: "Mexico City" },
    { code: "TR", name: "Turkey", capital: "Ankara" },
    { code: "ZA", name: "South Africa", capital: "Pretoria" },
  ];

  countrySelect.innerHTML = `<option value="">Select Country</option>`;

  staticCountries.forEach((country) => {
    const option = document.createElement("option");
    option.value = country.code;
    option.textContent = country.name;
    option.dataset.name = country.name;
    option.dataset.capital = country.capital;
    option.dataset.flag = getFlagUrl(country.code, 40);

    if (country.code === "EG") {
      option.selected = true;
    }

    countrySelect.appendChild(option);
  });

  loadCapital();
  console.log("⚠️ تم استخدام قائمة الدول الثابتة");
  hideLoading();
}

async function loadCapitalAlternative() {
  const selectedOption = countrySelect.selectedOptions[0];

  if (!selectedOption || !selectedOption.value) {
    citySelect.innerHTML = '<option value="">Select a country first</option>';
    citySelect.disabled = true;
    return;
  }

  const countryCode = selectedOption.value;

  try {
    const res = await fetch(
      `https://restcountries.com/v3.1/alpha/${countryCode}`,
    );
    const data = await res.json();
    const country = data[0];

    const capital = country.capital?.[0];
    const lat = country.capitalInfo?.latlng?.[0];
    const lng = country.capitalInfo?.latlng?.[1];

    if (capital) {
      citySelect.innerHTML = `<option value="${capital}" data-lat="${lat || ""}" data-lng="${lng || ""}">${capital} (Capital)</option>`;
      citySelect.disabled = false;
      citySelect.selectedIndex = 0;
    } else {
      citySelect.innerHTML = '<option value="">No capital data</option>';
      citySelect.disabled = true;
    }
  } catch (error) {
    console.error("خطأ في تحميل العاصمة:", error);
    citySelect.innerHTML = '<option value="">Capital data unavailable</option>';
    citySelect.disabled = true;
  }
}

function loadCapital() {
  const selectedOption = countrySelect.selectedOptions[0];

  if (!selectedOption || !selectedOption.value) {
    citySelect.innerHTML = '<option value="">Select a country first</option>';
    citySelect.disabled = true;
    return;
  }

  const capital = selectedOption.dataset.capital;
  const lat = selectedOption.dataset.lat;
  const lng = selectedOption.dataset.lng;

  if (capital) {
    citySelect.innerHTML = `<option value="${capital}" data-lat="${lat || ""}" data-lng="${lng || ""}">${capital} (Capital)</option>`;
    citySelect.disabled = false;
    citySelect.selectedIndex = 0;
  } else {
    citySelect.innerHTML = '<option value="">No capital data</option>';
    citySelect.disabled = true;
  }
}

async function loadCountryInfo(countryCode) {
  showLoading("Loading country information...");

  try {
    const res = await fetch(
      `https://restcountries.com/v3.1/alpha/${countryCode}`,
    );

    if (!res.ok) {
      throw new Error("فشل تحميل معلومات الدولة");
    }

    const data = await res.json();
    const country = data[0];

    displayCountryInfo(country);
    hideLoading();
  } catch (error) {
    console.error("خطأ في تحميل معلومات الدولة:", error);
    hideLoading();

    if (countryInfoContent) {
      countryInfoContent.innerHTML = `
        <div style="text-align: center; padding: 20px; color: #666;">
          <i class="fa-solid fa-exclamation-triangle" style="font-size: 24px; margin-bottom: 10px;"></i>
          <p>فشل تحميل معلومات الدولة</p>
        </div>
      `;
    }
  }
}

function displayCountryInfo(country) {
  if (!countryInfoContent) return;

  const name = country.name?.common || "N/A";
  const officialName = country.name?.official || name;
  const capital = country.capital?.[0] || "N/A";
  const population = country.population
    ? country.population.toLocaleString()
    : "N/A";
  const area = country.area ? country.area.toLocaleString() : "N/A";
  const region = country.region || "N/A";
  const subregion = country.subregion || "";
  const flagUrl = getFlagUrl(country.cca2, 160);
  const continent = country.continents?.[0] || region;

  const drivingSide = country.car?.side
    ? country.car.side.charAt(0).toUpperCase() + country.car.side.slice(1)
    : "N/A";
  const weekStart = country.startOfWeek
    ? country.startOfWeek.charAt(0).toUpperCase() + country.startOfWeek.slice(1)
    : "N/A";
  const timezone = country.timezones?.[0] || "UTC";
  const callingCode = country.idd?.root
    ? `${country.idd.root}${country.idd.suffixes?.[0] || ""}`
    : "N/A";

  const languages = country.languages ? Object.values(country.languages) : [];
  const currencies = country.currencies
    ? Object.entries(country.currencies)
    : [];
  const borders = country.borders || [];
  const mapLink = country.maps?.googleMaps || "#";
  const localTime = getCurrentTime();

  countryInfoContent.innerHTML = `
    <div class="dashboard-country-header">
      <img src="${flagUrl}" alt="${name}" class="dashboard-country-flag">
      <div class="dashboard-country-title">
        <h3>${name}</h3>
        <p class="official-name">${officialName}</p>
        <span class="region">
          <i class="fa-solid fa-location-dot"></i> 
          ${region}${subregion ? ` • ${subregion}` : ""}
        </span>
      </div>
    </div>
    
    <div class="dashboard-local-time">
      <div class="local-time-display">
        <i class="fa-solid fa-clock"></i>
        <span class="local-time-value">${localTime}</span>
        <span class="local-time-zone">${timezone}</span>
      </div>
    </div>
    
    <div class="dashboard-country-grid">
      <div class="dashboard-country-detail">
        <i class="fa-solid fa-building-columns"></i>
        <span class="label">Capital</span>
        <span class="value">${capital}</span>
      </div>
      
      <div class="dashboard-country-detail">
        <i class="fa-solid fa-users"></i>
        <span class="label">Population</span>
        <span class="value">${population}</span>
      </div>
      
      <div class="dashboard-country-detail">
        <i class="fa-solid fa-ruler-combined"></i>
        <span class="label">Area</span>
        <span class="value">${area} km²</span>
      </div>
      
      <div class="dashboard-country-detail">
        <i class="fa-solid fa-globe"></i>
        <span class="label">Continent</span>
        <span class="value">${continent}</span>
      </div>
      
      <div class="dashboard-country-detail">
        <i class="fa-solid fa-phone"></i>
        <span class="label">Calling Code</span>
        <span class="value">${callingCode}</span>
      </div>
      
      <div class="dashboard-country-detail">
        <i class="fa-solid fa-car"></i>
        <span class="label">Driving Side</span>
        <span class="value">${drivingSide}</span>
      </div>
      
      <div class="dashboard-country-detail">
        <i class="fa-solid fa-calendar-week"></i>
        <span class="label">Week Starts</span>
        <span class="value">${weekStart}</span>
      </div>
    </div>
    
    <div class="dashboard-country-extras">
      ${
        currencies.length > 0
          ? `
        <div class="dashboard-country-extra">
          <h4><i class="fa-solid fa-coins"></i> Currency</h4>
          <div class="extra-tags">
            ${currencies
              .map(
                ([code, curr]) =>
                  `<span class="extra-tag">${curr.name} (${code}${curr.symbol ? " " + curr.symbol : ""})</span>`,
              )
              .join("")}
          </div>
        </div>
      `
          : ""
      }
      
      ${
        languages.length > 0
          ? `
        <div class="dashboard-country-extra">
          <h4><i class="fa-solid fa-language"></i> Languages</h4>
          <div class="extra-tags">
            ${languages.map((lang) => `<span class="extra-tag">${lang}</span>`).join("")}
          </div>
        </div>
      `
          : ""
      }
      
      ${
        borders.length > 0
          ? `
        <div class="dashboard-country-extra">
          <h4><i class="fa-solid fa-map-location-dot"></i> Neighbors</h4>
          <div class="extra-tags">
            ${borders.map((border) => `<span class="extra-tag border-tag">${border}</span>`).join("")}
          </div>
        </div>
      `
          : ""
      }
    </div>
    
    <div class="dashboard-country-actions">
      <a href="${mapLink}" target="_blank" class="btn-map-link">
        <i class="fa-solid fa-map"></i> View on Google Maps
      </a>
    </div>
  `;

  if (countryInfoSection) {
    countryInfoSection.style.display = "block";
  }
}

function getCurrentTime() {
  return new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

countrySelect.addEventListener("change", () => {
  const selectedOption = countrySelect.selectedOptions[0];

  if (selectedOption && selectedOption.dataset.capital) {
    loadCapital();
  } else {
    loadCapitalAlternative();
  }
});

exploreBtn.addEventListener("click", () => {
  const countryOption = countrySelect.selectedOptions[0];
  const city = citySelect.value;

  if (!countryOption || !countryOption.value) {
    alert("Please select a country");
    return;
  }

  if (!city) {
    alert("Please select a city");
    return;
  }

  selectedFlag.src = countryOption.dataset.flag;
  selectedFlag.alt = countryOption.dataset.name;
  selectedCountryName.textContent = countryOption.dataset.name;
  selectedCityName.textContent = `• ${city}`;

  selectedBox.classList.add("active");

  currentCountryCode = countryOption.value;
  currentCountryName = countryOption.dataset.name;

  loadCountryInfo(countryOption.value);
});

clearBtn.addEventListener("click", () => {
  selectedBox.classList.remove("active");
  countrySelect.value = "";
  citySelect.innerHTML = '<option value="">Select a country first</option>';
  citySelect.disabled = true;

  if (countryInfoSection) {
    countryInfoSection.style.display = "none";
  }
});

loadCountries();

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", (e) => {
    e.preventDefault();

    const view = item.dataset.view;

    document.querySelectorAll(".view").forEach((v) => {
      v.classList.remove("active");
    });

    const targetView = document.getElementById(`${view}-view`);
    if (targetView) {
      targetView.classList.add("active");
    }

    document.querySelectorAll(".nav-item").forEach((navItem) => {
      navItem.classList.remove("active");
    });
    item.classList.add("active");

    if (view === "holidays") {
      loadHolidays();
    }

    if (view === "events") {
      loadEvents();
    }

    if (view === "weather") {
      loadWeather();
    }

    if (view === "long-weekends") {
      loadLongWeekends();
    }

    if (view === "currency" && !allRates) {
      loadCurrencyRates();
    }

    if (view === "sun-times") {
      loadSunTimes();
    }
  });
});

async function loadHolidays() {
  if (!currentCountryCode) {
    currentCountryCode = "EG";
    currentCountryName = "Egypt";
  }

  if (!holidaysContent) return;

  showLoading("Loading holidays...");

  holidaysContent.innerHTML = `
    <div style="text-align: center; padding: 40px;">
      <i class="fa-solid fa-spinner fa-spin" style="font-size: 32px; color: var(--primary-500);"></i>
      <p style="margin-top: 16px; color: var(--slate-600);">Loading holidays...</p>
    </div>
  `;

  try {
    const res = await fetch(
      `https://date.nager.at/api/v3/PublicHolidays/${currentYear}/${currentCountryCode}`,
    );

    if (!res.ok) {
      throw new Error("فشل تحميل العطلات");
    }

    const holidays = await res.json();

    updateHolidaysHeader();

    displayHolidays(holidays);
    hideLoading();
  } catch (error) {
    console.error("خطأ في تحميل العطلات:", error);
    hideLoading();

    holidaysContent.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <i class="fa-solid fa-calendar-xmark"></i>
        </div>
        <h3>Failed to Load Holidays</h3>
        <p>Could not load holidays for this country. Please try again.</p>
      </div>
    `;
  }
}

function updateHolidaysHeader() {
  if (!holidaysSelection) return;

  const flagUrl = getFlagUrl(currentCountryCode, 40);

  holidaysSelection.innerHTML = `
    <div class="current-selection-badge">
      <img
        src="${flagUrl}"
        alt="${currentCountryName}"
        class="selection-flag"
      />
      <span>${currentCountryName}</span>
      <span class="selection-year">${currentYear}</span>
    </div>
  `;
}

function displayHolidays(holidays) {
  if (!holidaysContent) return;

  if (holidays.length === 0) {
    holidaysContent.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <i class="fa-solid fa-calendar-xmark"></i>
        </div>
        <h3>No Holidays Found</h3>
        <p>No public holidays found for ${currentCountryName} in ${currentYear}.</p>
      </div>
    `;
    return;
  }

  holidaysContent.innerHTML = holidays
    .map((holiday) => {
      const date = new Date(holiday.date);
      const day = date.getDate();
      const month = date.toLocaleDateString("en-US", { month: "short" });
      const weekday = date.toLocaleDateString("en-US", { weekday: "long" });

      return `
      <div class="holiday-card">
        <div class="holiday-card-header">
          <div class="holiday-date-box">
            <span class="day">${day}</span>
            <span class="month">${month}</span>
          </div>
          <button class="holiday-action-btn">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>
        <h3>${holiday.localName}</h3>
        <p class="holiday-name">${holiday.name}</p>
        <div class="holiday-card-footer">
          <span class="holiday-day-badge">
            <i class="fa-regular fa-calendar"></i> ${weekday}
          </span>
          <span class="holiday-type-badge">${holiday.global ? "Public" : "Local"}</span>
        </div>
      </div>
    `;
    })
    .join("");
}

async function loadLongWeekends() {
  if (!currentCountryCode) {
    currentCountryCode = "EG";
    currentCountryName = "Egypt";
  }

  const lwContent = document.getElementById("lw-content");

  if (!lwContent) return;

  showLoading("Loading long weekends...");

  lwContent.innerHTML = `
    <div style="grid-column: 1/-1; text-align: center; padding: 40px;">
      <i class="fa-solid fa-spinner fa-spin" style="font-size: 32px; color: var(--primary-500);"></i>
      <p style="margin-top: 16px; color: var(--slate-600);">Loading long weekends...</p>
    </div>
  `;

  try {
    const res = await fetch(
      `https://date.nager.at/api/v3/LongWeekend/${currentYear}/${currentCountryCode}`,
    );

    if (!res.ok) {
      throw new Error("فشل تحميل Long Weekends");
    }

    const longWeekends = await res.json();

    updateLongWeekendsHeader();
    displayLongWeekends(longWeekends);
    hideLoading();
  } catch (error) {
    console.error("خطأ في تحميل Long Weekends:", error);
    hideLoading();

    lwContent.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1;">
        <div class="empty-icon">
          <i class="fa-solid fa-umbrella-beach"></i>
        </div>
        <h3>Failed to Load Long Weekends</h3>
        <p>Could not load long weekends for this country. Please try again.</p>
      </div>
    `;
  }
}

function updateLongWeekendsHeader() {
  const lwSelection = document.querySelector(
    "#long-weekends-view .view-header-selection",
  );

  if (!lwSelection) return;

  const flagUrl = getFlagUrl(currentCountryCode, 40);

  lwSelection.innerHTML = `
    <div class="current-selection-badge">
      <img
        src="${flagUrl}"
        alt="${currentCountryName}"
        class="selection-flag"
      />
      <span>${currentCountryName}</span>
      <span class="selection-year">${currentYear}</span>
    </div>
  `;
}

function displayLongWeekends(longWeekends) {
  const lwContent = document.getElementById("lw-content");

  if (!lwContent) return;

  if (longWeekends.length === 0) {
    lwContent.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1;">
        <div class="empty-icon">
          <i class="fa-solid fa-umbrella-beach"></i>
        </div>
        <h3>No Long Weekends Found</h3>
        <p>No long weekends found for ${currentCountryName} in ${currentYear}.</p>
      </div>
    `;
    return;
  }

  lwContent.innerHTML = longWeekends
    .map((lw, index) => {
      const startDate = new Date(lw.startDate);
      const endDate = new Date(lw.endDate);

      const startDay = startDate.getDate();
      const startMonth = startDate.toLocaleDateString("en-US", {
        month: "short",
      });
      const endDay = endDate.getDate();
      const endMonth = endDate.toLocaleDateString("en-US", { month: "short" });

      const dayCount = lw.dayCount;
      const needBridgeDay = lw.needBridgeDay;
      const days = [];
      let currentDate = new Date(startDate);

      while (currentDate <= endDate) {
        const dayName = currentDate.toLocaleDateString("en-US", {
          weekday: "short",
        });
        const dayNum = currentDate.getDate();
        const isWeekend =
          currentDate.getDay() === 5 || currentDate.getDay() === 6;

        days.push({
          name: dayName,
          num: dayNum,
          isWeekend: isWeekend,
        });

        currentDate.setDate(currentDate.getDate() + 1);
      }

      return `
      <div class="lw-card">
        <div class="lw-card-header">
          <span class="lw-badge">
            <i class="fa-solid fa-calendar-days"></i> ${dayCount} Days
          </span>
          <button class="holiday-action-btn">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>
        <h3>Long Weekend #${index + 1}</h3>
        <div class="lw-dates">
          <i class="fa-regular fa-calendar"></i> 
          ${startMonth} ${startDay} - ${endMonth} ${endDay}, ${currentYear}
        </div>
        <div class="lw-info-box ${needBridgeDay ? "warning" : "success"}">
          <i class="fa-solid fa-${needBridgeDay ? "info-circle" : "check-circle"}"></i> 
          ${needBridgeDay ? "Requires taking a bridge day off" : "No extra days off needed!"}
        </div>
        <div class="lw-days-visual">
          ${days
            .map(
              (day) => `
            <div class="lw-day ${day.isWeekend ? "weekend" : ""}">
              <span class="name">${day.name}</span>
              <span class="num">${day.num}</span>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>
    `;
    })
    .join("");
}

async function loadEvents() {
  if (!currentCountryCode) {
    currentCountryCode = "EG";
    currentCountryName = "Egypt";
  }

  const selectedCity = citySelect.value || "Cairo";

  if (!eventsContent) return;

  showLoading("Loading events...");

  eventsContent.innerHTML = `
    <div style="grid-column: 1/-1; text-align: center; padding: 40px;">
      <i class="fa-solid fa-spinner fa-spin" style="font-size: 32px; color: var(--primary-500);"></i>
      <p style="margin-top: 16px; color: var(--slate-600);">Loading events...</p>
    </div>
  `;

  try {
    const apiKey = "VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y";

    const ticketmasterUrl = `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${apiKey}&city=${encodeURIComponent(selectedCity)}&countryCode=${currentCountryCode}&size=20&sort=date,asc`;

    const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(ticketmasterUrl)}`;

    const res = await fetch(proxyUrl);

    if (!res.ok) {
      throw new Error("فشل تحميل الأحداث");
    }

    const data = await res.json();

    updateEventsHeader();

    displayEvents(data._embedded?.events || []);
    hideLoading();
  } catch (error) {
    console.error("خطأ في تحميل الأحداث:", error);

    updateEventsHeader();
    displayStaticEvents(selectedCity);
    hideLoading();
  }
}

function displayStaticEvents(city) {
  const staticEvents = [
    {
      name: "Live Music Festival",
      image:
        "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=200&fit=crop",
      category: "Music",
      date: "2026-03-15",
      time: "20:00",
      venue: `${city} Concert Hall`,
      url: "#",
    },
    {
      name: "International Food Fair",
      image:
        "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=200&fit=crop",
      category: "Festival",
      date: "2026-03-22",
      time: "12:00",
      venue: `${city} Exhibition Center`,
      url: "#",
    },
    {
      name: "Art Exhibition Opening",
      image:
        "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=400&h=200&fit=crop",
      category: "Arts",
      date: "2026-04-05",
      time: "18:00",
      venue: `${city} Art Gallery`,
      url: "#",
    },
    {
      name: "Theatre Performance",
      image:
        "https://images.unsplash.com/photo-1503095396549-807759245b35?w=400&h=200&fit=crop",
      category: "Theatre",
      date: "2026-04-12",
      time: "19:30",
      venue: `${city} National Theatre`,
      url: "#",
    },
  ];

  displayEvents(
    staticEvents.map((event) => ({
      name: event.name,
      images: [{ url: event.image, width: 400 }],
      dates: {
        start: {
          localDate: event.date,
          localTime: event.time,
        },
      },
      _embedded: {
        venues: [{ name: event.venue }],
      },
      classifications: [
        {
          segment: { name: event.category },
        },
      ],
      url: event.url,
    })),
  );
}

function updateEventsHeader() {
  const eventsSelection = document.querySelector(
    "#events-view .view-header-selection",
  );

  if (!eventsSelection) return;

  const selectedCity = citySelect.value || "Cairo";
  const flagUrl = getFlagUrl(currentCountryCode, 40);

  eventsSelection.innerHTML = `
    <div class="current-selection-badge">
      <img
        src="${flagUrl}"
        alt="${currentCountryName}"
        class="selection-flag"
      />
      <span>${currentCountryName}</span>
      <span class="selection-city">• ${selectedCity}</span>
    </div>
  `;
}

function displayEvents(events) {
  if (!eventsContent) return;

  if (events.length === 0) {
    eventsContent.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1;">
        <div class="empty-icon">
          <i class="fa-solid fa-ticket"></i>
        </div>
        <h3>No Events Found</h3>
        <p>No events found for this location at the moment.</p>
      </div>
    `;
    return;
  }

  eventsContent.innerHTML = events
    .map((event) => {
      const image =
        event.images?.find((img) => img.width >= 400)?.url ||
        "https://via.placeholder.com/400x200";
      const date = event.dates?.start?.localDate || "";
      const time = event.dates?.start?.localTime || "";
      const venue = event._embedded?.venues?.[0]?.name || "Unknown venue";
      const category = event.classifications?.[0]?.segment?.name || "Event";

      return `
      <div class="event-card">
        <div class="event-card-image">
          <img src="${image}" alt="${event.name}">
          <span class="event-card-category">${category}</span>
          <button class="event-card-save">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>
        <div class="event-card-body">
          <h3>${event.name}</h3>
          <div class="event-card-info">
            <div>
              <i class="fa-regular fa-calendar"></i>
              ${date} ${time ? "at " + time : ""}
            </div>
            <div>
              <i class="fa-solid fa-location-dot"></i>
              ${venue}
            </div>
          </div>
          <div class="event-card-footer">
            <button class="btn-event">
              <i class="fa-regular fa-heart"></i> Save
            </button>
            <a href="${event.url}" target="_blank" class="btn-buy-ticket">
              <i class="fa-solid fa-ticket"></i> Buy Tickets
            </a>
          </div>
        </div>
      </div>
    `;
    })
    .join("");
}

async function loadWeather() {
  const weatherContent = document.getElementById("weather-content");

  if (!weatherContent) return;

  const cityOption = citySelect.selectedOptions[0];
  const lat = cityOption?.dataset?.lat || "30.0444";
  const lng = cityOption?.dataset?.lng || "31.2357";
  const selectedCity = citySelect.value || "Cairo";

  showLoading("Loading weather data...");

  weatherContent.innerHTML = `
    <div style="text-align: center; padding: 40px;">
      <i class="fa-solid fa-spinner fa-spin" style="font-size: 32px; color: var(--primary-500);"></i>
      <p style="margin-top: 16px; color: var(--slate-600);">Loading weather data...</p>
    </div>
  `;

  try {
    const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,uv_index&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant&timezone=auto`;

    const res = await fetch(apiUrl);

    if (!res.ok) {
      throw new Error("فشل تحميل بيانات الطقس");
    }

    const data = await res.json();

    updateWeatherHeader(selectedCity);
    displayWeather(data, selectedCity);
    hideLoading();
  } catch (error) {
    console.error("خطأ في تحميل الطقس:", error);
    hideLoading();

    weatherContent.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <i class="fa-solid fa-cloud-xmark"></i>
        </div>
        <h3>Failed to Load Weather</h3>
        <p>Could not load weather data for this location. Please try again.</p>
      </div>
    `;
  }
}

function updateWeatherHeader(city) {
  const weatherSelection = document.querySelector(
    "#weather-view .view-header-selection",
  );

  if (!weatherSelection) return;

  const flagUrl = getFlagUrl(currentCountryCode || "EG", 40);

  weatherSelection.innerHTML = `
    <div class="current-selection-badge">
      <img
        src="${flagUrl}"
        alt="${currentCountryName || "Egypt"}"
        class="selection-flag"
      />
      <span>${currentCountryName || "Egypt"}</span>
      <span class="selection-city">• ${city}</span>
    </div>
  `;
}

function displayWeather(data, city) {
  const weatherContent = document.getElementById("weather-content");

  if (!weatherContent) return;

  const current = data.current;
  const hourly = data.hourly;
  const daily = data.daily;

  const weatherInfo = getWeatherInfo(current.weather_code);

  const temp = Math.round(current.temperature_2m);
  const feelsLike = Math.round(current.apparent_temperature);
  const humidity = current.relative_humidity_2m;
  const windSpeed = Math.round(current.wind_speed_10m);
  const uvIndex = current.uv_index || 0;

  const today = new Date();
  const todayMax = Math.round(daily.temperature_2m_max[0]);
  const todayMin = Math.round(daily.temperature_2m_min[0]);

  weatherContent.innerHTML = `
    <!-- Current Weather Hero -->
    <div class="weather-hero-card ${weatherInfo.class}">
      <div class="weather-location">
        <i class="fa-solid fa-location-dot"></i>
        <span>${city}</span>
        <span class="weather-time">${today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</span>
      </div>
      <div class="weather-hero-main">
        <div class="weather-hero-left">
          <div class="weather-hero-icon">
            <i class="${weatherInfo.icon}"></i>
          </div>
          <div class="weather-hero-temp">
            <span class="temp-value">${temp}</span>
            <span class="temp-unit">°C</span>
          </div>
        </div>
        <div class="weather-hero-right">
          <div class="weather-condition">${weatherInfo.description}</div>
          <div class="weather-feels">Feels like ${feelsLike}°C</div>
          <div class="weather-high-low">
            <span class="high"><i class="fa-solid fa-arrow-up"></i> ${todayMax}°</span>
            <span class="low"><i class="fa-solid fa-arrow-down"></i> ${todayMin}°</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Weather Details Grid -->
    <div class="weather-details-grid">
      <div class="weather-detail-card">
        <div class="detail-icon humidity">
          <i class="fa-solid fa-droplet"></i>
        </div>
        <div class="detail-info">
          <span class="detail-label">Humidity</span>
          <span class="detail-value">${humidity}%</span>
        </div>
      </div>
      <div class="weather-detail-card">
        <div class="detail-icon wind">
          <i class="fa-solid fa-wind"></i>
        </div>
        <div class="detail-info">
          <span class="detail-label">Wind</span>
          <span class="detail-value">${windSpeed} km/h</span>
        </div>
      </div>
      <div class="weather-detail-card">
        <div class="detail-icon uv">
          <i class="fa-solid fa-sun"></i>
        </div>
        <div class="detail-info">
          <span class="detail-label">UV Index</span>
          <span class="detail-value">${Math.round(uvIndex)}</span>
        </div>
      </div>
      <div class="weather-detail-card">
        <div class="detail-icon precip">
          <i class="fa-solid fa-cloud-rain"></i>
        </div>
        <div class="detail-info">
          <span class="detail-label">Precipitation</span>
          <span class="detail-value">${Math.round(daily.precipitation_probability_max[0] || 0)}%</span>
        </div>
      </div>
    </div>

    <!-- Hourly Forecast -->
    <div class="weather-section">
      <h3 class="weather-section-title">
        <i class="fa-solid fa-clock"></i> Hourly Forecast
      </h3>
      <div class="hourly-scroll">
        ${getHourlyForecast(hourly)}
      </div>
    </div>

    <!-- 7-Day Forecast -->
    <div class="weather-section">
      <h3 class="weather-section-title">
        <i class="fa-solid fa-calendar-week"></i> 7-Day Forecast
      </h3>
      <div class="forecast-list">
        ${getDailyForecast(daily)}
      </div>
    </div>
  `;
}

function getHourlyForecast(hourly) {
  const now = new Date();
  const currentHour = now.getHours();
  let html = "";

  for (let i = 0; i < 24; i++) {
    const hourIndex = currentHour + i;
    if (hourIndex >= 24) break;

    const temp = Math.round(hourly.temperature_2m[hourIndex]);
    const weatherCode = hourly.weather_code[hourIndex];
    const weatherInfo = getWeatherInfo(weatherCode);
    const isNow = i === 0;

    const time = isNow
      ? "Now"
      : `${hourIndex % 12 || 12} ${hourIndex >= 12 ? "PM" : "AM"}`;

    html += `
      <div class="hourly-item ${isNow ? "now" : ""}">
        <span class="hourly-time">${time}</span>
        <div class="hourly-icon">
          <i class="${weatherInfo.icon}"></i>
        </div>
        <span class="hourly-temp">${temp}°</span>
      </div>
    `;
  }

  return html;
}

function getDailyForecast(daily) {
  let html = "";
  const today = new Date();

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);

    const dayName =
      i === 0
        ? "Today"
        : date.toLocaleDateString("en-US", { weekday: "short" });
    const dayDate = date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
    });

    const maxTemp = Math.round(daily.temperature_2m_max[i]);
    const minTemp = Math.round(daily.temperature_2m_min[i]);
    const weatherCode = daily.weather_code[i];
    const weatherInfo = getWeatherInfo(weatherCode);
    const precipProb = Math.round(daily.precipitation_probability_max[i] || 0);

    html += `
      <div class="forecast-day ${i === 0 ? "today" : ""}">
        <div class="forecast-day-name">
          <span class="day-label">${dayName}</span>
          <span class="day-date">${dayDate}</span>
        </div>
        <div class="forecast-icon">
          <i class="${weatherInfo.icon}"></i>
        </div>
        <div class="forecast-temps">
          <span class="temp-max">${maxTemp}°</span>
          <span class="temp-min">${minTemp}°</span>
        </div>
        <div class="forecast-precip">
          ${precipProb > 0 ? `<i class="fa-solid fa-droplet"></i><span>${precipProb}%</span>` : ""}
        </div>
      </div>
    `;
  }

  return html;
}

function getWeatherInfo(code) {
  const weatherCodes = {
    0: {
      description: "Clear sky",
      icon: "fa-solid fa-sun",
      class: "weather-sunny",
    },
    1: {
      description: "Mainly clear",
      icon: "fa-solid fa-sun",
      class: "weather-sunny",
    },
    2: {
      description: "Partly cloudy",
      icon: "fa-solid fa-cloud-sun",
      class: "weather-cloudy",
    },
    3: {
      description: "Overcast",
      icon: "fa-solid fa-cloud",
      class: "weather-cloudy",
    },
    45: {
      description: "Foggy",
      icon: "fa-solid fa-smog",
      class: "weather-cloudy",
    },
    48: {
      description: "Foggy",
      icon: "fa-solid fa-smog",
      class: "weather-cloudy",
    },
    51: {
      description: "Light drizzle",
      icon: "fa-solid fa-cloud-rain",
      class: "weather-rainy",
    },
    53: {
      description: "Drizzle",
      icon: "fa-solid fa-cloud-rain",
      class: "weather-rainy",
    },
    55: {
      description: "Heavy drizzle",
      icon: "fa-solid fa-cloud-showers-heavy",
      class: "weather-rainy",
    },
    61: {
      description: "Light rain",
      icon: "fa-solid fa-cloud-rain",
      class: "weather-rainy",
    },
    63: {
      description: "Rain",
      icon: "fa-solid fa-cloud-showers-heavy",
      class: "weather-rainy",
    },
    65: {
      description: "Heavy rain",
      icon: "fa-solid fa-cloud-showers-heavy",
      class: "weather-rainy",
    },
    71: {
      description: "Light snow",
      icon: "fa-solid fa-snowflake",
      class: "weather-snowy",
    },
    73: {
      description: "Snow",
      icon: "fa-solid fa-snowflake",
      class: "weather-snowy",
    },
    75: {
      description: "Heavy snow",
      icon: "fa-solid fa-snowflake",
      class: "weather-snowy",
    },
    77: {
      description: "Snow grains",
      icon: "fa-solid fa-snowflake",
      class: "weather-snowy",
    },
    80: {
      description: "Light showers",
      icon: "fa-solid fa-cloud-rain",
      class: "weather-rainy",
    },
    81: {
      description: "Showers",
      icon: "fa-solid fa-cloud-showers-heavy",
      class: "weather-rainy",
    },
    82: {
      description: "Heavy showers",
      icon: "fa-solid fa-cloud-showers-heavy",
      class: "weather-rainy",
    },
    85: {
      description: "Light snow showers",
      icon: "fa-solid fa-snowflake",
      class: "weather-snowy",
    },
    86: {
      description: "Snow showers",
      icon: "fa-solid fa-snowflake",
      class: "weather-snowy",
    },
    95: {
      description: "Thunderstorm",
      icon: "fa-solid fa-cloud-bolt",
      class: "weather-stormy",
    },
    96: {
      description: "Thunderstorm with hail",
      icon: "fa-solid fa-cloud-bolt",
      class: "weather-stormy",
    },
    99: {
      description: "Thunderstorm with hail",
      icon: "fa-solid fa-cloud-bolt",
      class: "weather-stormy",
    },
  };

  return (
    weatherCodes[code] || {
      description: "Unknown",
      icon: "fa-solid fa-cloud",
      class: "weather-cloudy",
    }
  );
}

const API_KEY = "805842951e5953ad31497176";
let allRates = null;

const currencyNames = {
  USD: "US Dollar",
  EUR: "Euro",
  GBP: "British Pound",
  EGP: "Egyptian Pound",
  AED: "UAE Dirham",
  SAR: "Saudi Riyal",
  JPY: "Japanese Yen",
  CNY: "Chinese Yuan",
  INR: "Indian Rupee",
  CAD: "Canadian Dollar",
  AUD: "Australian Dollar",
  CHF: "Swiss Franc",
  SEK: "Swedish Krona",
  NZD: "New Zealand Dollar",
  KRW: "South Korean Won",
  SGD: "Singapore Dollar",
  NOK: "Norwegian Krone",
  MXN: "Mexican Peso",
  ZAR: "South African Rand",
  TRY: "Turkish Lira",
  BRL: "Brazilian Real",
  RUB: "Russian Ruble",
  HKD: "Hong Kong Dollar",
  IDR: "Indonesian Rupiah",
  THB: "Thai Baht",
  MYR: "Malaysian Ringgit",
  PHP: "Philippine Peso",
  DKK: "Danish Krone",
  PLN: "Polish Zloty",
  ILS: "Israeli Shekel",
  KWD: "Kuwaiti Dinar",
  QAR: "Qatari Riyal",
  OMR: "Omani Rial",
  BHD: "Bahraini Dinar",
  JOD: "Jordanian Dinar",
  LBP: "Lebanese Pound",
  MAD: "Moroccan Dirham",
  TND: "Tunisian Dinar",
  DZD: "Algerian Dinar",
};

function populateCurrencySelects() {
  const fromSelect = document.getElementById("currency-from");
  const toSelect = document.getElementById("currency-to");

  if (!fromSelect || !toSelect) return;

  const currencies = allRates
    ? Object.keys(allRates)
    : Object.keys(currencyNames);

  const popularFirst = ["USD", "EUR", "GBP", "EGP", "AED", "SAR"];
  const sortedCurrencies = [
    ...popularFirst.filter((c) => currencies.includes(c)),
    ...currencies.filter((c) => !popularFirst.includes(c)).sort(),
  ];

  const options = sortedCurrencies
    .map((code) => {
      const name = currencyNames[code] || code;
      return `<option value="${code}">${code} - ${name}</option>`;
    })
    .join("");

  const fromValue = fromSelect.value || "USD";
  const toValue = toSelect.value || "EGP";

  fromSelect.innerHTML = options;
  toSelect.innerHTML = options;

  fromSelect.value = fromValue;
  toSelect.value = toValue;
}

async function loadCurrencyRates() {
  showLoading("Loading currency rates...");

  try {
    const res = await fetch(
      `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/USD`,
    );

    if (!res.ok) {
      throw new Error("فشل تحميل أسعار العملات");
    }

    const data = await res.json();
    allRates = data.conversion_rates;

    populateCurrencySelects();

    displayPopularCurrencies();
    hideLoading();
  } catch (error) {
    console.error("خطأ في تحميل أسعار العملات:", error);
    populateCurrencySelects();
    hideLoading();
  }
}

function displayPopularCurrencies() {
  const popularCurrenciesContainer =
    document.getElementById("popular-currencies");

  if (!popularCurrenciesContainer || !allRates) return;

  const popularCurrencies = [
    { code: "EUR", name: "Euro", flag: "eu" },
    { code: "GBP", name: "British Pound", flag: "gb" },
    { code: "EGP", name: "Egyptian Pound", flag: "eg" },
    { code: "AED", name: "UAE Dirham", flag: "ae" },
    { code: "SAR", name: "Saudi Riyal", flag: "sa" },
    { code: "JPY", name: "Japanese Yen", flag: "jp" },
    { code: "CAD", name: "Canadian Dollar", flag: "ca" },
    { code: "INR", name: "Indian Rupee", flag: "in" },
  ];

  popularCurrenciesContainer.innerHTML = popularCurrencies
    .map((curr) => {
      const rate = allRates[curr.code] || "N/A";
      return `
      <div class="popular-currency-card">
        <img
          src="${getFlagUrl(curr.flag, 40)}"
          alt="${curr.code}"
          class="flag"
        />
        <div class="info">
          <div class="code">${curr.code}</div>
          <div class="name">${curr.name}</div>
        </div>
        <div class="rate">${typeof rate === "number" ? rate.toFixed(4) : rate}</div>
      </div>
    `;
    })
    .join("");
}

async function convertCurrency() {
  const amount = parseFloat(document.getElementById("currency-amount").value);
  const fromCurrency = document.getElementById("currency-from").value;
  const toCurrency = document.getElementById("currency-to").value;
  const resultDiv = document.getElementById("currency-result");

  if (!amount || amount <= 0) {
    alert("Please enter a valid amount");
    return;
  }

  if (!fromCurrency || !toCurrency) {
    alert("Please select both currencies");
    return;
  }

  showLoading("Converting currency...");

  resultDiv.innerHTML = `
    <div style="text-align: center; padding: 20px;">
      <i class="fa-solid fa-spinner fa-spin" style="font-size: 24px; color: var(--primary-500);"></i>
      <p style="margin-top: 12px; color: var(--slate-600);">Converting...</p>
    </div>
  `;
  resultDiv.style.display = "block";

  try {
    const res = await fetch(
      `https://v6.exchangerate-api.com/v6/${API_KEY}/pair/${fromCurrency}/${toCurrency}/${amount}`,
    );

    if (!res.ok) {
      throw new Error("فشل التحويل");
    }

    const data = await res.json();

    const convertedAmount = data.conversion_result;
    const exchangeRate = data.conversion_rate;
    const lastUpdate = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    resultDiv.innerHTML = `
      <div class="conversion-display">
        <div class="conversion-from">
          <span class="amount">${amount.toFixed(2)}</span>
          <span class="currency-code">${fromCurrency}</span>
        </div>
        <div class="conversion-equals">
          <i class="fa-solid fa-equals"></i>
        </div>
        <div class="conversion-to">
          <span class="amount">${convertedAmount.toFixed(2)}</span>
          <span class="currency-code">${toCurrency}</span>
        </div>
      </div>
      <div class="exchange-rate-info">
        <p>1 ${fromCurrency} = ${exchangeRate.toFixed(4)} ${toCurrency}</p>
        <small>Last updated: ${lastUpdate}</small>
      </div>
    `;
    hideLoading();
  } catch (error) {
    console.error("خطأ في التحويل:", error);
    hideLoading();

    resultDiv.innerHTML = `
      <div style="text-align: center; padding: 20px; color: #ef4444;">
        <i class="fa-solid fa-exclamation-triangle" style="font-size: 24px; margin-bottom: 10px;"></i>
        <p>Failed to convert. Please try again.</p>
      </div>
    `;
  }
}

function swapCurrencies() {
  const fromSelect = document.getElementById("currency-from");
  const toSelect = document.getElementById("currency-to");

  const tempValue = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = tempValue;

  const resultDiv = document.getElementById("currency-result");
  if (resultDiv) {
    resultDiv.style.display = "none";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const convertBtn = document.getElementById("convert-btn");
  const swapBtn = document.getElementById("swap-currencies-btn");
  const amountInput = document.getElementById("currency-amount");

  if (convertBtn) {
    convertBtn.addEventListener("click", convertCurrency);
  }

  if (swapBtn) {
    swapBtn.addEventListener("click", swapCurrencies);
  }

  if (amountInput) {
    amountInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        convertCurrency();
      }
    });
  }

  const navItems = document.querySelectorAll(".nav-item");
  navItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      const view = item.dataset.view;
      if (view === "currency" && !allRates) {
        loadCurrencyRates();
      }
    });
  });
});

async function loadSunTimes() {
  if (!currentCountryCode) {
    currentCountryCode = "EG";
    currentCountryName = "Egypt";
  }

  const sunTimesContent = document.getElementById("sun-times-content");

  if (!sunTimesContent) return;

  const cityOption = citySelect.selectedOptions[0];
  const lat = cityOption?.dataset?.lat || "30.0444";
  const lng = cityOption?.dataset?.lng || "31.2357";
  const selectedCity = citySelect.value || "Cairo";

  showLoading("Loading sun times...");

  sunTimesContent.innerHTML = `
    <div style="text-align: center; padding: 40px;">
      <i class="fa-solid fa-spinner fa-spin" style="font-size: 32px; color: var(--primary-500);"></i>
      <p style="margin-top: 16px; color: var(--slate-600);">Loading sun times...</p>
    </div>
  `;

  try {
    const today = new Date().toISOString().split("T")[0];

    const res = await fetch(
      `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&date=${today}&formatted=0`,
    );

    if (!res.ok) {
      throw new Error("فشل تحميل أوقات الشروق والغروب");
    }

    const data = await res.json();

    if (data.status !== "OK") {
      throw new Error("Invalid API response");
    }

    updateSunTimesHeader(selectedCity);
    displaySunTimes(data.results, selectedCity);
    hideLoading();
  } catch (error) {
    console.error("خطأ في تحميل Sun Times:", error);
    hideLoading();

    sunTimesContent.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <i class="fa-solid fa-sun"></i>
        </div>
        <h3>Failed to Load Sun Times</h3>
        <p>Could not load sun times for this location. Please try again.</p>
      </div>
    `;
  }
}

function updateSunTimesHeader(city) {
  const sunTimesSelection = document.querySelector(
    "#sun-times-view .view-header-selection",
  );

  if (!sunTimesSelection) return;

  const flagUrl = getFlagUrl(currentCountryCode || "EG", 40);

  sunTimesSelection.innerHTML = `
    <div class="current-selection-badge">
      <img
        src="${flagUrl}"
        alt="${currentCountryName || "Egypt"}"
        class="selection-flag"
      />
      <span>${currentCountryName || "Egypt"}</span>
      <span class="selection-city">• ${city}</span>
    </div>
  `;
}

function convertToLocalTime(utcTime) {
  const date = new Date(utcTime);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function calculateDayLength(sunrise, sunset) {
  const sunriseDate = new Date(sunrise);
  const sunsetDate = new Date(sunset);

  const diffMs = sunsetDate - sunriseDate;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  return {
    hours: diffHours,
    minutes: diffMinutes,
    totalMinutes: Math.floor(diffMs / (1000 * 60)),
    percentage: ((diffMs / (1000 * 60 * 60 * 24)) * 100).toFixed(1),
  };
}

function displaySunTimes(sunData, city) {
  const sunTimesContent = document.getElementById("sun-times-content");

  if (!sunTimesContent) return;

  const today = new Date();
  const dayName = today.toLocaleDateString("en-US", { weekday: "long" });
  const dateStr = today.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const dawn = convertToLocalTime(sunData.civil_twilight_begin);
  const sunrise = convertToLocalTime(sunData.sunrise);
  const solarNoon = convertToLocalTime(sunData.solar_noon);
  const sunset = convertToLocalTime(sunData.sunset);
  const dusk = convertToLocalTime(sunData.civil_twilight_end);

  const dayLength = calculateDayLength(sunData.sunrise, sunData.sunset);
  const nightLength = {
    hours: 24 - dayLength.hours,
    minutes: 60 - dayLength.minutes,
  };

  if (nightLength.minutes === 60) {
    nightLength.minutes = 0;
  } else {
    nightLength.hours -= 1;
  }

  sunTimesContent.innerHTML = `
    <div class="sun-main-card">
      <div class="sun-main-header">
        <div class="sun-location">
          <h2><i class="fa-solid fa-location-dot"></i> ${city}</h2>
          <p>Sun times for your selected location</p>
        </div>
        <div class="sun-date-display">
          <div class="date">${dateStr}</div>
          <div class="day">${dayName}</div>
        </div>
      </div>

      <div class="sun-times-grid">
        <div class="sun-time-card dawn">
          <div class="icon"><i class="fa-solid fa-moon"></i></div>
          <div class="label">Dawn</div>
          <div class="time">${dawn}</div>
          <div class="sub-label">Civil Twilight</div>
        </div>
        <div class="sun-time-card sunrise">
          <div class="icon"><i class="fa-solid fa-sun"></i></div>
          <div class="label">Sunrise</div>
          <div class="time">${sunrise}</div>
          <div class="sub-label">Golden Hour Start</div>
        </div>
        <div class="sun-time-card noon">
          <div class="icon"><i class="fa-solid fa-sun"></i></div>
          <div class="label">Solar Noon</div>
          <div class="time">${solarNoon}</div>
          <div class="sub-label">Sun at Highest</div>
        </div>
        <div class="sun-time-card sunset">
          <div class="icon"><i class="fa-solid fa-sun"></i></div>
          <div class="label">Sunset</div>
          <div class="time">${sunset}</div>
          <div class="sub-label">Golden Hour End</div>
        </div>
        <div class="sun-time-card dusk">
          <div class="icon"><i class="fa-solid fa-moon"></i></div>
          <div class="label">Dusk</div>
          <div class="time">${dusk}</div>
          <div class="sub-label">Civil Twilight</div>
        </div>
        <div class="sun-time-card daylight">
          <div class="icon">
            <i class="fa-solid fa-hourglass-half"></i>
          </div>
          <div class="label">Day Length</div>
          <div class="time">${dayLength.hours}h ${dayLength.minutes}m</div>
          <div class="sub-label">Total Daylight</div>
        </div>
      </div>
    </div>

    <div class="day-length-card">
      <h3>
        <i class="fa-solid fa-chart-pie"></i> Daylight Distribution
      </h3>
      <div class="day-progress">
        <div class="day-progress-bar">
          <div class="day-progress-fill" style="width: ${dayLength.percentage}%"></div>
        </div>
      </div>
      <div class="day-length-stats">
        <div class="day-stat">
          <div class="value">${dayLength.hours}h ${dayLength.minutes}m</div>
          <div class="label">Daylight</div>
        </div>
        <div class="day-stat">
          <div class="value">${dayLength.percentage}%</div>
          <div class="label">of 24 Hours</div>
        </div>
        <div class="day-stat">
          <div class="value">${nightLength.hours}h ${nightLength.minutes}m</div>
          <div class="label">Darkness</div>
        </div>
      </div>
    </div>
  `;
}
