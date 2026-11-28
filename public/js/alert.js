/* eslint-disable */
//hide alert
export const hideAlert = () => {
  const el = document.querySelector('.alert');
  if (el) {
    // move one level up to the parent and remove the child
    el.parentElement.removeChild(el);
  }
};
// type is success or error
export const showAlert = (type, msg) => {
  hideAlert();
  const markup = `<div class="alert alert--${type}">${msg}</div>`;

  //afterbegin => in the body but in the beginning
  document.querySelector('body').insertAdjacentHTML('afterbegin', markup);

  window.setTimeout(hideAlert, 5000);
};
