#ifndef RESERVATION_H
#define RESERVATION_H
#include "Booking.h"

// [Module 7: Inheritance] Reservation IS-A Booking
class Reservation : public Booking {
private:
    int         m_duration;
    std::string m_notes;
public:
    Reservation();
    Reservation(int resId, int custId,
                const std::string& custName,
                const std::string& date,
                int hour, int minute,
                int duration,
                const std::string& service,
                const std::string& notes);

    int         getDuration() const;
    std::string getNotes()    const;
    void        setDuration(int duration);
    void        setNotes(const std::string& notes);

    // [Module 7: Polymorphism] Overrides
    void        display()          const override;
    bool        isValid()          const override;
    std::string getBookingType()   const override;
    std::string toFileString()     const override;
};

#endif
