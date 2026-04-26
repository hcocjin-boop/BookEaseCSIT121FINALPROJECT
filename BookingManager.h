#ifndef BOOKINGMANAGER_H
#define BOOKINGMANAGER_H

#include "Customer.h"
#include "Reservation.h"
#include "WalkIn.h"
#include <vector>
#include <string>

const std::string RESERVATIONS_FILE = "reservations.txt";
const std::string CUSTOMERS_FILE    = "customers.txt";

class BookingManager {
private:
    std::vector<Customer> m_customers;
    std::vector<Booking*> m_bookings;  // [Module 7: Polymorphism] base pointers
    int* m_nextBookingId;              // [Module 6: Dynamic memory]
    int* m_nextCustomerId;

    int  findCustomerIndexById(int id)  const;
    int  findBookingIndexById(int id)   const;
    bool isSlotAvailable(const std::string& date,
                         int hour, int minute,
                         int durationMins,
                         int excludeId = -1) const;
public:
    BookingManager();
    ~BookingManager();

    void loadData();
    void saveData() const;

    void addCustomer();
    void viewAllCustomers() const;

    void makeReservation();
    void addWalkIn();
    void viewAllBookings()    const;
    void viewBookingsByDate() const;
    void cancelBooking();
    void viewAvailableSlots() const;

    void printHeader(const std::string& title) const;
    void printSeparator() const;

    // Headless API Methods
    void printCustomersJSON() const;
    void printBookingsJSON() const;
    bool addCustomerAPI(const std::string& name, const std::string& phone, const std::string& email);
    bool addWalkInAPI(int custId, const std::string& date, int hour, int minute, const std::string& service, const std::string& staff);
    bool makeReservationAPI(int custId, const std::string& date, int hour, int minute, int duration, const std::string& service, const std::string& notes);
    bool cancelBookingAPI(int id);
};

#endif
