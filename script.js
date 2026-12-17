
document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("auth-modal");
  const closeButton = document.getElementById("modal-close");
  const authForm = document.getElementById("auth-form");

  const modalTitle = document.getElementById("modal-title");
  const authSubmit = document.getElementById("auth-submit");
  const authMessage = document.getElementById("auth-message");

  const registrationFields = document.getElementById("registration-fields");
  const roleSelect = document.getElementById("account-role");

  const nameField = document.getElementById("name-field");
  const nameInput = document.getElementById("display-name");

  const organizationField = document.getElementById("organization-field");
  const organizationInput = document.getElementById("organization-id");

  const ownerCodeField = document.getElementById("owner-code-field");
  const ownerCodeInput = document.getElementById("owner-code");

  const roleDescription = document.getElementById("role-description");
  const passwordInput = document.getElementById("password");

  const tabs = document.querySelectorAll(".auth-tab");
  const openButtons = document.querySelectorAll("[data-auth]");

  let currentMode = "signup";
  let lastFocusedElement = null;

  const roleDescriptions = {
    player: "Створіть акаунт та реєструйтеся на турніри.",
    judge: "Подайте заявку судді. Власник організації має її підтвердити.",
    owner: "Акаунт власника дає змогу створювати та керувати турнірами."
  };

  function showMessage(message, type = "") {
    authMessage.textContent = message;
    authMessage.className = type;
  }

  function setMode(mode) {
    currentMode = mode;

    const isSignup = mode === "signup";

    registrationFields.hidden = !isSignup;

    modalTitle.textContent = isSignup ? "Реєстрація" : "Вхід";
    authSubmit.textContent = isSignup ? "Створити акаунт" : "Увійти";

    passwordInput.autocomplete = isSignup
      ? "new-password"
      : "current-password";

    tabs.forEach(tab => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-pressed", String(active));
    });

    showMessage("");

    updateRoleFields();
  }

  function updateRoleFields() {
    const role = roleSelect.value;

    const isJudge = role === "judge";
    const isOwner = role === "owner";

    organizationField.hidden = !isJudge;
    ownerCodeField.hidden = !isOwner;

    roleDescription.textContent = roleDescriptions[role];

    nameInput.required = true;
    organizationInput.required = isJudge;
    ownerCodeInput.required = isOwner;
  }

  function openModal(mode = "signup") {
    lastFocusedElement = document.activeElement;

    setMode(mode);

    modal.hidden = false;
    document.body.classList.add("modal-open");

    setTimeout(() => {
      const firstInput = mode === "signup"
        ? roleSelect
        : document.getElementById("email");

      firstInput.focus();
    }, 50);
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove("modal-open");

    authForm.reset();
    setMode("signup");
    showMessage("");

    if (lastFocusedElement) {
      lastFocusedElement.focus();
    }
  }

  openButtons.forEach(button => {
    button.addEventListener("click", () => {
      openModal(button.dataset.auth);
    });
  });

  closeButton.addEventListener("click", closeModal);

  modal.addEventListener("click", event => {
    if (event.target === modal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !modal.hidden) {
      closeModal();
    }
  });

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      setMode(tab.dataset.mode);
    });
  });

  roleSelect.addEventListener("change", updateRoleFields);

  authForm.addEventListener("submit", event => {
    event.preventDefault();
    showMessage("");

    const email = document.getElementById("email").value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
      showMessage("Заповніть електронну пошту та пароль.", "error");
      return;
    }

    if (password.length < 6) {
      showMessage("Пароль має містити щонайменше 6 символів.", "error");
      return;
    }

    if (currentMode === "signup") {
      const name = nameInput.value.trim();
      const role = roleSelect.value;

      if (!name) {
        showMessage("Вкажіть ім'я або назву організації.", "error");
        nameInput.focus();
        return;
      }

      if (role === "judge" && !organizationInput.value.trim()) {
        showMessage("Введіть код організації.", "error");
        organizationInput.focus();
        return;
      }

      if (role === "owner" && !ownerCodeInput.value.trim()) {
        showMessage("Введіть персональний код власника.", "error");
        ownerCodeInput.focus();
        return;
      }

      showMessage(
        "Форма заповнена. Для реєстрації потрібно підключити Firebase.",
        "success"
      );

    } else {
      showMessage(
        "Форма заповнена. Для входу потрібно підключити Firebase.",
        "success"
      );
    }
  });

  updateRoleFields();
});
