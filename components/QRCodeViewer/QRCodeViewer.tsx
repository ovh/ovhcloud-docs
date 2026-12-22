import { useId, useState } from 'react';
import './QRCodeViewer.css';

interface QRCodeViewerProps {
  /** Label for the textarea input. */
  label?: string;
}

/**
 * Turns the base64 `qrcode` field of an API response into a QR code image the
 * reader can scan. Decoding happens in the browser only: nothing is sent
 * anywhere. French strings only, as the guides that use it exist in French
 * only; take them from the locale if those guides are ever translated.
 */
export function QRCodeViewer({
  label = 'Base64 du QR code',
}: QRCodeViewerProps) {
  const id = useId();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  // `.md` export: an interactive tool, nothing to say in words.
  if (process.env.__SSR_MD__) return null;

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
      setError("La chaîne n'est pas un base64 valide.");
      return;
    }

    const url = `data:image/png;base64,${cleaned}`;
    const img = new Image();
    img.onload = () => setImageUrl(url);
    img.onerror = () =>
      setError('La chaîne base64 ne contient pas une image PNG valide.');
    img.src = url;
  };

  return (
    <div className="ovh-qrcode-viewer">
      <label className="ovh-qrcode-viewer__label" htmlFor={id}>
        {label}
      </label>
      <textarea
        id={id}
        className="ovh-qrcode-viewer__input"
        rows={6}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Collez ici le contenu du champ « qrcode » de la réponse API…"
        spellCheck={false}
      />
      <button
        type="button"
        className="ovh-qrcode-viewer__button"
        onClick={handleDecode}
        disabled={!input.trim()}
      >
        Générer le QR code
      </button>

      {error && (
        <p className="ovh-qrcode-viewer__error" role="alert">
          {error}
        </p>
      )}

      {imageUrl && (
        <div className="ovh-qrcode-viewer__preview">
          <img
            src={imageUrl}
            alt="QR code WireGuard"
            className="ovh-qrcode-viewer__image"
          />
          <p className="ovh-qrcode-viewer__caption">
            Scannez ce QR code avec l'application WireGuard officielle pour
            importer la configuration.
          </p>
        </div>
      )}
    </div>
  );
}

export default QRCodeViewer;
