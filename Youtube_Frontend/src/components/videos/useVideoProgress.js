import { useEffect, useState } from 'react';
import { VideoProgressService } from '../../services/videoProgress.service';

export function useVideoProgress(videoId, isLoggedIn) {
  const [progress, setProgress] = useState(null);
  useEffect(() => {
    let ignore = false;
    async function fetchProgress() {
      if (isLoggedIn && videoId) {
        try {
          const res = await VideoProgressService.getProgress(videoId);
          if (!ignore) setProgress(res.data?.data);
        } catch {
          if (!ignore) setProgress(null);
        }
      }
    }
    fetchProgress();
    return () => { ignore = true; };
  }, [videoId, isLoggedIn]);
  return progress;
}
