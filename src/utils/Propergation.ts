export const stopPropagate = (callback: () => void) => {
    return (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      callback();
    };
  };