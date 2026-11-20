/**
 * Sentinel for "no fitting photo": screens render the calm NSH teal card
 * (grad-calm + the activity's icon) instead of an unrelated picture.
 */
export const CALM_CARD = "";
export const isCalmCard = (src: string | undefined | null): boolean => !src;
