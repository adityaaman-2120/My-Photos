// Utility functions for photo operations
export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
};

export const getImageDimensions = (width: number, height: number) => {
  return { width, height, aspect: width / height };
};
