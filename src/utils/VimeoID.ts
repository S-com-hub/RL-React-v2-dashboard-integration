export const getIDFromURL = (url: string): number => {
  return url && +url.split("/").pop();
};

export const calculateNearestDuration = (
  vimeoDuration: number,
  targetDurations: any[]
) => {
  let nearestDuration = targetDurations[0];
  let minDifference = Math.abs(vimeoDuration - nearestDuration);

  for (const targetDuration of targetDurations) {
    const difference = Math.abs(vimeoDuration - targetDuration);

    if (difference < minDifference) {
      minDifference = difference;
      nearestDuration = targetDuration;
    }
  }

  return nearestDuration;
};
