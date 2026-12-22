import type { JoedMood } from '../data/cheatsheet';
import { IconClose } from './Icons';

interface JoedDockProps {
  mood: JoedMood;
  message: string;
  isOpen: boolean;
  availableMoods: Partial<Record<JoedMood, string>>;
  onToggleOpen: (open: boolean) => void;
  onCycleTip: () => void;
}

const MOOD_TAG: Record<JoedMood, string> = {
  chill: 'Joed says',
  pointing: 'Joed points out',
  savage: 'Joed (unfiltered)',
  hyped: 'Joed approves',
};

export function JoedDock({
  mood,
  message,
  isOpen,
  availableMoods,
  onToggleOpen,
  onCycleTip,
}: JoedDockProps) {
  const fallbackAvatar = `${import.meta.env.BASE_URL}avatars/joed-chill.jpg`;
  const avatarSrc = availableMoods[mood] || availableMoods.chill || fallbackAvatar;

  return (
    <aside className="joed-dock" data-open={isOpen} aria-label="Joed interactive tips">
      {isOpen && (
        <div className="joed-bubble" role="status" aria-live="polite">
          <div className="joed-bubble-head">
            <span className="joed-name">{MOOD_TAG[mood]}</span>
            <button
              type="button"
              className="joed-close-btn"
              onClick={() => onToggleOpen(false)}
              aria-label="Close Joed tip"
            >
              <IconClose width={16} height={16} />
            </button>
          </div>
          <p className="joed-bubble-text">{message}</p>
          <div className="joed-bubble-foot">
            <button type="button" className="joed-next-btn" onClick={onCycleTip}>
              Another tip
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        className="joed-avatar-btn"
        data-mood={mood}
        aria-expanded={isOpen}
        onClick={() => (isOpen ? onCycleTip() : onToggleOpen(true))}
        aria-label={isOpen ? 'Ask Joed for another tip' : 'Ask Joed for a quick tip'}
        title={isOpen ? 'Click Joed for another tip' : 'Ask Joed'}
      >
        <img
          src={avatarSrc}
          alt="Joed holding a DJI Mic 3 transmitter"
          className="joed-avatar-img"
          width={68}
          height={68}
        />
      </button>
    </aside>
  );
}
