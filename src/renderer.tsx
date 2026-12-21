import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './renderer/App';
import NudgeToastWindow from './renderer/nudges/NudgeToastWindow';
import NudgeBlockingWindow from './renderer/nudges/NudgeBlockingWindow';
import NudgeIdleWindow from './renderer/nudges/NudgeIdleWindow';
import './index.css';

// Nudge windows load this same page with ?view=nudge-toast, nudge-blocking or
// nudge-idle
const view = new URLSearchParams(window.location.search).get('view');
const isToastView = view === 'nudge-toast';
const isBlockingView = view === 'nudge-blocking';
const isIdleView = view === 'nudge-idle';
if (isToastView || isBlockingView || isIdleView)
  document.documentElement.classList.add('fg-nudge-window');

const root = createRoot(document.getElementById('root')!);
root.render(
  isToastView ? (
    <NudgeToastWindow />
  ) : isBlockingView ? (
    <NudgeBlockingWindow />
  ) : isIdleView ? (
    <NudgeIdleWindow />
  ) : (
    <App />
  ),
);
