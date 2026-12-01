const reportForm = document.getElementById("report-form");
const imageInput = document.getElementById("item-image");
const previewBox = document.getElementById("image-preview");
const previewImage = document.getElementById("preview-image");
const removeImageButton = document.getElementById("remove-image");
const formMessage = document.getElementById("form-message");

let previewUrl = null;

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
  if (file.size > 5 * 1024 * 1024) {
    imageInput.value = "";
    clearPreview();
    showMessage("Image must be smaller than 5 MB.", true);
    return;
  }
  clearPreview();
  previewUrl = URL.createObjectURL(file);
  previewImage.src = previewUrl;
  previewBox.hidden = false;
});

removeImageButton?.addEventListener("click", () => {
  imageInput.value = "";
  clearPreview();
});

reportForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors();
  clearMessage();

  const type = reportForm.querySelector('input[name="type"]:checked')?.value;
  const itemName = document.getElementById("item-name").value.trim();
  const category = document.getElementById("category").value;
  const location = document.getElementById("location").value.trim();
  const date = document.getElementById("date").value;
  const description = document.getElementById("description").value.trim();

  const errors = {};
  if (!type) errors.type = "Please select Lost or Found.";
  if (!itemName) errors.itemName = "Enter the item name.";
  if (!category) errors.category = "Select a category.";
  if (!location) errors.location = "Enter the location.";
  if (!date) errors.date = "Select a date.";
  if (!description) errors.description = "Add a short description.";

  if (Object.keys(errors).length) {
    Object.entries(errors).forEach(([field, message]) => {
      const target = document.querySelector(`[data-error="${field}"]`);
      if (target) target.textContent = message;
    });
    showMessage("Please fix the highlighted fields.", true);
    reportForm.querySelector(".error:not(:empty)")?.scrollIntoView({behavior:"smooth",block:"center"});
    return;
  }

  const summary = [
    "Preview validated (not saved):",
    `Type: ${type.toUpperCase()}`,
    `Item: ${itemName}`,
    `Category: ${category}`,
    `Location: ${location}`,
    `Date: ${date}`,
    `Time: ${document.getElementById("time").value || "Not provided"}`,
    `Description: ${description}`,
    `Photo: ${imageInput.files?.[0]?.name || "Not provided"}`
  ].join("\n");
  showMessage(summary, false);
});

function clearErrors() {
  document.querySelectorAll("[data-error]").forEach((node) => node.textContent = "");
}
function clearMessage() {
  formMessage.textContent = "";
  formMessage.classList.remove("error-message", "success-message");
}
function showMessage(message, isError) {
  formMessage.textContent = message;
  formMessage.classList.toggle("error-message", isError);
  formMessage.classList.toggle("success-message", !isError);
}
function clearPreview() {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  previewImage.removeAttribute("src");
  previewBox.hidden = true;
}
