import { Html5Qrcode } from 'html5-qrcode';
import { useEffect, useRef, useState } from 'react';

interface Props {
  onLectura: (texto: string) => void;
}

/** Lector de QR con la cámara web del equipo (librería html5-qrcode). */
export default function EscanerCamara({ onLectura }: Props) {
  const callbackRef = useRef(onLectura);
  const ultimaLectura = useRef({ texto: '', momento: 0 });
  const [error, setError] = useState<string | null>(null);
  callbackRef.current = onLectura;

  useEffect(() => {
    const lector = new Html5Qrcode('lector-qr', false);

    const inicio = lector
      .start(
        { facingMode: 'user' },
        { fps: 10, qrbox: { width: 260, height: 260 } },
        (texto) => {
          // Evita procesar el mismo código varias veces seguidas mientras sigue frente a la cámara.
          const ahora = Date.now();
          if (texto === ultimaLectura.current.texto && ahora - ultimaLectura.current.momento < 4000) return;
          ultimaLectura.current = { texto, momento: ahora };
          callbackRef.current(texto);
        },
        () => undefined,
      )
      .then(() => true)
      .catch(() => {
        setError('No se pudo acceder a la cámara. Use el lector USB o pegue el código.');
        return false;
      });

    // Apaga la cámara al desmontar, esperando a que haya terminado de encender.
    return () => {
      void inicio
        .then((encendida) => (encendida ? lector.stop().then(() => lector.clear()) : undefined))
        .catch(() => undefined);
    };
  }, []);

  return (
    <div>
      <div id="lector-qr" className="lector" />
      {error && <p className="error">{error}</p>}
    </div>
  );
}
