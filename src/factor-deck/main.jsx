import React from 'react';
import { createRoot } from 'react-dom/client';
import FactorDeck from './FactorDeck.jsx';

const rootElement = document.getElementById('factor-deck-root');
if (!rootElement) {
  throw new Error('Factor Deck root element was not found.');
}

createRoot(rootElement).render(<FactorDeck />);
