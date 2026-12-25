export type TopicNode = {
  name: string;
  /** Null for a subject. */
  parentId: string | null;
  deleted: boolean;
};

export type TopicPath = {
  subjectName: string;
  /** Null when the topic is the subject itself. */
  topicName: string | null;
  /** True when the topic or anything above it is deleted. */
  deleted: boolean;
};

/** Finds the subject a topic belongs to. Null when the topic is unknown. */
export function topicPath(topics: ReadonlyMap<string, TopicNode>, id: string): TopicPath | null {
  const topic = topics.get(id);
  if (!topic) return null;

  const visited = new Set([topic]);
  let top = topic;
  let deleted = topic.deleted;
  while (top.parentId !== null) {
    const parent = topics.get(top.parentId);
    if (!parent || visited.has(parent)) break;
    visited.add(parent);
    top = parent;
    deleted ||= parent.deleted;
  }

  return { subjectName: top.name, topicName: top === topic ? null : topic.name, deleted };
}
