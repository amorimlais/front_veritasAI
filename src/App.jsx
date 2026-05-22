import { useState } from 'react';

function App() {
  const [newsUrl, setNewsUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleImage = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    setImageFile(file);
    setNewsUrl('');
    setError('');
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setResult(null);

    if (!newsUrl && !imageFile) {
      setError('Digite o link da notícia ou envie um print.');
      return;
    }

    if (newsUrl && imageFile) {
      setError('Use apenas um dos campos: link ou print.');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      if (newsUrl) {
        formData.append('url', newsUrl);
      } else if (imageFile) {
        formData.append('screenshot', imageFile);
      }

      const response = await fetch('/detect', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Não foi possível conectar ao serviço. Configure o endpoint do n8n.');
      }

      const data = await response.json();
      setResult({
        label: data.label || 'Indeterminado',
        confidence: data.confidence ? `${Math.round(data.confidence * 100)}%` : 'N/A',
        details: data.details || 'Resultado gerado pelo serviço de detecção.',
      });
    } catch (err) {
      setError(err.message || 'Erro ao processar a solicitação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="container">
        <header className="hero-card">
          <div>
            <span className="eyebrow">VeritasAI - Detector de Fake News</span>
            <h1>Verifique notícias em segundos</h1>
            <p>Cole o link ou faça upload do print e descubra se a notícia é veridica ou falsa.</p>
          </div>
        </header>

        <main className="panel-grid">
          <section className="input-panel">
            <form className="form-card" onSubmit={handleSubmit}>
              <label htmlFor="newsUrl">Link da notícia</label>
              <input
                id="newsUrl"
                type="url"
                placeholder="https://example.com/noticia"
                value={newsUrl}
                onChange={(event) => {
                  setNewsUrl(event.target.value);
                  setImageFile(null);
                  setImagePreview('');
                  setError('');
                }}
              />

              <span className="separator">ou</span>

              <label htmlFor="newsImage">Upload do print</label>
              <input
                id="newsImage"
                type="file"
                accept="image/*"
                onChange={handleImage}
              />

              {imagePreview && (
                <div className="image-preview">
                  <img src={imagePreview} alt="Preview do print" />
                </div>
              )}

              {error && <div className="message error">{error}</div>}

              <button type="submit" className="action-button" disabled={loading}>
                {loading ? 'Analisando...' : 'Detectar Fake News'}
              </button>
            </form>
          </section>

          <section className="result-panel">
            <div className="result-card">
              <div className="result-header">
                <h2>Resultado</h2>
                <span className="status-badge">{result ? result.label : 'Aguardando entrada'}</span>
              </div>

              <div className="result-body">
                {result ? (
                  <>
                    <p className="result-text"><strong>Confiança:</strong> {result.confidence}</p>
                    <p>{result.details}</p>
                  </>
                ) : (
                  <p>Insira um link ou um print para verificar se a notícia é autêntica ou falsa.</p>
                )}
              </div>
            </div>

            <div className="tips-card">
              <h3>Dicas rápidas</h3>
              <ul>
                <li>Links diretos funcionam melhor.</li>
                <li>Use prints claros e legíveis.</li>
                <li>Conecte este front ao fluxo do n8n para receber resultados reais.</li>
              </ul>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
