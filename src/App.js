import React, { useEffect, useState, useCallback } from 'react';
import './App.css';
import { ClipLoader } from 'react-spinners';

function App() {
  const [errorMessage, setErrorMessage] = useState('');

  const [loading, setLoading] = useState(false);
  const [newsLoading, setNewsLoading] = useState(false);
  const [galleryLoading, setGalleryLoading] = useState(false);

  const [apod, setApod] = useState(null);
  const [date, setDate] = useState(new Date());
  const [tab, setTab] = useState('apod');

  const [gallery, setGallery] = useState([]);
  const [galleryIndex, setGalleryIndex] = useState(0);

  const [news, setNews] = useState([]);

  const apiKey = process.env.REACT_APP_NASA_API_KEY;

  const fetchAPOD = useCallback(async (selectedDate) => {
    setLoading(true);
    setErrorMessage(''); // clear old errors
    try {
      const formattedDate = selectedDate.toISOString().split('T')[0];
      const res = await fetch(`https://api.nasa.gov/planetary/apod?api_key=${apiKey}&date=${formattedDate}`);
      if (!res.ok) {
        throw new Error(`Error ${res.status}: ${res.statusText}`);
      }
      const data = await res.json();
      setApod(data);
    } catch (error) {
      setErrorMessage(error.message);
      setApod(null);
    }
    setLoading(false);
  }, [apiKey]);

  const fetchNews = useCallback(async () => {
    setNewsLoading(true);
    try {
      const res = await fetch('https://api.spaceflightnewsapi.net/v4/articles/?limit=5');
      const data = await res.json();
      setNews(data.results);
    } catch (error) {
      console.error('Failed to fetch news:', error);
      setNews([]);
    }
    setNewsLoading(false);
  }, []);

  useEffect(() => {
    const run = async () => {
      if (tab === 'apod') {
        await fetchAPOD(date);
      } else if (tab === 'news') {
        await fetchNews();
      }
    };
    run();
  }, [tab, date, fetchAPOD, fetchNews]);

  useEffect(() => {
    const fetchGallery = async () => {
      setGalleryIndex(0);
      setGalleryLoading(true);
      const apods = [];

      for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const formatted = date.toISOString().split('T')[0];

        try {
          const res = await fetch(`https://api.nasa.gov/planetary/apod?api_key=${apiKey}&date=${formatted}`);
          const data = await res.json();
          apods.push(data);
        } catch (err) {
          console.error(`Failed to fetch APOD for ${formatted}`, err);
        }
      }

      setGallery(apods);
      setGalleryLoading(false);
    };

    if (tab === 'gallery') {
      fetchGallery();
    }
  }, [tab, apiKey]);

  const changeDate = (days) => {
    const newDate = new Date(date);
    newDate.setDate(newDate.getDate() + days);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const newDateOnly = new Date(newDate);
    newDateOnly.setHours(0, 0, 0, 0);

    if (newDateOnly > today) return;

    setDate(newDate);
  };

  const handleDateChange = (e) => {
    setDate(new Date(e.target.value));
  };

  const currentGalleryItem = gallery[galleryIndex] || null;

  const isToday = (() => {
    const today = new Date();
    const selected = new Date(date);
    return (
      selected.getFullYear() === today.getFullYear() &&
      selected.getMonth() === today.getMonth() &&
      selected.getDate() === today.getDate()
    );
  })();

  return (
    <div className="App">
      <header>
        <h1>🚀 NASA Explorer</h1>
        <p>Explore Astronomy Pictures & Latest Space News</p>

        {/* Tab Buttons */}
        <div className="button-row">
          <button onClick={() => setTab('apod')} className={tab === 'apod' ? 'active' : ''}>📷 APOD</button>
          <button onClick={() => setTab('news')} className={tab === 'news' ? 'active' : ''}>📰 News</button>
          <button onClick={() => setTab('gallery')} className={tab === 'gallery' ? 'active' : ''}>🖼️ Gallery</button>
        </div>

        {/* Navigation Buttons */}
        <div className="button-row">
          {tab === 'apod' && (
            <>
              <button onClick={() => changeDate(-1)}>⬅ Previous Day</button>
              <button onClick={() => changeDate(1)} disabled={isToday}>
                Next Day ➡
              </button>
            </>
          )}

          {tab === 'gallery' && (
            <>
              <button
                onClick={() => setGalleryIndex((prev) => Math.max(prev - 1, 0))}
                disabled={galleryIndex === 0}
              >
                ⬅ Previous
              </button>
              <button
                onClick={() => setGalleryIndex((prev) => Math.min(prev + 1, gallery.length - 1))}
                disabled={galleryIndex === gallery.length - 1}
              >
                Next ➡
              </button>
            </>
          )}
        </div>

        {/* Date Picker */}
        {tab === 'apod' && (
          <>
            <input
              type="date"
              onChange={handleDateChange}
              value={date.toISOString().split('T')[0]}
              min="1995-06-16"
              max={new Date().toISOString().split('T')[0]}
            />
            <p>
              <strong>Selected Date:</strong> {date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
              {isToday && (
                <span className="badge-today"> 📅 Today’s APOD</span>
              )}
            </p>
          </>
        )}

        {/* APOD Error Message */}
        {tab === 'apod' && errorMessage && (
          <div className="error-message" style={{ color: 'red', marginTop: '1rem' }}>
            ⚠️ {errorMessage}
          </div>
        )}

        {/* APOD Content */}
        {tab === 'apod' && (
          loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
              <ClipLoader size={40} color="#333" />
            </div>
          ) : apod && (
            <div className="card">
              <h2>{apod.title}</h2>
              {apod.url ? (
                apod.media_type === 'image' ? (
                  <img src={apod.url} alt={apod.title} className="apod-image" />
                ) : (
                  <iframe
                    title="space-video"
                    src={apod.url}
                    frameBorder="0"
                    allow="encrypted-media"
                    allowFullScreen
                  />
                )
              ) : (
                <p><em>No media available for this date.</em></p>
              )}
              <p>{apod.explanation}</p>
              <p><strong>Date:</strong> {apod.date}</p>
            </div>
          )
        )}

        {/* News Content */}
        {tab === 'news' && (
          <div className="news-list">
            <h2>📰 Latest Space News</h2>
            {newsLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
                <ClipLoader size={35} color="#333" />
              </div>
            ) : news.length === 0 ? (
              <p>No news available.</p>
            ) : (
              news.map((article) => (
                <div className="news-card" key={article.id}>
                  <h3>{article.title}</h3>
                  <p>{article.summary}</p>
                  <a href={article.url} target="_blank" rel="noopener noreferrer">
                    Read more →
                  </a>
                </div>
              ))
            )}
          </div>
        )}

        {/* Gallery Content */}
        {tab === 'gallery' && (
          <div className="gallery">
            <h2>🖼️ APOD Gallery (Last 7 Days)</h2>
            {galleryLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
                <ClipLoader size={35} color="#333" />
              </div>
            ) : !currentGalleryItem ? (
              <p>No gallery data.</p>
            ) : (
              <div className="gallery-single">
                <div className="gallery-card">
                  {currentGalleryItem.media_type === 'image' ? (
                    <img src={currentGalleryItem.url} alt={currentGalleryItem.title} />
                  ) : (
                    <iframe src={currentGalleryItem.url} title="video" frameBorder="0" />
                  )}
                  <h4>{currentGalleryItem.title}</h4>
                  <p>{currentGalleryItem.date}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </header>
    </div>
  );
}

export default App;
