import curriculumData from './curriculum.json';

export const CURRICULUM = curriculumData;
export const ALL_SUBJECTS = curriculumData.subjects || [];

/**
 * Get all available subjects
 */
export const getSubjects = () => ALL_SUBJECTS;

/**
 * Find subject by ID or Name (case-insensitive)
 */
export const getSubject = (identifier) => {
  if (!identifier) return ALL_SUBJECTS[0];
  const query = String(identifier).toLowerCase().trim();
  return (
    ALL_SUBJECTS.find(
      s => s.id.toLowerCase() === query ||
           s.name.toLowerCase() === query ||
           (s.shortName && s.shortName.toLowerCase() === query)
    ) || ALL_SUBJECTS[0]
  );
};

/**
 * Return a flattened list of all topics across all subjects
 */
export const getAllTopics = () => {
  const topics = [];
  ALL_SUBJECTS.forEach(subject => {
    (subject.chapters || []).forEach(chapter => {
      (chapter.topics || []).forEach(topic => {
        topics.push({
          ...topic,
          subjectId: subject.id,
          subjectName: subject.name,
          chapterId: chapter.id,
          chapterName: chapter.name,
          referenceType: subject.referenceType || 'formula'
        });
      });
    });
  });
  return topics;
};

/**
 * Get all topic names for a specific subject (or all if not specified)
 */
export const getTopicNamesForSubject = (subjectId) => {
  const subject = getSubject(subjectId);
  if (!subject) return [];
  const list = [];
  (subject.chapters || []).forEach(ch => {
    (ch.topics || []).forEach(t => list.push(t.name));
  });
  return list;
};

/**
 * Backward compatibility: TOPIC_NAMES array for Math / default topics
 */
export const TOPIC_NAMES = getTopicNamesForSubject('mathematics');

/**
 * Find a topic and its subject/chapter context by topic name or id
 */
export const findTopicContext = (topicNameOrId, optionalSubjectId) => {
  if (!topicNameOrId) {
    const defaultSubject = getSubject(optionalSubjectId) || ALL_SUBJECTS[0];
    const defaultTopic = defaultSubject?.chapters?.[0]?.topics?.[0];
    return {
      subject: defaultSubject,
      chapter: defaultSubject?.chapters?.[0],
      topic: defaultTopic
    };
  }

  const query = String(topicNameOrId).toLowerCase().trim();
  const searchPool = optionalSubjectId ? [getSubject(optionalSubjectId)] : ALL_SUBJECTS;

  for (const subject of searchPool) {
    if (!subject) continue;
    for (const chapter of subject.chapters || []) {
      for (const topic of chapter.topics || []) {
        if (
          topic.name.toLowerCase() === query ||
          topic.id.toLowerCase() === query ||
          query.includes(topic.name.toLowerCase())
        ) {
          return { subject, chapter, topic };
        }
      }
    }
  }

  // Fallback to first available topic
  const fallbackSub = ALL_SUBJECTS[0];
  return {
    subject: fallbackSub,
    chapter: fallbackSub?.chapters?.[0],
    topic: fallbackSub?.chapters?.[0]?.topics?.[0]
  };
};

/**
 * Backward-compatible getTopicData function
 */
export const getTopicData = (topicName, optionalSubjectId) => {
  const context = findTopicContext(topicName, optionalSubjectId);
  if (context?.topic) {
    return {
      ...context.topic,
      title: context.topic.name,
      description: context.topic.summary,
      subjectId: context.subject?.id,
      subjectName: context.subject?.name,
      referenceType: context.subject?.referenceType || 'formula'
    };
  }

  return {
    title: topicName || 'General Topic',
    description: 'Explore and master foundational principles.',
    subtopics: [
      {
        id: 'overview',
        name: 'Core Overview',
        formula: 'ax + b = c',
        variables: [],
        takeaways: ['Master fundamentals with Socratic steps.']
      }
    ],
    starterPrompts: [
      'Can you explain the main concept simply?',
      'Give me a step-by-step example.',
      'Show key formula or terms.',
      'Give me a practice problem.'
    ],
    practiceProblems: [],
    quizQuestions: []
  };
};
