import { getStoredLanguage, translate } from "../i18n/translations";

export const getErrorMessage = (error, fallbackMessage) => {
  if (error?.code) {
    const localizedMessage = translate(getStoredLanguage(), `error.${error.code}`);
    if (localizedMessage !== `error.${error.code}`) return localizedMessage;
  }

  return error instanceof Error && error.message ? error.message : fallbackMessage;
};
