#include "Booking.h"
#include <iostream>
#include <iomanip>
#include <sstream>

Booking::Booking(int bookingId, int custId,
                 const std::string& custName,
                 const std::string& date,
                 int hour, int minute,
                 const std::string& service)
    : m_bookingId(bookingId), m_customerId(custId),
      m_customerName(custName), m_date(date),
      m_hour(hour), m_minute(minute),
      m_service(service), m_isCancelled(false) {}

int         Booking::getBookingId()    const { return m_bookingId;    }
int         Booking::getCustomerId()   const { return m_customerId;   }
std::string Booking::getCustomerName() const { return m_customerName; }
std::string Booking::getDate()         const { return m_date;         }
int         Booking::getHour()         const { return m_hour;         }
int         Booking::getMinute()       const { return m_minute;       }
std::string Booking::getService()      const { return m_service;      }
bool        Booking::getIsCancelled()  const { return m_isCancelled;  }

void Booking::setBookingId(int id)   { m_bookingId   = id; }
void Booking::setIsCancelled(bool c) { m_isCancelled = c;  }

std::string Booking::getTimeString() const {
    int displayHour = (m_hour > 12) ? m_hour - 12 : m_hour;
    if (displayHour == 0) displayHour = 12;
    std::string ampm = (m_hour < 12) ? "AM" : "PM";
    std::ostringstream oss;
    oss << std::setfill('0') << std::setw(2) << displayHour
        << ":" << std::setw(2) << m_minute << " " << ampm;
    return oss.str();
}
