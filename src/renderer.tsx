import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './renderer/App';
import NudgeToastWindow from './renderer/nudges/NudgeToastWindow';
import NudgeBlockingWindow from './renderer/nudges/NudgeBlockingWindow';
import NudgeIdleWindow from './renderer/nudges/NudgeIdleWindow';
import CollapsedGhost from './renderer/nudges/CollapsedGhost';
import './index.css';

// Nudge windows load this same page with ?view=nudge-toast, nudge-blocking or
// nudge-idle, and the collapsed ghost with ?view=collapsed
const view = new URLSearchParams(window.location.search).get('view');
const isToastView = view === 'nudge-toast';
const isBlockingView = view === 'nudge-blocking';
const isIdleView = view === 'nudge-idle';
const isCollapsedView = view === 'collapsed';
if (isToastView || isBlockingView || isIdleView || isCollapsedView)
  document.documentElement.classList.add('fg-nudge-window');

const root = createRoot(document.getElementById('root')!);
root.render(
  isToastView ? (
    <NudgeToastWindow />
  ) : isBlockingView ? (
    <NudgeBlockingWindow />
  ) : isIdleView ? (
    <NudgeIdleWindow />
  ) : isCollapsedView ? (
    <CollapsedGhost />
  ) : (
    <App />
  ),
);
