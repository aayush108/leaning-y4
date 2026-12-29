import { useEffect, useRef, useState } from 'react';
import { speakText } from '../utils/audio';
import type { DashEvent } from '../utils/dash';

type Shown = DashEvent & { id: number };

interface DashBubbleProps {
  icon: string;
  speechEnabled: boolean;
}

/** Speech bubble where Dash the mascot reacts to answers and rewards. */
export function DashBubble({ icon, speechEnabled }: DashBubbleProps) {
  const [shown, setShown] = useState<Shown | null>(null);
  const speechRef = useRef(speechEnabled);
  speechRef.current = speechEnabled;

  useEffect(() => {
    let counter = 0;
    let timer: number | undefined;
    const onReact = (event: Event) => {
      const detail = (event as CustomEvent<DashEvent>).detail;
      counter += 1;
      setShown({ ...detail, id: counter });
      speakText(detail.text, speechRef.current);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setShown(null), 2600);
    };
    window.addEventListener('dash-react', onReact);
    return () => {
      window.removeEventListener('dash-react', onReact);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className="dash-bubble-wrap" aria-live="polite">
      {shown && (
        <div key={shown.id} className={`dash-bubble dash-bubble--${shown.mood}`}>
          <span className={`dash-avatar dash-avatar--${shown.mood}`} aria-hidden="true">
            {icon}
          </span>
          <span className="dash-text">{shown.text}</span>
        </div>
      )}
    </div>
  );
}
