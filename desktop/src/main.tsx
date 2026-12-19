import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// Sin <StrictMode>: su doble montaje en desarrollo encendería la cámara dos veces.
createRoot(document.getElementById('root')!).render(<App />);
