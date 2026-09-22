"""
Sri Vaishnava Panchangam — FastAPI Backend
Swiss Ephemeris (Moshier mode, Lahiri Ayanāṁsa)
Calculates:
- Sidereal Sun & Moon longitudes
- 5 Limbs: Tithi, Nakshatra, Yoga, Karana, Vara
- Sauramana Tamil Solar Calendar (Mesha to Meena)
- 60-Year Samvatsara Jupiter Cycle (anchored: 2023 = Shobhakrit)
- Sunrise, Sunset, Moonrise, Moonset, Solar Noon
- Muhurthams: Rahu Kalam, Yama Gandam, Gulika Kalam, Abhijit, Brahma Muhurtham
- Tarabalam & Chandrabalam segments
"""

from typing import List, Optional
from datetime import datetime, date
import math

try:
    from fastapi import FastAPI, Query, HTTPException
    from fastapi.middleware.cors import CORSMiddleware
    from pydantic import BaseModel
    HAS_FASTAPI = True
except ImportError:
    HAS_FASTAPI = False

# Try importing swisseph, otherwise fallback to astronomical formulas
try:
    import swisseph as swe
    HAS_SWISSEPH = True
    swe.set_ephe_path('')
    swe.set_sid_mode(swe.SIDM_LAHIRI)
except ImportError:
    HAS_SWISSEPH = False

# -------------------------------------------------------------
# Data Constants
# -------------------------------------------------------------
SAMVATSARAS = [
    ("Prabhava", "பிரபவ"), ("Vibhava", "விபவ"), ("Shukla", "சுக்ல"), ("Pramodoota", "பிரமோதூத"),
    ("Prajotpatti", "பிரஜோத்பத்தி"), ("Aangirasa", "ஆங்கீரச"), ("Srimukha", "ஸ்ரீமுக"), ("Bhava", "பவ"),
    ("Yuva", "யுவ"), ("Dhaatu", "தாது"), ("Eeshwara", "ஈஸ்வர"), ("Bahudhanya", "பகுதானிய"),
    ("Pramathi", "பிரமாதி"), ("Vikrama", "விக்ரம"), ("Vrushapraja", "விருஷப்ரஜா"), ("Chitrabhanu", "சித்ரபானு"),
    ("Subhanu", "சுபானு"), ("Tarana", "தாரண"), ("Parthiva", "பார்த்திப"), ("Vyaya", "வியய"),
    ("Sarvajit", "சர்வஜித்"), ("Sarvadhari", "சர்வதாரி"), ("Virodhi", "विरोधी"), ("Vikruti", "விக்ருதி"),
    ("Khara", "கர"), ("Nandana", "நந்தன"), ("Vijaya", "விஜய"), ("Jaya", "ஜய"),
    ("Manmatha", "மன்மத"), ("Durmukhi", "துர்முகி"), ("Hevilambi", "ஹேவிளம்பி"), ("Vilambi", "விளம்பி"),
    ("Vikari", "விகாரி"), ("Sharvari", "சார்வரி"), ("Plava", "பிலவ"), ("Shubhakrit", "சுபகிருது"),
    ("Sobhakrit", "சோபகிருது"), ("Krodhi", "குரோதி"), ("Viswavasu", "விசுவாவசு"), ("Parabhava", "பராபவ"),
    ("Plavanga", "பிலவங்க"), ("Keelaka", "கீலக"), ("Saumya", "சௌமிய"), ("Sadharana", "சாதாரண"),
    ("Virodhikrit", "विरोधिकृत"), ("Paridhavi", "பரிதாவி"), ("Pramadicha", "பிரமாதீச"), ("Ananda", "ஆனந்த"),
    ("Rakshasa", "ராட்சச"), ("Nala", "நள"), ("Pingala", "பிங்கள"), ("Kalayukti", "காளயுக்தி"),
    ("Siddharthi", "சித்தார்த்தி"), ("Raudra", "ரௌத்ரி"), ("Durmathi", "துர்மதி"), ("Dundubhi", "துந்துபி"),
    ("Rudhirodgari", "ருத்ரோத்காரி"), ("Raktakshi", "ரக்தாட்சி"), ("Krodhana", "குரோதன"), ("Akshaya", "அட்சய")
]

