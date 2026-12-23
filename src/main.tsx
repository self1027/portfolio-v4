import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/gabarito';
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/fredoka';
import '@fontsource-variable/big-shoulders';
import '@fontsource/zilla-slab/latin-500.css';
import '@fontsource/zilla-slab/latin-600.css';
import '@fontsource/pixelify-sans/latin-600.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import './styles.css';
import App from './App';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
