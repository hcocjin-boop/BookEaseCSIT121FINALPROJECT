#ifndef WALKIN_H
#define WALKIN_H
#include "Booking.h"

// [Module 7: Inheritance] WalkIn IS-A Booking (second derived class)
class WalkIn : public Booking {
private:
    std::string m_staffAssigned;
public:
    WalkIn();
    WalkIn(int wid, int custId,
           const std::string& custName,
           const std::string& date,
           int hour, int minute,
           const std::string& service,
           const std::string& staffAssigned);

    std::string getStaffAssigned() const;
    void        setStaffAssigned(const std::string& staff);

    // [Module 7: Polymorphism] Overrides
    void        display()          const override;
    bool        isValid()          const override;
    std::string getBookingType()   const override;
    std::string toFileString()     const override;
};

#endif
