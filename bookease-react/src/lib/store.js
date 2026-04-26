// ─────────────────────────────────────────────────────────────
//  lib/store.js  —  localStorage-backed state management
//  Mirrors the C++ customers.txt + reservations.txt persistence
// ─────────────────────────────────────────────────────────────

const CUSTOMERS_KEY  = 'bookease_customers'
const BOOKINGS_KEY   = 'bookease_bookings'
const CUST_ID_KEY    = 'bookease_next_cust_id'
const BOOK_ID_KEY    = 'bookease_next_book_id'

// ── Customers ─────────────────────────────────────────────────
export function getCustomers() {
  try { return JSON.parse(localStorage.getItem(CUSTOMERS_KEY) || '[]') }
  catch { return [] }
}

export function saveCustomers(customers) {
  localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers))
}

export function addCustomer({ name, phone, email }) {
  const customers = getCustomers()
  let nextId = parseInt(localStorage.getItem(CUST_ID_KEY) || '1', 10)
  const newCustomer = { id: nextId, name: name.trim(), phone: phone.trim(), email: email.trim() }
  customers.push(newCustomer)
  saveCustomers(customers)
  localStorage.setItem(CUST_ID_KEY, String(nextId + 1))
  return newCustomer
}

export function findCustomerById(id) {
  return getCustomers().find(c => c.id === id) || null
}

// ── Bookings ──────────────────────────────────────────────────
export function getBookings() {
  try { return JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '[]') }
  catch { return [] }
}

export function saveBookings(bookings) {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings))
}

export function addBooking(booking) {
  const bookings = getBookings()
  let nextId = parseInt(localStorage.getItem(BOOK_ID_KEY) || '1', 10)
  const newBooking = { ...booking, id: nextId, isCancelled: false, createdAt: new Date().toISOString() }
  bookings.push(newBooking)
  saveBookings(bookings)
  localStorage.setItem(BOOK_ID_KEY, String(nextId + 1))
  return newBooking
}

export function cancelBooking(id) {
  const bookings = getBookings()
  const idx = bookings.findIndex(b => b.id === id)
  if (idx === -1) return false
  bookings[idx].isCancelled = true
  saveBookings(bookings)
  return true
}

export function getBookingsByDate(date) {
  return getBookings().filter(b => b.date === date)
}

export function clearAllData() {
  localStorage.removeItem(CUSTOMERS_KEY)
  localStorage.removeItem(BOOKINGS_KEY)
  localStorage.removeItem(CUST_ID_KEY)
  localStorage.removeItem(BOOK_ID_KEY)
}

// ── Stats ─────────────────────────────────────────────────────
export function getStats() {
  const customers = getCustomers()
  const bookings  = getBookings()
  const today     = new Date().toISOString().split('T')[0]
  const todayBookings = bookings.filter(b => b.date === today && !b.isCancelled)
  const activeBookings = bookings.filter(b => !b.isCancelled)
  const reservations   = activeBookings.filter(b => b.type === 'RESERVATION')
  const walkIns        = activeBookings.filter(b => b.type === 'WALKIN')
  return { totalCustomers: customers.length, totalBookings: bookings.length, todayBookings: todayBookings.length, activeBookings: activeBookings.length, reservations: reservations.length, walkIns: walkIns.length }
}
