import { useState } from "react";

import { useInstall } from "./install-context";

export function useInstallPrompt() {
  const install = useInstall();
  const [showIosSteps, setShowIosSteps] = useState(false);
  const iosManual = install.isIOS && !install.canPrompt;

  const close = () => {
    setShowIosSteps(false);
    if (install.isInstalled) install.closeDialog();
    else install.dismissAutoInvite();
  };

  return { ...install, showIosSteps, setShowIosSteps, iosManual, close };
}
