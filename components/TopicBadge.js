import { TOPIC_COLORS } from '@/lib/constants';

export default function TopicBadge({ topic }) {
  return (
    <span className="topic" style={{ '--topic': TOPIC_COLORS[topic] ?? '#64748B' }}>
      {topic}
    </span>
  );
}