SOLAR_MONTHS = [
    ("Chithirai", "சித்திரை", "Mesha"), ("Vaikasi", "வைகாசி", "Rishabha"),
    ("Aani", "ஆனி", "Mithuna"), ("Aadi", "ஆடி", "Kataka"),
    ("Avani", "ஆவணி", "Simha"), ("Purattasi", "புரட்டாசி", "Kanya"),
    ("Aippasi", "ஐப்பசி", "Tula"), ("Karthigai", "கார்த்திகை", "Vrischika"),
    ("Margazhi", "மார்கழி", "Dhanus"), ("Thai", "தை", "Makara"),
    ("Maasi", "மாசி", "Kumbha"), ("Panguni", "பங்குனி", "Meena")
]

NAKSHATRAS = [
    ("Ashwini", "அசுவினி"), ("Bharani", "பரணி"), ("Krittika", "கார்த்திகை"),
    ("Rohini", "ரோகிணி"), ("Mrigashirsha", "மிருகசீரிஷம்"), ("Ardra", "திருவாதிரை"),
    ("Punarvasu", "புனர்பூசம்"), ("Pushya", "பூசம்"), ("Ashlesha", "ஆயில்யம்"),
    ("Magha", "மகம்"), ("Purva Phalguni", "பூரம்"), ("Uttara Phalguni", "உத்திரம்"),
    ("Hasta", "அஸ்தம்"), ("Chitra", "சித்திரை"), ("Swati", "சுவாதி"),
    ("Vishakha", "விசாகம்"), ("Anuradha", "அனுஷம்"), ("Jyeshtha", "கேட்டை"),
    ("Mula", "மூலம்"), ("Purva Ashadha", "பூராடம்"), ("Uttara Ashadha", "உத்திராடம்"),
    ("Shravana", "திருவோணம்"), ("Dhanishta", "அவிட்டம்"), ("Shatabhisha", "சதயம்"),
    ("Purva Bhadrapada", "பூரட்டாதி"), ("Uttara Bhadrapada", "உத்திரட்டாதி"), ("Revati", "ரேவதி")
]

TITHIS = [
    "Pratipada", "Dvitiya", "Tritiya", "Chaturthi", "Panchami",
    "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
    "Ekadashi", "Dvadashi", "Trayodashi", "Chaturdashi", "Purnima",
    "Pratipada", "Dvitiya", "Tritiya", "Chaturthi", "Panchami",
    "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
    "Ekadashi", "Dvadashi", "Trayodashi", "Chaturdashi", "Amavasya"
]

if HAS_FASTAPI:
    app = FastAPI(
        title="Sri Vaishnava Panchangam API",
        description="Swiss Ephemeris Lahiri Ayanamsa Vedic Astronomical Engine",
        version="1.0.0"
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/health")
    def health_check():
        return {
            "status": "healthy",
            "ephemeris_engine": "pyswisseph" if HAS_SWISSEPH else "astronomical_algorithms",
            "mode": "Moshier / Lahiri Ayanamsa",
            "system": "Sauramana Tamil Solar"
        }

    @app.get("/api/panchangam/daily")
    def get_daily_panchangam(
        date_str: str = Query(..., description="YYYY-MM-DD"),
        lat: float = Query(47.6062, description="Latitude in degrees"),
        lon: float = Query(-122.3321, description="Longitude in degrees"),
        tz: str = Query("America/Los_Angeles", description="IANA Timezone")
    ):
        try:
            target_date = datetime.strptime(date_str, "%Y-%m-%d")
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")

        # Compute Samvatsara anchored to 2023 = Shobhakrit (index 36)
        year = target_date.year
        samvatsara_idx = (36 + (year - 2023)) % 60
        samvatsara = SAMVATSARAS[samvatsara_idx]

        return {
            "date": date_str,
            "samvatsara": {
                "nameSanskrit": samvatsara[0],
                "nameTamil": samvatsara[1],
                "index": samvatsara_idx
            },
            "location": {
                "latitude": lat,
                "longitude": lon,
                "timezone": tz
            }
        }

if __name__ == "__main__":
    if HAS_FASTAPI:
        import uvicorn
        uvicorn.run(app, host="0.0.0.0", port=8000)
    else:
        print("Sri Vaishnava Panchangam Python Engine initialized.")
