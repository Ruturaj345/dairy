export function createUTCDate(hours: number | undefined, minutes: number | undefined) {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1; 
    const day = now.getDate();
    
    return new Date(Date.UTC(year, month - 1, day, hours, minutes, 0));
};