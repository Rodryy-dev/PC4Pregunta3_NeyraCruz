import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [pais, setPais] = useState('Peru');
  const [universidades, setUniversidades] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!pais.trim()) {
      setUniversidades([]);
      return;
    }
    const controller = new AbortController();

    const buscarUniversidades = async () => {
      setCargando(true);
      setError(null);

      try {
        const response = await fetch(
        `/api-universidades/search?country=${encodeURIComponent(pais)}`,
        { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`Error HTTP: ${response.status}`);
        }

        const data = await response.json();
        setUniversidades(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(
            'No se pudieron cargar las universidades. Verifica tu conexión o el bloqueo HTTP/HTTPS del navegador.'
          );
        }
      } finally {
        setCargando(false);
      }
    };

    const timeoutId = setTimeout(() => {
      buscarUniversidades();
    }, 400);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [pais]);

  return (
    <div style={{ maxWidth: '700px', margin: '2rem auto', fontFamily: 'sans-serif', padding: '0 1rem' }}>
      <h1>Buscador de Universidades</h1>

      {/* Input controlado: actualiza el estado sin recargar la página */}
      <div style={{ marginBottom: '1.5rem' }}>
        <label htmlFor="pais-input" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
          Universidades peruanas:
        </label>
        <input
          id="pais-input"
          type="text"
          value={pais}
          onChange={(e) => setPais(e.target.value)}
          placeholder="Escribe un país..."
          style={{ width: '100%', padding: '0.6rem', fontSize: '1rem' }}
        />
      </div>

      {/* Estado de carga */}
      {cargando && <p style={{ color: '#0066cc', fontWeight: 'bold' }}>Cargando...</p>}

      {/* Estado de error */}
      {error && (
        <div style={{ padding: '1rem', backgroundColor: '#ffe6e6', color: '#cc0000', borderRadius: '4px' }}>
          {error}
        </div>
      )}

      {/* Renderizado de resultados con .map() */}
      {!cargando && !error && (
        <>
          <p>Resultados encontrados: <strong>{universidades.length}</strong></p>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {universidades.map((uni, index) => (
              <li
                key={`${uni.name}-${uni.alpha_two_code}-${index}`}
                style={{
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  padding: '1rem',
                  marginBottom: '0.75rem',
                }}
              >
                <h3 style={{ margin: '0 0 0.5rem 0' }}>{uni.name}</h3>
                <p style={{ margin: '0 0 0.5rem 0', color: '#555' }}>
                  País: {uni.country} ({uni.alpha_two_code})
                </p>
                {uni.web_pages && uni.web_pages.length > 0 && (
                  <a href={uni.web_pages[0]} target="_blank" rel="noopener noreferrer">
                    Visitar sitio web
                  </a>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default App;