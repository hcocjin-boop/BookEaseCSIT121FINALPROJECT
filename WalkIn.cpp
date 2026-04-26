#include "WalkIn.h"
#include <iostream>
#include <sstream>

WalkIn::WalkIn()
    : Booking(0, 0, "", "", 10, 0, ""), m_staffAssigned("Unassigned") {}

WalkIn::WalkIn(int wid, int custId,
               const std::string& custName,
               const std::string& date,
               int hour, int minute,
               const std::string& service,
               const std::string& staffAssigned)
    : Booking(wid, custId, custName, date, hour, minute, service),
      m_staffAssigned(staffAssigned) {}

std::string WalkIn::getStaffAssigned()               const { return m_staffAssigned; }
void        WalkIn::setStaffAssigned(const std::string& s) { m_staffAssigned = s;    }

bool WalkIn::isValid() const {
    int startMins = m_hour * 60 + m_minute;
    int endMins   = startMins + 30;
    if (startMins < OPEN_HOUR * 60)  return false;
    if (endMins   > CLOSE_HOUR * 60) return false;
    if (m_hour < OPEN_HOUR || m_hour >= CLOSE_HOUR) return false;
    return true;
}

std::string WalkIn::getBookingType() const { return "WALK-IN"; }

std::string WalkIn::toFileString() const {
    std::ostringstream oss;
    oss << "WALKIN|" << m_bookingId << "|" << m_customerId << "|"
        << m_customerName << "|" << m_date << "|" << m_hour << "|"
        << m_minute << "|" << m_service << "|" << m_staffAssigned << "|"
        << (m_isCancelled ? 1 : 0);
    return oss.str();
}

void WalkIn::display() const {
    std::string status = m_isCancelled ? "[CANCELLED]" : "[ACTIVE]   ";
    std::cout << "  Type    : " << getBookingType() << " (30 min)\n"
              << "  Res ID  : " << m_bookingId       << "\n"
              << "  Status  : " << status             << "\n"
              << "  Customer: " << m_customerName << " (ID:" << m_customerId << ")\n"
              << "  Date    : " << m_date             << "\n"
              << "  Time    : " << getTimeString()    << "\n"
              << "  Service : " << m_service           << "\n"
              << "  Staff   : " << m_staffAssigned     << "\n";
}
