/** Only the first undetermined permission state may trigger the OS prompt.
 * A declined permission is respected; later changes are made in device settings.
 */
export function shouldAskNotificationPermission(
  status: string, canAskAgain: boolean, previouslyAsked: boolean,
): boolean {
  return status === "undetermined" && canAskAgain && !previouslyAsked;
}
