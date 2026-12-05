interface InstallAvailability {
  ready: boolean;
  isInstalled: boolean;
  canPrompt: boolean;
  isIOS: boolean;
}

export function canOfferInstall({ ready, isInstalled, canPrompt, isIOS }: InstallAvailability) {
  return ready && !isInstalled && (canPrompt || isIOS);
}
