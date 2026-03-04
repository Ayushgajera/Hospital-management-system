export function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export function validatePassword(password) {
  return password && password.length >= 6
}

export function validatePhone(phone) {
  if (!phone) return true
  return /^[0-9]{10,15}$/.test(phone)
}

export function validateRequired(value, label) {
  if (!value || (typeof value === 'string' && !value.trim())) {
    return `${label} is required`
  }
  return null
}

export function getFormError(errors) {
  return Object.values(errors).find((e) => e !== null) || null
}
