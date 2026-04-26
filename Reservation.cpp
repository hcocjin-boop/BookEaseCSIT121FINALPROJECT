#include "Reservation.h"
#include <iostream>
#include <sstream>
#include <iomanip>

Reservation::Reservation()
    : Booking(0, 0, "", "", 10, 0, ""), m_duration(60), m_notes("") {}

Reservation::Reservation(int resId, int custId,
                         const std::string& custName,
                         const std::string& date,
                         int hour, int minute,
                         int duration,
                         const std::string& service,
                         const std::string& notes)
    : Booking(resId, custId, custName, date, hour, minute, service),
      m_duration(duration), m_notes(notes) {}

int         Reservation::getDuration() const { return m_duration; }
std::string Reservation::getNotes()    const { return m_notes;    }
void Reservation::setDuration(int d)              { m_duration = d; }
void Reservation::setNotes(const std::string& n)  { m_notes    = n; }

bool Reservation::isValid() const {
    int startMins = m_hour * 60 + m_minute;
    int endMins   = startMins + m_duration;
    if (startMins < OPEN_HOUR * 60)  return false;
    if (endMins   > CLOSE_HOUR * 60) return false;
    if (m_hour < OPEN_HOUR || m_hour >= CLOSE_HOUR) return false;
    return true;
}

std::string Reservation::getBookingType() const { return "RESERVATION"; }

std::string Reservation::toFileString() const {
    std::ostringstream oss;
    oss << "RESERVATION|" << m_bookingId << "|" << m_customerId << "|"
        << m_customerName << "|" << m_date << "|" << m_hour << "|"
        << m_minute << "|" << m_duration << "|" << m_service << "|"
        << m_notes << "|" << (m_isCancelled ? 1 : 0);
    return oss.str();
}

void Reservation::display() const {
    std::string status = m_isCancelled ? "[CANCELLED]" : "[ACTIVE]   ";
    std::cout << "  Type    : " << getBookingType() << "\n"
              << "  Res ID  : " << m_bookingId       << "\n"
              << "  Status  : " << status             << "\n"
              << "  Customer: " << m_customerName << " (ID:" << m_customerId << ")\n"
              << "  Date    : " << m_date             << "\n"
              << "  Time    : " << getTimeString() << "  (Duration: " << m_duration << " min)\n"
              << "  Service : " << m_service           << "\n"
              << "  Notes   : " << m_notes             << "\n";
}
