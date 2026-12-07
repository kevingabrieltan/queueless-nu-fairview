
const appointmentForm = document.getElementById("appointmentForm");
const officeSelect = document.getElementById("office");
const serviceSelect = document.getElementById("service");
const dateInput = document.getElementById("date");
const concernInput = document.getElementById("concern");

const formErrorSummary = document.getElementById("formErrorSummary");
const confirmationSection = document.getElementById("confirmation");
const confirmationDetails = document.getElementById("confirmationDetails");
const requestSection = document.getElementById("requestSection");

const submitButton = document.getElementById("submitButton");
const resetButton = document.getElementById("resetButton");
const buttonText = document.getElementById("buttonText");
const charCount = document.getElementById("charCount");

const servicesByOffice = {
    "Registrar": [
        "Certificate of Enrollment",
        "Transcript of Records",
        "Good Moral Certificate",
        "Academic Records Inquiry"
    ],
    "Cashier": [
        "Tuition Fee Inquiry",
        "Payment Verification",
        "Statement of Account",
        "Refund Inquiry"
    ],
    "Admissions": [
        "Enrollment Inquiry",
        "Admission Requirements",
        "Application Status"
    ],
    "Student Affairs": [
        "Student Concern",
        "Student Organization Inquiry",
        "Student Assistance"
    ],
    "IT Support": [
        "Student Portal Assistance",
        "Account Access Issue",
        "Wi-Fi Connectivity",
        "Technical Support"
    ]
};

// Return today's date in local time.
const getLocalDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// Prevent users from choosing a past date.
const setMinimumDate = () => {
    dateInput.min = getLocalDateString();
};

setMinimumDate();

// Populate services whenever an office is selected.
officeSelect.addEventListener("change", () => {
    const selectedOffice = officeSelect.value;
    const availableServices = servicesByOffice[selectedOffice] || [];

    serviceSelect.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = selectedOffice
        ? "Choose a service"
        : "Select an office first";

    serviceSelect.appendChild(defaultOption);

    availableServices.forEach(service => {
        const option = document.createElement("option");
        option.value = service;
        option.textContent = service;
        serviceSelect.appendChild(option);
    });

    serviceSelect.disabled = availableServices.length === 0;

    clearError("office");
    clearError("service");
});

// Update the additional notes character count.
concernInput.addEventListener("input", () => {
    charCount.textContent = concernInput.value.length;
});

// Display an error below a field.
const showError = (fieldId, message) => {
    const field = document.getElementById(fieldId);
    const fieldContainer = field.closest(".field");
    const errorElement = document.getElementById(`${fieldId}Error`);

    fieldContainer.classList.add("has-error");
    field.setAttribute("aria-invalid", "true");
    errorElement.textContent = message;
};

// Clear an individual field error.
const clearError = (fieldId) => {
    const field = document.getElementById(fieldId);
    const fieldContainer = field.closest(".field");
    const errorElement = document.getElementById(`${fieldId}Error`);

    fieldContainer.classList.remove("has-error");
    field.removeAttribute("aria-invalid");
    errorElement.textContent = "";
};

// Clear errors while the user edits a field.
const fieldIds = [
    "lastName",
    "firstName",
    "middleInitial",
    "studentNumber",
    "email",
    "office",
    "service",
    "date",
    "time"
];

fieldIds.forEach(id => {
    const field = document.getElementById(id);

    field.addEventListener("input", () => clearError(id));
    field.addEventListener("change", () => clearError(id));
});

