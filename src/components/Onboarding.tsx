/**
 * Onboarding — 3-step guided tour on first launch.
 */

import React, { useState } from 'react';

interface OnboardingProps {
  onComplete: () => void;
}

const STEPS = [
  {
    icon: '✋',
    title: 'Hold up your hand',
    body: 'Position your hand in the camera view. We only use hand landmarks — your video never leaves your device.',
    cta: 'Got it — Next',
  },
  {
    icon: '☝️',
    title: 'Point to draw',
    body: 'Raise your index finger to start a stroke. Lower it or make a fist to pause. Use two fingers (✌️) to erase!',
    cta: 'Got it — Next',
  },
  {
    icon: '🎨',
    title: "You're all set!",
    body: 'Swipe your open palm to clear the canvas. Use the toolbar to pick colors and brush sizes. Happy creating!',
    cta: 'Start Drawing',
  },
];

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  const current = STEPS[step];

  return (
    <div className="onboarding-overlay" id="onboarding-overlay">
      <button
        className="onboarding-skip"
        onClick={onComplete}
        aria-label="Skip onboarding tour"
        id="btn-skip-onboarding"
      >
        Skip
      </button>

      <div className="onboarding-modal glass-panel">
        <div className="onboarding-step">
          <div className="onboarding-step-icon" aria-hidden="true" key={step}>
            {current.icon}
          </div>
          <h2>{current.title}</h2>
          <p>{current.body}</p>
        </div>

        <div className="onboarding-dots" role="tablist" aria-label="Onboarding progress">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`onboarding-dot ${i === step ? 'active' : ''}`}
              role="tab"
              aria-selected={i === step}
              aria-label={`Step ${i + 1} of ${STEPS.length}`}
            />
          ))}
        </div>

        <div className="onboarding-actions">
          <button
            className="btn-primary"
            onClick={handleNext}
            id={`btn-onboarding-step-${step}`}
          >
            {current.cta}
          </button>
        </div>
      </div>
    </div>
  );
};
