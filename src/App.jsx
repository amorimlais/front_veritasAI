import { useState } from 'react';
import { FiLink, FiUpload, FiZap, FiCheck, FiX, FiAlertCircle, FiImage } from 'react-icons/fi';
import { MdRefresh } from 'react-icons/md';

function App() {
  const [newsUrl, setNewsUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const handleImage = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    setImageFile(file);
    setNewsUrl('');
    setError('');
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      setNewsUrl('');
      setError('');
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const resetForm = () => {
    setNewsUrl('');
    setImageFile(null);
    setImagePreview('');
    setResult(null);
    setError('');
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
          <div className="hero-content">
            <div className="hero-icon">
              <FiZap size={32} />
            </div>
            <span className="eyebrow">VeritasAI - Detector de Fake News</span>
            <h1>Verifique notícias em segundos</h1>
            <p>Cole o link ou faça upload do print e descubra se a notícia é verídica ou falsa. Tecnologia IA em tempo real.</p>
          </div>
        </header>

        <main className="panel-grid">
          <section className="input-panel">
            <form className="form-card" onSubmit={handleSubmit}>
              <div className="form-section">
                <div className="section-header">
                  <FiLink className="section-icon" size={20} />
                  <label htmlFor="newsUrl">Link da notícia</label>
                </div>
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
                  className="url-input"
                />
              </div>

              <div className="separator-container">
                <span className="separator">ou</span>
              </div>

              <div className="form-section">
                <div className="section-header">
                  <FiImage className="section-icon" size={20} />
                  <label htmlFor="newsImage">Upload do print</label>
                </div>
                <div
                  className={`upload-area ${dragActive ? 'drag-active' : ''}`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <input
                    id="newsImage"
                    type="file"
                    accept="image/*"
                    onChange={handleImage}
                    className="file-input"
                  />
                  <div className="upload-content">
                    <FiUpload size={28} className="upload-icon" />
                    <p className="upload-text">Arraste e solte a imagem aqui</p>
                    <p className="upload-hint">ou clique para selecionar</p>
                  </div>
                </div>
              </div>

              {imagePreview && (
                <div className="image-preview-container">
                  <div className="preview-header">
                    <span>Imagem selecionada</span>
                    <button
                      type="button"
                      className="clear-btn"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview('');
                      }}
                    >
                      <FiX size={16} />
                    </button>
                  </div>
                  <img src={imagePreview} alt="Preview do print" className="preview-image" />
                </div>
              )}

              {error && (
                <div className="message error">
                  <FiAlertCircle size={18} className="error-icon" />
                  <span>{error}</span>
                </div>
              )}

              <button type="submit" className="action-button" disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Analisando...
                  </>
                ) : (
                  <>
                    <FiZap size={18} />
                    Detectar Fake News
                  </>
                )}
              </button>
            </form>
          </section>

          <section className="result-panel">
            <div className={`result-card ${result ? `result-${result.label.toLowerCase()}` : ''}`}>
              <div className="result-header">
                <h2>Resultado da Análise</h2>
                {result && (
                  <span className={`status-badge badge-${result.label.toLowerCase()}`}>
                    {result.label === 'Legítimo' ? <FiCheck size={16} /> : <FiX size={16} />}
                    {result.label}
                  </span>
                )}
              </div>

              <div className="result-body">
                {result ? (
                  <div className="result-content">
                    <div className="confidence-meter">
                      <div className="meter-label">
                        <span>Confiança da análise</span>
                        <span className="confidence-value">{result.confidence}</span>
                      </div>
                      <div className={`meter-bar meter-${result.label.toLowerCase()}`}>
                        <div 
                          className="meter-fill"
                          style={{ width: result.confidence }}
                        ></div>
                      </div>
                    </div>
                    <div className="result-details">
                      <p>{result.details}</p>
                    </div>
                    <button
                      type="button"
                      className="reset-button"
                      onClick={resetForm}
                    >
                      <MdRefresh size={16} />
                      Fazer nova verificação
                    </button>
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon">
                      <FiAlertCircle size={40} />
                    </div>
                    <p>Insira um link ou um print para começar a análise</p>
                  </div>
                )}
              </div>
            </div>

            <div className="tips-card">
              <h3>💡 Dicas para melhores resultados</h3>
              <ul>
                <li><span className="tip-icon">✓</span> Links diretos funcionam melhor que encurtadores</li>
                <li><span className="tip-icon">✓</span> Prints claros e completos aumentam a precisão</li>
                <li><span className="tip-icon">✓</span> A IA analisa contexto, fonte e conteúdo</li>
              </ul>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
