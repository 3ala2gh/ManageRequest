export const formatTimelineDate = (value: string) => {
    const date = new Date(value);
    return `${date.toLocaleDateString('en-US')} at ${date.toLocaleTimeString(
        'en-US',
        {
            hour: '2-digit',
            minute: '2-digit',
        },
    )}`;
};

export const formatRoleName = (value: string) => {
    return value
        .replace(/_/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());
};
