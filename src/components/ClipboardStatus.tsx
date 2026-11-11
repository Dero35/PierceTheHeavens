import { useSyncExternalStore } from 'react';
import { Workout } from '../types';
import { workoutClipboard, getClipboardSnapshot, CLIPBOARD_EVENT } from '../lib/workoutClipboard';

interface ClipboardStatusProps {
  onPaste: (workouts: Workout[]) => void;
}

const subscribe = (onChange: () => void) => {
  window.addEventListener(CLIPBOARD_EVENT, onChange);
  window.addEventListener('storage', onChange); // changes made in another tab
  return () => {
    window.removeEventListener(CLIPBOARD_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
};

const getServerSnapshot = () => null;

export default function ClipboardStatus({ onPaste }: ClipboardStatusProps) {
  // Re-renders as soon as a workout is copied or the clipboard is cleared
  const clipboardRaw = useSyncExternalStore(subscribe, getClipboardSnapshot, getServerSnapshot);

  if (!clipboardRaw) {
    return null; // Don't show anything if no clipboard data
  }

  const clipboardSummary = workoutClipboard.getClipboardSummary();

  const handlePaste = () => {
    // Calculate date only when button is clicked, not during render
    const today = new Date().toISOString().split('T')[0];
    const pastedWorkouts = workoutClipboard.pasteWorkouts(today);
    if (pastedWorkouts.length > 0) {
      onPaste(pastedWorkouts);
    }
  };

  return (
    <div className="flex items-center space-x-2">
      {/* Clipboard indicator */}
      <div className="flex items-center space-x-1 px-2 py-1 bg-green-800 rounded-lg text-xs">
        <svg className="w-4 h-4 text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
        <span className="text-green-300 hidden sm:inline">{clipboardSummary}</span>
      </div>

      {/* Paste button */}
      <button
        onClick={handlePaste}
        className="p-2 text-green-400 hover:text-green-300 hover:bg-gray-700 rounded-md transition-colors"
        title={`Paste ${clipboardSummary} to today`}
        aria-label={`Paste ${clipboardSummary} to today`}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      </button>

      {/* Clear clipboard button */}
      <button
        onClick={() => workoutClipboard.clearClipboard()}
        className="p-1 text-gray-400 hover:text-gray-300 transition-colors"
        title="Clear clipboard"
        aria-label="Clear clipboard"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
