// ============================================================
//  Booking.h  —  Abstract Base Class for all booking types
//  [Module 7: OOP] Inheritance & Polymorphism — base class
// ============================================================
#ifndef BOOKING_H
#define BOOKING_H

#include <string>

const int OPEN_HOUR  = 10;
const int CLOSE_HOUR = 22;

class Booking {
protected:
    int         m_bookingId;
    int         m_customerId;
    std::string m_customerName;
    std::string m_date;
    int         m_hour;
    int         m_minute;
    std::string m_service;
    bool        m_isCancelled;

public:
    Booking(int bookingId, int custId,
            const std::string& custName,
            const std::string& date,
            int hour, int minute,
            const std::string& service);

    virtual ~Booking() {}

    int         getBookingId()    const;
    int         getCustomerId()   const;
    std::string getCustomerName() const;
    std::string getDate()         const;
    int         getHour()         const;
    int         getMinute()       const;
    std::string getService()      const;
    bool        getIsCancelled()  const;

    void setBookingId(int id);
    void setIsCancelled(bool cancelled);

    std::string getTimeString() const;

    virtual void        display()          const = 0;
    virtual bool        isValid()          const = 0;
    virtual std::string getBookingType()   const = 0;
    virtual std::string toFileString()     const = 0;
};

#endif
