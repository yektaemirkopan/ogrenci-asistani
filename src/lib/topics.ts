export type TopicNode = {
  name: string;
  /** Null for a subject. */
  parentId: string | null;
  deleted: boolean;
};

export type TopicPath = {
  subjectId: string;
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
  let subjectId = id;
  let deleted = topic.deleted;
  while (top.parentId !== null) {
    const parent = topics.get(top.parentId);
    if (!parent || visited.has(parent)) break;
    visited.add(parent);
    subjectId = top.parentId;
    top = parent;
    deleted ||= parent.deleted;
  }

  return { subjectId, subjectName: top.name, topicName: top === topic ? null : topic.name, deleted };
}

/** "Matematik, Fonksiyonlar", or only the subject. */
export function pathTitle(path: TopicPath | null): string {
  return [path?.subjectName, path?.topicName].filter(Boolean).join(', ');
}

/** The name as it is saved: no spaces around it, single spaces inside. */
export function cleanTopicName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').normalize('NFC');
}

/**
 * Compares names without upper and lower case. All four Turkish i letters
 * count as one, so it works for Turkish and English names on any phone.
 */
export function sameTopicName(a: string, b: string): boolean {
  const key = (name: string) => cleanTopicName(name).replace(/[İIı]/g, 'i').toLowerCase();
  return key(a) === key(b);
}
