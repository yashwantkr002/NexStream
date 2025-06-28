import ffprobe from 'ffprobe-client';

export const getVideoDuration = async (filePath) => {
  try {
    const info = await ffprobe(filePath);
    // info.format.duration is in seconds
    return Math.round(info.format.duration || 0);
  } catch (err) {
    return 0;
  }
};
