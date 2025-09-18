'use client';

import { useState } from 'react';
interface PredictionResponse {
  prediksi: string;
}
interface TanamanInfo {
  nama_umum: string;
  khasiat: string;
  kegunaan: string;
}
const infoTanaman: { [key: string]: TanamanInfo } = {
  katuk: { nama_umum: "Daun Katuk", khasiat: "Sangat terkenal untuk meningkatkan dan melancarkan produksi ASI.", kegunaan: "Biasa dimasak sebagai sayur bening." },
  kelor: { nama_umum: "Daun Kelor (Moringa)", khasiat: "Kaya nutrisi, antioksidan tinggi, baik untuk mengontrol gula darah.", kegunaan: "Dapat dimasak, dibuat teh, atau suplemen." },
  saga: { nama_umum: "Daun Saga", khasiat: "Tradisional untuk mengobati batuk dan sariawan.", kegunaan: "Direbus dan airnya diminum." },
  beras: { nama_umum: "Padi (Rice Plant)", khasiat: "Air tajin (air rebusan beras) digunakan untuk masalah pencernaan.", kegunaan: "Sumber karbohidrat utama (beras)." },
  tomat: { nama_umum: "Tomat (Tomato)", khasiat: "Buahnya kaya akan likopen, antioksidan kuat.", kegunaan: "Bahan masakan, saus, salad, dan jus." },
  kentang: { nama_umum: "Kentang (Potato)", khasiat: "Sumber karbohidrat, potasium, dan Vitamin C.", kegunaan: "Makanan pokok, diolah menjadi berbagai hidangan." }
};

const kategoriTanaman: { [key: string]: 'Herbal' | '(Non-Herbal)' } = {
  katuk: 'Herbal',
  kelor: 'Herbal',
  saga: 'Herbal',
  beras: '(Non-Herbal)',
  tomat: '(Non-Herbal)',
  kentang: '(Non-Herbal)'
};

