import { useState } from 'react';

interface QRCodeViewerProps {
  /** Pre-filled base64 string. If provided, the QR code renders on mount. */
  base64?: string;
  /** Label for the textarea input. */
  label?: string;
}

export function QRCodeViewer({ base64, label = 'Base64 du QR code' }: QRCodeViewerProps) {
  const [input, setInput] = useState(base64 ?? '');
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(base64 ? `data:image/png;base64,${base64}` : null);

  const handleDecode = () => {
    setError(null);
    setImageUrl(null);

    const cleaned = input.replace(/\s/g, '');
    if (!cleaned) {
      setError('Aucune valeur fournie.');
      return;
    }

    try {
      atob(cleaned);
    } catch {
      setError('La chaîne n\'est pas un base64 valide.');
      return;
    }

    try {
      const url = `data:image/png;base64,${cleaned}`;
      const img = new Image();
      img.onload = () => {
        setImageUrl(url);
        setError(null);
      };
      img.onerror = () => {
        setError('La chaîne base64 ne contient pas une image PNG valide.');
      };
      img.src = url;
    } catch {
      setError('Impossible de décoder le base64 en image PNG.');
    }
  };

  return (
    <div className="ovh-qrcode-viewer">
      <label className="ovh-qrcode-viewer__label">{label}</label>
      <textarea
        className="ovh-qrcode-viewer__input"
        rows={6}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Collez ici le contenu du champ « qrcode » de la réponse API..."
      />
      <button
        className="ovh-qrcode-viewer__button"
        onClick={handleDecode}
        disabled={!input.trim()}
      >
        Générer le QR code
      </button>

      {error && <p className="ovh-qrcode-viewer__error">{error}</p>}

      {imageUrl && (
        <div className="ovh-qrcode-viewer__preview">
          <img src={imageUrl} alt="QR code WireGuard" className="ovh-qrcode-viewer__image" />
          <p className="ovh-qrcode-viewer__caption">
            Scannez ce QR code avec l'application WireGuard officielle pour importer la configuration.
          </p>
        </div>
      )}

      <style>{`
        .ovh-qrcode-viewer {
          margin: 1.5rem 0;
        }
        .ovh-qrcode-viewer__label {
          display: block;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }
        .ovh-qrcode-viewer__input {
          width: 100%;
          font-family: var(--rp-code-font-family, monospace);
          font-size: 0.85rem;
          padding: 0.75rem;
          border: 1px solid var(--rp-code-background, #e0e0e0);
          border-radius: 0.375rem;
          resize: vertical;
          box-sizing: border-box;
          background: var(--rp-code-background, #f8f8f8);
          color: var(--rp-c-text, #333);
        }
        .ovh-qrcode-viewer__input:focus {
          outline: none;
          border-color: var(--rp-c-brand, #2d6ff7);
          box-shadow: 0 0 0 2px color-mix(in srgb, var(--rp-c-brand, #2d6ff7) 20%, transparent);
        }
        .ovh-qrcode-viewer__button {
          margin-top: 0.75rem;
          padding: 0.5rem 1rem;
          font-size: 0.875rem;
          font-weight: 500;
          border: none;
          border-radius: 0.375rem;
          background: var(--rp-c-brand, #2d6ff7);
          color: white;
          cursor: pointer;
          transition: background 0.15s ease;
        }
        .ovh-qrcode-viewer__button:hover:not(:disabled) {
          background: color-mix(in srgb, var(--rp-c-brand, #2d6ff7) 85%, black);
        }
        .ovh-qrcode-viewer__button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .ovh-qrcode-viewer__error {
          margin-top: 0.75rem;
          color: #dc3545;
          font-size: 0.875rem;
        }
        .ovh-qrcode-viewer__preview {
          margin-top: 1.5rem;
          text-align: center;
          padding: 1.5rem;
          background: var(--rp-code-background, #f8f8f8);
          border-radius: 0.5rem;
          border: 1px solid var(--rp-c-divider, #ddd);
        }
        .ovh-qrcode-viewer__image {
          max-width: 256px;
          width: 100%;
          height: auto;
        }
        .ovh-qrcode-viewer__caption {
          margin-top: 0.75rem;
          font-size: 0.85rem;
          color: var(--rp-c-text-2, #666);
        }
      `}</style>
    </div>
  );
}

export default QRCodeViewer;