// Validate all submitted information.
const validateForm = (values) => {
    let isValid = true;
    let firstInvalidField = null;

    const setInvalid = (fieldId, message) => {
        showError(fieldId, message);
        isValid = false;

        if (!firstInvalidField) {
            firstInvalidField = document.getElementById(fieldId);
        }
    };

    fieldIds.forEach(clearError);

    if (!values.lastName.trim()) {
        setInvalid("lastName", "Please enter your last name.");
    }

    if (!values.firstName.trim()) {
        setInvalid("firstName", "Please enter your first name.");
    }

    if (values.middleInitial && !/^[a-zA-Z]\.?$/.test(values.middleInitial.trim())) {
        setInvalid("middleInitial", "Enter one initial only, with an optional period.");
    }

    if (!values.studentNumber.trim()) {
        setInvalid("studentNumber", "Please enter your student number.");
    }

    if (!values.email.trim()) {
        setInvalid("email", "Please enter your school email address.");
    } else if (document.getElementById("email").validity.typeMismatch) {
        setInvalid("email", "Please enter a valid email address.");
    }

    if (!values.office) {
        setInvalid("office", "Please select an office.");
    }

    if (!values.service) {
        setInvalid("service", "Please select a service.");
    } else if (
        !servicesByOffice[values.office] ||
        !servicesByOffice[values.office].includes(values.service)
    ) {
        setInvalid("service", "Please choose a service from the selected office.");
    }

    if (!values.date) {
        setInvalid("date", "Please choose an appointment date.");
    } else if (values.date < getLocalDateString()) {
        setInvalid("date", "Appointment date cannot be in the past.");
    }

    if (!values.time) {
        setInvalid("time", "Please select a preferred time.");
    }

    return { isValid, firstInvalidField };
};

// Format date for the confirmation preview.
const formatDate = (dateValue) => {
    const [year, month, day] = dateValue.split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
};

// Add a row to the confirmation summary.
const addConfirmationRow = (label, value) => {
    if (!value) return;

    const row = document.createElement("div");
    row.className = "summary-row";

    const labelElement = document.createElement("span");
    labelElement.className = "summary-label";
    labelElement.textContent = label;

    const valueElement = document.createElement("span");
    valueElement.className = "summary-value";
    valueElement.textContent = value;

    row.append(labelElement, valueElement);
    confirmationDetails.appendChild(row);
};

// Display the completed appointment preview.
const displayConfirmation = (values) => {
    confirmationDetails.innerHTML = "";

    const fullName = [
        values.firstName.trim(),
        values.middleInitial.trim(),
        values.lastName.trim()
    ].filter(Boolean).join(" ");

    addConfirmationRow("Student name", fullName);
    addConfirmationRow("Student number", values.studentNumber);
    addConfirmationRow("School email", values.email);
    addConfirmationRow("Office", values.office);
    addConfirmationRow("Requested service", values.service);
    addConfirmationRow("Appointment date", formatDate(values.date));
    addConfirmationRow("Preferred time", values.time);
    addConfirmationRow("Additional notes", values.concern.trim() || "None provided");

    requestSection.hidden = true;
    confirmationSection.hidden = false;

    confirmationSection.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
};

// Handle form submission.
appointmentForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(appointmentForm);

    const values = {
        lastName: formData.get("lastName"),
        firstName: formData.get("firstName"),
        middleInitial: formData.get("middleInitial"),
        studentNumber: formData.get("studentNumber"),
        email: formData.get("email"),
        office: formData.get("office"),
        service: formData.get("service"),
        date: formData.get("date"),
        time: formData.get("time"),
        concern: formData.get("concern")
    };

    const validation = validateForm(values);

    if (!validation.isValid) {
        formErrorSummary.hidden = false;
        validation.firstInvalidField?.focus();
        return;
    }

    formErrorSummary.hidden = true;
    submitButton.disabled = true;
    buttonText.textContent = "Preparing preview...";

    // This is a local demonstration, not a real appointment submission.
    window.setTimeout(() => {
        displayConfirmation(values);

        submitButton.disabled = false;
        buttonText.textContent = "Review appointment";
    }, 250);
});

// Reset the form so another request can be prepared.
resetButton.addEventListener("click", () => {
    appointmentForm.reset();

    serviceSelect.innerHTML = '<option value="">Select an office first</option>';
    serviceSelect.disabled = true;

    fieldIds.forEach(clearError);

    formErrorSummary.hidden = true;
    charCount.textContent = "0";

    setMinimumDate();

    confirmationSection.hidden = true;
    requestSection.hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
});