export default function HomePage() {
  
  const [view, setView] = useState<'home' | 'predictor'>('home');

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult(null);
      setError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) {
      setError('Silakan pilih file gambar terlebih dahulu.');
      return;
    }
    setLoading(true);
    setResult(null);
    setError('');
    const formData = new FormData();
    formData.append('file', file);
    try {
      //const API_URL = 'http://127.0.0.1:5000/predict'; 
      const API_URL = 'https://api-klasifikasi-tanaman-herbal.onrender.com/predict'; 
      const response = await fetch(API_URL, { method: 'POST', body: formData });
      if (!response.ok) throw new Error('Respons dari server tidak berhasil.');
      const data: PredictionResponse | { error: string } = await response.json();
      if ('error' in data) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      if (err instanceof Error) setError(err.message);
      else setError('Terjadi kesalahan yang tidak diketahui.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError('');
  }

  const detailInfo = result ? infoTanaman[result.prediksi] : null;
  const kategori = result ? kategoriTanaman[result.prediksi] : null;
  return (
    <>
      <main className="main">
        <div className="container">
          {view === 'home' && (
            <div className="content-view">
              <h1 className="title">🌿 Plant.ID</h1>
              <p className="description">Identifikasi Tanaman & Daun Herbal Menggunakan AI</p>
              <p className="sub-description">
                Unggah gambar daun dan biarkan sistem kami menganalisisnya untuk Anda.
              </p>
              <button onClick={() => setView('predictor')} className="button primary">
                Mulai Klasifikasi
              </button>
            </div>
          )}

          {view === 'predictor' && (
            <div className="content-view">
              {!result && (
                <>
                  <h1 className="title">Unggah Gambar Daun</h1>
                  <form onSubmit={handleSubmit}>
                    <label htmlFor="file-upload" className="custom-file-upload">
                      {file ? file.name : 'Pilih File Gambar...'}
                    </label>
                    <input id="file-upload" type="file" onChange={handleFileChange} accept="image/*" />
                    
                    {preview && <img src={preview} alt="Preview" className="preview-image" />}
                    
                    <button type="submit" disabled={loading} className="button">
                      {loading ? <div className="spinner"></div> : 'Analisis Sekarang'}
                    </button>
                  </form>
                </>
              )}

              {error && <p className="error-text">Error: {error}</p>}
              
              {detailInfo && (
                <div className="result-container">
                  {kategori && (
                    <span 
                      className="kategori-label" 
                      style={{ backgroundColor: kategori === 'Herbal' ? '#2f855a' : '#2b6cb0' }}
                    >
                      {kategori}
                    </span>
                  )}
                  <h2 className="result-title">Hasil Prediksi: {detailInfo.nama_umum}</h2>
                  <div className="result-info">
                      <h3>Khasiat:</h3>
                      <p>{detailInfo.khasiat}</p>
                      <h3>Kegunaan Umum:</h3>
                      <p>{detailInfo.kegunaan}</p>
                  </div>
                  <button onClick={handleReset} className="button secondary">
                    Coba Lagi
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        <button className="home-button" onClick={() => setView('home')}>🏠</button>
      </main>

      {/* Styling menggunakan JSX Styled. Ini adalah cara Next.js untuk CSS. */}
      <style jsx>{`
        .main {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          background: #f7fafc;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        }
        .container {
          background: white;
          padding: 40px;
          border-radius: 16px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          width: 90%;
          max-width: 500px;
          text-align: center;
          position: relative;
        }
        .content-view {
            animation: fadeIn 0.5s ease-in-out;
        }
        .title {
          margin: 0 0 16px 0;
          font-size: 2.5rem;
          font-weight: 700;
          color: #2d3748;
        }
        .description {
          margin: 0 0 8px 0;
          color: #4a5568;
          font-size: 1.1rem;
        }
        .sub-description {
            margin: 0 0 32px 0;
            color: #718096;
        }
        
        form {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-top: 24px;
        }
        
        input[type="file"] {
          display: none;
        }
        .custom-file-upload {
          border: 1px dashed #cbd5e0;
          border-radius: 8px;
          display: inline-block;
          padding: 12px 20px;
          cursor: pointer;
          background-color: #f8fafc;
          color: #4a5568;
          transition: background-color 0.3s;
        }
        .custom-file-upload:hover {
          background-color: #e2e8f0;
        }

        .preview-image {
          max-width: 200px;
          max-height: 200px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          margin: 0 auto;
        }
        
        .button {
          background-color: #3182ce;
          color: white;
          padding: 14px 20px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 1rem;
          font-weight: 600;
          transition: background-color 0.3s, transform 0.1s;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .button.primary {
            background-color: #2f855a;
        }
        .button.secondary {
            background-color: #718096;
        }
        .button:hover {
          transform: translateY(-2px);
        }
        .button.primary:hover {
            background-color: #2c7a53;
        }
        .button.secondary:hover {
            background-color: #4a5568;
        }
        .button:disabled {
          background-color: #a0aec0;
          cursor: not-allowed;
        }
        
        .error-text { color: #e53e3e; margin-top: 20px; }
        
        .result-container { animation: fadeIn 0.5s ease-in-out;
        position: relative;
        padding-top: 30px;}
        .kategori-label {
            position: absolute;
            top: -15px; /* Posisikan sedikit di atas kartu hasil */
            left: 50%;
            transform: translateX(-50%);
            color: white;
            padding: 6px 12px;
            border-radius: 9999px; /* Membuatnya menjadi pil */
            font-size: 0.8rem;
            font-weight: 600;
            text-transform: uppercase;
        }
        .result-title { text-align: center; color: #2d3748; }
        .result-info { margin-top: 15px; text-align: left; }
        .result-info h3 { margin-bottom: 4px; color: #2d3748; }
        .result-info p { margin-top: 0; color: #4a5568; }

        .spinner {
          border: 4px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top: 4px solid #ffffff;
          width: 20px;
          height: 20px;
          animation: spin 1s linear infinite;
        }

        .home-button {
            position: absolute;
            top: 20px;
            left: 20px;
            background: #e2e8f0;
            border: none;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            cursor: pointer;
            font-size: 1.2rem;
            transition: background-color 0.3s;
        }
        .home-button:hover {
            background: #cbd5e0;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}