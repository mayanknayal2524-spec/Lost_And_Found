if (!localStorage.getItem("token")) {
    alert("Please login before reporting an item.");
    window.location.href = "login.html";
} 
const reportForm = document.getElementById("report-form");
const imageInput = document.getElementById("item-image");
const previewImage = document.getElementById("preview-image");
const previewBox = document.getElementById("image-preview");
const removeImageButton = document.getElementById("remove-image");
const formMessage = document.getElementById("form-message");

let previewUrl = null;

// Image preview
imageInput?.addEventListener("change", () => {
  const file = imageInput.files?.[0];

  clearMessage();

  if (!file) {
    clearPreview();
    return;
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    imageInput.value = "";
    clearPreview();
    showMessage("Please select a PNG, JPEG or WebP image.", true);
    return;
  }

  if (file.size > 1024 * 1024) {
    imageInput.value = "";
    clearPreview();
    showMessage("Images must be smaller than 1 MB.", true);
    return;
  }

  clearPreview();

  previewUrl = URL.createObjectURL(file);
  previewImage.src = previewUrl;
  previewBox.hidden = false;
});

// Remove selected image
removeImageButton?.addEventListener("click", () => {
  imageInput.value = "";
  clearPreview();
});

// Submit report
reportForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  clearErrors();
  clearMessage();

  const type = reportForm.querySelector('input[name="type"]:checked')?.value;
  const itemName = document.getElementById("item-name").value.trim();
  const category = document.getElementById("category").value;
  const location = document.getElementById("location").value.trim();
  const date = document.getElementById("date").value;
  const time = document.getElementById("time").value;
  const description = document.getElementById("description").value.trim();
  const contactName = document.getElementById("contactName").value.trim();
  const phoneNumber = document.getElementById("phoneNumber").value.trim();

  const errors = {};

  if (!type) errors.type = "Please select Lost or Found.";
  if (!itemName) errors.itemName = "Enter the item name.";
  if (!category) errors.category = "Select a category.";
  if (!location) errors.location = "Enter the location.";
  if (!date) errors.date = "Select a date.";
  if (!description) errors.description = "Add a short description.";
  if (!contactName) errors.contactName = "Enter your contact name.";
  if (!phoneNumber) {
    errors.phoneNumber = "Enter your phone number.";
  } else if (!/^\+?[0-9]{10,15}$/.test(phoneNumber)) {
    errors.phoneNumber = "Enter a valid phone number (10–15 digits).";
  }

  if (Object.keys(errors).length) {
    Object.entries(errors).forEach(([field, message]) => {
      const target = document.querySelector(`[data-error="${field}"]`);
      if (target) target.textContent = message;
    });

    showMessage("Please fix the highlighted fields.", true);

    reportForm.querySelector(".error:not(:empty)")?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

    return;
  }

  // Prepare report data and image
  const formData = new FormData();

  formData.append("reportType", type);
  formData.append("itemName", itemName);
  formData.append("category", category);
  formData.append("location", location);
  formData.append("incidentDate", date);
  formData.append("incidentTime", time || "");
  formData.append("description", description);
  formData.append("contactName", contactName);
  formData.append("phoneNumber", phoneNumber);

  // Add image if selected
  const file = imageInput.files[0];

  if (file) {
    formData.append("image", file);
  }

  try {
    showMessage("Saving your report...", false);

    const response = await fetch("https://findit-backend-9ta9.onrender.com/api/reports", {
      method: "POST",
      headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`
      },
      body: formData
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to save report.");
    }

    showMessage("Your report has been saved successfully!", false);

    reportForm.reset();
    clearPreview();

  } catch (error) {
    console.error("Error:", error);

    showMessage(
      error.message === "Failed to fetch"
        ? "Cannot connect to the backend. Make sure the server is running."
        : error.message,
      true
    );
  }
});

// Clear validation errors
function clearErrors() {
  document.querySelectorAll("[data-error]").forEach(node => {
    node.textContent = "";
  });
}

// Clear message
function clearMessage() {
  formMessage.textContent = "";
  formMessage.classList.remove("error-message", "success-message");
}

// Show message
function showMessage(message, isError) {
  formMessage.textContent = message;
  formMessage.classList.toggle("error-message", isError);
  formMessage.classList.toggle("success-message", !isError);
}

// Clear image preview
function clearPreview() {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }

  previewUrl = null;
  previewImage.removeAttribute("src");
  previewBox.hidden = true;
}
