#include "BookingManager.h"
#include <iostream>
#include <string>
#include <limits>

void displayMainMenu();

int main(int argc, char* argv[]) {
    BookingManager manager;  // [Module 7: OOP] object creation — triggers file load

    // [New] Web API CLI Headless Mode
    if (argc > 1) {
        std::string cmd = argv[1];
        if (cmd == "--get-customers") {
            manager.printCustomersJSON();
        } else if (cmd == "--get-bookings") {
            manager.printBookingsJSON();
        } else if (cmd == "--add-customer" && argc >= 5) {
            manager.addCustomerAPI(argv[2], argv[3], argv[4]);
        } else if (cmd == "--add-reservation" && argc >= 9) {
            manager.makeReservationAPI(std::stoi(argv[2]), argv[3], std::stoi(argv[4]), std::stoi(argv[5]), std::stoi(argv[6]), argv[7], argv[8]);
        } else if (cmd == "--add-walkin" && argc >= 8) {
            manager.addWalkInAPI(std::stoi(argv[2]), argv[3], std::stoi(argv[4]), std::stoi(argv[5]), argv[6], argv[7]);
        } else if (cmd == "--cancel-booking" && argc >= 3) {
            manager.cancelBookingAPI(std::stoi(argv[2]));
        } else {
            std::cout << "{\"status\":\"error\", \"message\":\"Invalid CLI command.\"}\n";
        }
        return 0; // Exit immediately, bypassing the entire interactive menu
    }

    const std::string APP_NAME    = "BookEase - Business Booking Manager";
    const std::string APP_VERSION = "v1.0";

    std::cout << "\n"
              << "  ====================================================\n"
              << "    " << APP_NAME << "  " << APP_VERSION << "\n"
              << "    Operating Hours: 10:00 AM  -  10:00 PM\n"
              << "  ====================================================\n\n";

    int choice = 0;

    while (true) {  // [Module 3: while loop]
        displayMainMenu();
        std::cout << "  Enter choice: ";
        std::cin >> choice;

        if (std::cin.fail()) {
            std::cin.clear();
            std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
            std::cout << "  ** Invalid input. Enter a number. **\n";
            continue;
        }

        switch (choice) {  // [Module 3: switch statement]
            case 1: manager.addCustomer();       break;
            case 2: manager.viewAllCustomers();  break;
            case 3: manager.makeReservation();   break;
            case 4: manager.addWalkIn();         break;
            case 5: manager.viewAllBookings();   break;
            case 6: manager.viewBookingsByDate();break;
            case 7: manager.cancelBooking();     break;
            case 8: manager.viewAvailableSlots();break;
            case 0:
                manager.saveData();
                std::cout << "\n  Goodbye! All data saved.\n\n";
                return 0;
            default:
                std::cout << "  ** Invalid choice. Try again. **\n";
                break;
        }
    }
    return 0;
}

void displayMainMenu() {  // [Module 4: Modular function]
    std::cout << "\n"
              << "  ====================================================\n"
              << "               MAIN MENU\n"
              << "  ====================================================\n"
              << "   [CUSTOMERS]\n"
              << "    1.  Register New Customer\n"
              << "    2.  View All Customers\n"
              << "\n"
              << "   [BOOKINGS]\n"
              << "    3.  Make a Reservation  (pre-scheduled)\n"
              << "    4.  Add a Walk-In       (same-day, 30 min)\n"
              << "    5.  View All Bookings\n"
              << "    6.  View Bookings by Date\n"
              << "    7.  Cancel a Booking\n"
              << "    8.  View Available Slots\n"
              << "\n"
              << "    0.  Save & Exit\n"
              << "  ====================================================\n";
}
