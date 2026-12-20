import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './renderer/App';
import NudgeToastWindow from './renderer/nudges/NudgeToastWindow';
import './index.css';

// The toast window loads this same page with ?view=nudge-toast
const isToastView =
  new URLSearchParams(window.location.search).get('view') === 'nudge-toast';
if (isToastView) document.documentElement.classList.add('fg-nudge-window');

const root = createRoot(document.getElementById('root')!);
root.render(isToastView ? <NudgeToastWindow /> : <App />);
