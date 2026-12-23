import { useCallback, useEffect, useRef, useState } from 'react';

import { lessonIds } from './learnLessons';
import { loadLearnProgress, saveLearnProgress } from './storage';

export function useLearnProgress() {
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [progressReady, setProgressReady] = useState(false);
  const [progressMessage, setProgressMessage] = useState<string | null>(null);
  const completedIdsRef = useRef<string[]>([]);

  useEffect(() => {
    let active = true;

    void loadLearnProgress()
      .then((savedIds) => {
        if (!active) return;
        const validIds = savedIds.filter((id) => lessonIds.has(id));
        completedIdsRef.current = validIds;
        setCompletedLessonIds(validIds);
      })
      .catch((loadError: unknown) => {
        console.error('Unable to load AKDA learning progress.', loadError);
        if (active) setProgressMessage('Your saved progress could not be loaded. You can still study.');
      })
      .finally(() => {
        if (active) setProgressReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const markComplete = useCallback((lessonId: string) => {
    if (completedIdsRef.current.includes(lessonId)) return;
    const nextIds = [...completedIdsRef.current, lessonId];
    completedIdsRef.current = nextIds;
    setCompletedLessonIds(nextIds);

    void saveLearnProgress(nextIds).catch((saveError: unknown) => {
      console.error('Unable to save AKDA learning progress.', saveError);
      setProgressMessage('Your progress could not be saved on this device. You can keep studying.');
    });
  }, []);

  return { completedLessonIds, progressReady, progressMessage, markComplete };
}
