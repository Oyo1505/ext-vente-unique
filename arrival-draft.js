// Brouillon d'arrivée : état du popup et règles associées, indépendants du DOM.
// storage : { loadDraft, saveDraft, removeDraft, loadRecipients, saveRecipients }
function createArrivalDraft({ config, storage, randomIndex = cryptoRandomIndex }) {
  const SYMBOLS = "!@#$%&*-_=+?";
  // Sans I, O, l, 0 ni 1, trop faciles à confondre
  const UPPERCASE = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const LOWERCASE = "abcdefghijkmnopqrstuvwxyz";
  const DIGITS = "23456789";
  let state = emptyState();

  function emptyState() {
    return {
      firstName: "",
      lastName: "",
      login: "",
      loginEdited: false,
      googleDomain: config.domains.google,
      modelAccount: "",
      // Date d'arrivée au format ISO (AAAA-MM-JJ), vide si inconnue
      arrivalDate: "",
      recipients: "",
      windowsPassword: generatePassword(),
      googlePassword: generatePassword()
    };
  }

  function normalize(value) {
    const stripped = config.login.stripAccents
      ? value.normalize("NFD").replace(/[̀-ͯ]/g, "")
      : value;
    return config.login.lowercase ? stripped.toLowerCase() : stripped;
  }

  function suggestedLogin() {
    const keep = config.login.stripAccents ? /[^A-Za-z0-9]/g : /[^\p{L}\p{N}]/gu;
    const firstName = normalize(state.firstName.trim()).replace(keep, "");
    const lastName = normalize(state.lastName.trim()).replace(keep, "");
    return firstName && lastName ? `${firstName[0]}${config.login.separator}${lastName}` : "";
  }

  // Surtout des minuscules, avec 1 à maxUppercase majuscules et 1 à maxDigits chiffres, mélangés
  function generatePassword() {
    const { length, maxUppercase, maxDigits, symbols } = config.password;
    const characters = [
      ...randomCharacters(UPPERCASE, 1 + randomIndex(maxUppercase)),
      ...randomCharacters(DIGITS, 1 + randomIndex(maxDigits)),
      ...randomCharacters(SYMBOLS, symbols ? 1 : 0)
    ];
    characters.push(...randomCharacters(LOWERCASE, length - characters.length));

    for (let index = characters.length - 1; index > 0; index -= 1) {
      const swapIndex = randomIndex(index + 1);
      [characters[index], characters[swapIndex]] = [characters[swapIndex], characters[index]];
    }

    return characters.join("");
  }

  function randomCharacters(alphabet, count) {
    return Array.from({ length: count }, () => randomCharacter(alphabet));
  }

  function randomCharacter(alphabet) {
    return alphabet[randomIndex(alphabet.length)];
  }

  function parseRecipients() {
    return state.recipients
      .split(/[,;\s]+/)
      .map(value => value.trim().toLowerCase())
      .filter(value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));
  }

  function update(changes) {
    state = { ...state, ...changes };
    if (!state.loginEdited) state.login = suggestedLogin();
    storage.saveDraft({ ...state });
    return snapshot();
  }

  function snapshot() {
    return { ...state };
  }

  return {
    snapshot,

    async restore() {
      const draft = await storage.loadDraft();
      const remembered = await storage.loadRecipients(config.email.recipients);
      state = { ...emptyState(), recipients: remembered.join(", "), ...draft };
      // Un brouillon partiel ne doit jamais laisser un mot de passe vide
      if (!state.windowsPassword) state.windowsPassword = generatePassword();
      if (!state.googlePassword) state.googlePassword = generatePassword();
      if (!config.domains.googleChoices.includes(state.googleDomain)) state.googleDomain = config.domains.google;
      storage.saveDraft({ ...state });
      return snapshot();
    },

    // field : firstName | lastName | modelAccount | arrivalDate | googleDomain | recipients
    setField(field, value) {
      return update({ [field]: value });
    },

    editLogin(login) {
      return update({ login, loginEdited: true });
    },

    applyPageInfo({ firstName, lastName, modelAccount, arrivalDate = "", recipientEmails }) {
      const isNewPerson = firstName !== state.firstName || lastName !== state.lastName;
      return update({
        firstName,
        lastName,
        modelAccount,
        // Une nouvelle personne sans date sur la page n'hérite pas de celle de l'arrivée précédente
        arrivalDate: arrivalDate || (isNewPerson ? "" : state.arrivalDate),
        loginEdited: false,
        ...(recipientEmails.length && { recipients: recipientEmails.join(", ") }),
        ...(isNewPerson && { windowsPassword: generatePassword(), googlePassword: generatePassword() })
      });
    },

    // key : windows | google
    regenerate(key) {
      return update({ [`${key}Password`]: generatePassword() });
    },

    clear() {
      storage.saveRecipients([]);
      state = emptyState();
      storage.saveDraft({ ...state });
      return snapshot();
    },

    // Adresse Google du nouvel arrivant, ou "" si l'identifiant manque
    googleEmail() {
      const login = state.login.trim();
      return login ? `${login}@${state.googleDomain}`.toLowerCase() : "";
    },

    // Identité prête pour remplir un formulaire, ou null si incomplète
    identity() {
      const firstName = state.firstName.trim();
      const lastName = state.lastName.trim();
      const login = state.login.trim();
      return firstName && lastName && login
        ? { firstName, lastName, login, googleDomain: state.googleDomain, email: this.googleEmail() }
        : null;
    },

    // Termine l'arrivée : mémorise les destinataires saisis, oublie le brouillon et renvoie le contenu du mail.
    // Le nouvel arrivant est toujours ajouté aux destinataires du mail, sans être mémorisé.
    // Renvoie null si l'identité manque.
    async complete() {
      const identity = this.identity();
      if (!identity) return null;
      const recipients = parseRecipients();
      await storage.saveRecipients(recipients);
      // Arrivée terminée : on oublie le brouillon pour ne pas réutiliser les mots de passe
      await storage.removeDraft();
      return {
        ...identity,
        modelAccount: state.modelAccount.trim(),
        recipients: [...new Set([...recipients, identity.email])],
        windowsPassword: state.windowsPassword,
        googlePassword: state.googlePassword
      };
    }
  };
}

function cryptoRandomIndex(maximum) {
  const range = 0x100000000 - (0x100000000 % maximum);
  const values = new Uint32Array(1);
  do {
    crypto.getRandomValues(values);
  } while (values[0] >= range);
  return values[0] % maximum;
}

globalThis.createArrivalDraft = createArrivalDraft;
if (typeof module !== "undefined") module.exports = { createArrivalDraft };
