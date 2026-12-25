import FeatureIcon from '../ui/FeatureIcon';
import { useEffect, useState } from 'react';
import { onProgressChange, loadTrackProgress, toggleTrackProgress } from '../../lib/trackProgress';

export default function TrackLessonDone({ itemKey }: { itemKey: string }) {
  const [done, setDone] = useState(false);

  useEffect(() => onProgressChange(() => setDone(Boolean(loadTrackProgress()[itemKey]))), [itemKey]);

  return (
    <button
      type="button"
      className="btn btn-secondary lesson-toggle"
      aria-pressed={done}
      onClick={() => setDone(Boolean(toggleTrackProgress(itemKey)[itemKey]))}
    >
      <FeatureIcon name={done ? 'complete' : 'quiz'} />
      <span className="lang-vi">{done ? 'Đã xong' : 'Đánh dấu đã xong'}</span>
      <span className="lang-en">{done ? 'Done' : 'Mark as done'}</span>
      <span className="lang-km">{done ? 'បានបញ្ចប់' : 'សម្គាល់ថាបានបញ្ចប់'}</span>
    </button>
  );
}
