(() => {
  'use strict'

  // Get all forms that need validation
  const forms = document.querySelectorAll('.needs-validation')

  // Loop over each and prevent submission if invalid
  Array.from(forms).forEach(form => {
    form.addEventListener('submit', event => {
      if (!form.checkValidity()) {
        event.preventDefault()
        event.stopPropagation()
      }

      form.classList.add('was-validated')
    }, false)
  })
})()
