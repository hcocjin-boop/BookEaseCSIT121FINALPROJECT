#include "BookingManager.h"
#include <iostream>
#include <fstream>
#include <sstream>
#include <iomanip>
#include <limits>

// ── Constructor / Destructor ────────────────────────────────
BookingManager::BookingManager() {
    m_nextBookingId  = new int(1);   // [Module 6: new]
    m_nextCustomerId = new int(1);
    loadData();                      // [Module 8: load on start]
}

BookingManager::~BookingManager() {
    for (Booking* b : m_bookings) delete b;  // [Module 6: delete]
    m_bookings.clear();
    delete m_nextBookingId;
    delete m_nextCustomerId;
}

// ── File I/O ────────────────────────────────────────────────
void BookingManager::loadData() {
    // Load customers [Module 8]
    std::ifstream custFile(CUSTOMERS_FILE);
    if (custFile.is_open()) {
        std::string line;
        while (std::getline(custFile, line)) {
            if (line.empty()) continue;
            std::istringstream iss(line);
            std::string tok;
            std::vector<std::string> t;
            while (std::getline(iss, tok, '|')) t.push_back(tok);
            if (t.size() < 4) continue;
            int id = std::stoi(t[0]);
            m_customers.push_back(Customer(id, t[1], t[2], t[3]));
            if (id >= *m_nextCustomerId) *m_nextCustomerId = id + 1;
        }
        custFile.close();
        std::cout << "  [File] Customers loaded from " << CUSTOMERS_FILE << "\n";
    } else {
        std::cout << "  [File] No customer file found — starting fresh.\n";
    }

    // Load bookings [Module 8]
    std::ifstream resFile(RESERVATIONS_FILE);
    if (resFile.is_open()) {
        std::string line;
        while (std::getline(resFile, line)) {
            if (line.empty()) continue;
            std::istringstream iss(line);
            std::string tok;
            std::vector<std::string> t;
            while (std::getline(iss, tok, '|')) t.push_back(tok);
            if (t.size() < 2) continue;

            std::string type = t[0];
            int bid = std::stoi(t[1]);

            if (type == "RESERVATION" && t.size() >= 11) {
                Reservation* r = new Reservation(    // [Module 6: new]
                    bid, std::stoi(t[2]), t[3], t[4],
                    std::stoi(t[5]), std::stoi(t[6]),
                    std::stoi(t[7]), t[8], t[9]);
                r->setIsCancelled(t[10] == "1");
                m_bookings.push_back(r);             // [Module 5: vector]
            } else if (type == "WALKIN" && t.size() >= 10) {
                WalkIn* w = new WalkIn(              // [Module 6: new]
                    bid, std::stoi(t[2]), t[3], t[4],
                    std::stoi(t[5]), std::stoi(t[6]),
                    t[7], t[8]);
                w->setIsCancelled(t[9] == "1");
                m_bookings.push_back(w);             // [Module 5: vector]
            }
            if (bid >= *m_nextBookingId) *m_nextBookingId = bid + 1;
        }
        resFile.close();
        std::cout << "  [File] Bookings loaded from " << RESERVATIONS_FILE << "\n";
    } else {
        std::cout << "  [File] No bookings file found — starting fresh.\n";
    }
}

void BookingManager::saveData() const {
    // Save customers [Module 8]
    std::ofstream custFile(CUSTOMERS_FILE);
    if (!custFile.is_open()) {
        std::cerr << "  [ERROR] Cannot write " << CUSTOMERS_FILE << "\n";
    } else {
        for (const Customer& c : m_customers)
            custFile << c.getId() << "|" << c.getName() << "|"
                     << c.getPhone() << "|" << c.getEmail() << "\n";
        custFile.close();
    }

    // Save bookings [Module 8] — polymorphic toFileString()
    std::ofstream resFile(RESERVATIONS_FILE);
    if (!resFile.is_open()) {
        std::cerr << "  [ERROR] Cannot write " << RESERVATIONS_FILE << "\n";
    } else {
        for (const Booking* b : m_bookings)
            resFile << b->toFileString() << "\n";  // [Module 7: Polymorphism]
        resFile.close();
    }
}

// ── Display helpers ─────────────────────────────────────────
void BookingManager::printSeparator() const {
    std::cout << "  " << std::string(54, '-') << "\n";
}
void BookingManager::printHeader(const std::string& title) const {
    std::cout << "\n"; printSeparator();
    std::cout << "  " << title << "\n"; printSeparator();
}

// ── Private helpers ─────────────────────────────────────────
int BookingManager::findCustomerIndexById(int id) const {
    for (int i = 0; i < (int)m_customers.size(); ++i)
        if (m_customers[i].getId() == id) return i;
    return -1;
}
int BookingManager::findBookingIndexById(int id) const {
    for (int i = 0; i < (int)m_bookings.size(); ++i)
        if (m_bookings[i]->getBookingId() == id) return i;
    return -1;
}
bool BookingManager::isSlotAvailable(const std::string& date,
                                     int hour, int minute,
                                     int durationMins, int excludeId) const {
    int newStart = hour * 60 + minute;
    int newEnd   = newStart + durationMins;
    for (const Booking* b : m_bookings) {
        if (b->getIsCancelled()) continue;
        if (b->getDate() != date) continue;
        if (b->getBookingId() == excludeId) continue;
        int dur = 30;
        const Reservation* r = dynamic_cast<const Reservation*>(b);
        if (r) dur = r->getDuration();
        int existStart = b->getHour() * 60 + b->getMinute();
        int existEnd   = existStart + dur;
        if (newStart < existEnd && newEnd > existStart) return false;
    }
    return true;
}

// ── Customer operations ─────────────────────────────────────
void BookingManager::addCustomer() {
    printHeader("ADD NEW CUSTOMER");
    Customer* newCust = new Customer();  // [Module 6: new]
    std::string name, phone, email;
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
    std::cout << "  Enter Name  : "; std::getline(std::cin, name);
    std::cout << "  Enter Phone : "; std::getline(std::cin, phone);
    std::cout << "  Enter Email : "; std::getline(std::cin, email);
    newCust->setId(*m_nextCustomerId);
    newCust->setName(name); newCust->setPhone(phone); newCust->setEmail(email);
    m_customers.push_back(*newCust);
    (*m_nextCustomerId)++;
    delete newCust;  // [Module 6: delete]
    saveData();
    std::cout << "\n  Customer registered successfully!\n";
}

void BookingManager::viewAllCustomers() const {
    printHeader("ALL CUSTOMERS");
    if (m_customers.empty()) { std::cout << "  No customers registered yet.\n"; return; }
    for (const Customer& c : m_customers) { printSeparator(); c.display(); }
    printSeparator();
}

// ── Reservation ─────────────────────────────────────────────
void BookingManager::makeReservation() {
    printHeader("MAKE A RESERVATION");
    if (m_customers.empty()) { std::cout << "  Add a customer first.\n"; return; }

    std::cout << "  Enter Customer ID: ";
    int custId; std::cin >> custId;
    int idx = findCustomerIndexById(custId);
    if (idx == -1) { std::cout << "  Customer not found.\n"; return; }
    std::string custName = m_customers[idx].getName();

    std::string date;
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
    std::cout << "  Enter Date (YYYY-MM-DD): "; std::getline(std::cin, date);

    int hour = 0;
    while (true) {
        std::cout << "  Enter Hour (10-21): "; std::cin >> hour;
        if (hour >= OPEN_HOUR && hour < CLOSE_HOUR) break;
        std::cout << "  ** Must be 10-21. **\n";
    }
    int minute = 0;
    while (true) {
        std::cout << "  Enter Minutes (0 or 30): "; std::cin >> minute;
        if (minute == 0 || minute == 30) break;
        std::cout << "  ** Only 0 or 30. **\n";
    }
    int duration = 0;
    while (true) {
        std::cout << "  Duration (30/60/90/120 min): "; std::cin >> duration;
        if (duration==30||duration==60||duration==90||duration==120) break;
        std::cout << "  ** Choose 30, 60, 90, or 120. **\n";
    }
    std::string service, notes;
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
    std::cout << "  Service / Purpose : "; std::getline(std::cin, service);
    std::cout << "  Notes (optional)  : "; std::getline(std::cin, notes);

    Reservation* newRes = new Reservation(   // [Module 6: new]
        *m_nextBookingId, custId, custName,
        date, hour, minute, duration, service, notes);

    if (!newRes->isValid()) {                // [Module 7: Polymorphism]
        std::cout << "\n  ** ERROR: Outside 10:00 AM - 10:00 PM. **\n";
        delete newRes; return;               // [Module 6: delete]
    }
    if (!isSlotAvailable(date, hour, minute, duration)) {
        std::cout << "\n  ** ERROR: Slot overlaps existing booking. **\n";
        delete newRes; return;
    }
    m_bookings.push_back(newRes);            // [Module 5: vector]
    (*m_nextBookingId)++;
    saveData();
    std::cout << "\n  Reservation confirmed! ID: " << newRes->getBookingId() << "\n";
}

// ── Walk-In ─────────────────────────────────────────────────
void BookingManager::addWalkIn() {
    printHeader("ADD WALK-IN BOOKING");
    if (m_customers.empty()) { std::cout << "  Add a customer first.\n"; return; }

    std::cout << "  Enter Customer ID: ";
    int custId; std::cin >> custId;
    int idx = findCustomerIndexById(custId);
    if (idx == -1) { std::cout << "  Customer not found.\n"; return; }
    std::string custName = m_customers[idx].getName();

    std::string date;
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
    std::cout << "  Enter Date (YYYY-MM-DD): "; std::getline(std::cin, date);

    int hour = 0;
    while (true) {
        std::cout << "  Enter Hour (10-21): "; std::cin >> hour;
        if (hour >= OPEN_HOUR && hour < CLOSE_HOUR) break;
        std::cout << "  ** Must be 10-21. **\n";
    }
    int minute = 0;
    while (true) {
        std::cout << "  Enter Minutes (0 or 30): "; std::cin >> minute;
        if (minute == 0 || minute == 30) break;
        std::cout << "  ** Only 0 or 30. **\n";
    }
    std::string service, staff;
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
    std::cout << "  Service           : "; std::getline(std::cin, service);
    std::cout << "  Staff Assigned    : "; std::getline(std::cin, staff);

    WalkIn* newWI = new WalkIn(*m_nextBookingId, custId, custName,  // [Module 6: new]
                                date, hour, minute, service, staff);
    if (!newWI->isValid()) {                // [Module 7: Polymorphism]
        std::cout << "\n  ** ERROR: Outside 10:00 AM - 10:00 PM. **\n";
        delete newWI; return;
    }
    if (!isSlotAvailable(date, hour, minute, 30)) {
        std::cout << "\n  ** ERROR: Slot overlaps existing booking. **\n";
        delete newWI; return;
    }
    m_bookings.push_back(newWI);           // [Module 5: vector]
    (*m_nextBookingId)++;
    saveData();
    std::cout << "\n  Walk-in added! ID: " << newWI->getBookingId() << "\n";
}

// ── View all bookings ───────────────────────────────────────
void BookingManager::viewAllBookings() const {
    printHeader("ALL BOOKINGS");
    if (m_bookings.empty()) { std::cout << "  No bookings found.\n"; return; }
    for (const Booking* b : m_bookings) {
        printSeparator();
        b->display();                       // [Module 7: Runtime Polymorphism]
    }
    printSeparator();
}

// ── View by date ────────────────────────────────────────────
void BookingManager::viewBookingsByDate() const {
    printHeader("VIEW BOOKINGS BY DATE");
    std::string date;
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
    std::cout << "  Enter Date (YYYY-MM-DD): "; std::getline(std::cin, date);
    bool found = false;
    for (const Booking* b : m_bookings) {
        if (b->getDate() == date) {
            printSeparator(); b->display(); found = true;
        }
    }
    if (!found) std::cout << "  No bookings found for " << date << ".\n";
    else printSeparator();
}

// ── Cancel ──────────────────────────────────────────────────
void BookingManager::cancelBooking() {
    printHeader("CANCEL BOOKING");
    std::cout << "  Enter Booking ID to cancel: ";
    int id; std::cin >> id;
    int idx = findBookingIndexById(id);
    if (idx == -1) { std::cout << "  Booking not found.\n"; return; }
    if (m_bookings[idx]->getIsCancelled()) {
        std::cout << "  Already cancelled.\n"; return;
    }
    m_bookings[idx]->setIsCancelled(true);
    saveData();
    std::cout << "  Booking #" << id << " cancelled.\n";
}

// ── Available slots ─────────────────────────────────────────
void BookingManager::viewAvailableSlots() const {
    printHeader("AVAILABLE SLOTS");
    std::string date;
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
    std::cout << "  Enter Date (YYYY-MM-DD): "; std::getline(std::cin, date);
    std::cout << "\n  Available 30-min slots on " << date << ":\n\n";
    bool any = false;
    for (int h = OPEN_HOUR; h < CLOSE_HOUR; ++h) {
        for (int m = 0; m <= 30; m += 30) {
            if ((h * 60 + m + 30) > CLOSE_HOUR * 60) break;
            if (isSlotAvailable(date, h, m, 30)) {
                int dh = (h > 12) ? h - 12 : h;
                if (dh == 0) dh = 12;
                std::string ampm = (h < 12) ? "AM" : "PM";
                std::cout << "    " << std::setfill('0') << std::setw(2)
                          << dh << ":" << std::setw(2) << m << " " << ampm << "\n";
                any = true;
            }
        }
    }
    if (!any) std::cout << "  No slots available on " << date << ".\n";
    printSeparator();
}

// ── Headless API Methods ────────────────────────────────────
void BookingManager::printCustomersJSON() const {
    std::cout << "[";
    for (size_t i = 0; i < m_customers.size(); ++i) {
        std::cout << "{\"id\":" << m_customers[i].getId()
                  << ",\"name\":\"" << m_customers[i].getName() << "\""
                  << ",\"phone\":\"" << m_customers[i].getPhone() << "\""
                  << ",\"email\":\"" << m_customers[i].getEmail() << "\"}";
        if (i < m_customers.size() - 1) std::cout << ",";
    }
    std::cout << "]\n";
}

void BookingManager::printBookingsJSON() const {
    std::cout << "[";
    for (size_t i = 0; i < m_bookings.size(); ++i) {
        const Booking* b = m_bookings[i];
        std::cout << "{\"id\":" << b->getBookingId()
                  << ",\"custId\":" << b->getCustomerId()
                  << ",\"custName\":\"" << b->getCustomerName() << "\""
                  << ",\"date\":\"" << b->getDate() << "\""
                  << ",\"hour\":" << b->getHour()
                  << ",\"minute\":" << b->getMinute()
                  << ",\"isCancelled\":" << (b->getIsCancelled() ? "true" : "false");

        const Reservation* r = dynamic_cast<const Reservation*>(b);
        if (r) {
            std::cout << ",\"type\":\"RESERVATION\""
                      << ",\"duration\":" << r->getDuration()
                      << ",\"service\":\"" << r->getService() << "\""
                      << ",\"notes\":\"" << r->getNotes() << "\"";
        }
        const WalkIn* w = dynamic_cast<const WalkIn*>(b);
        if (w) {
            std::cout << ",\"type\":\"WALKIN\""
                      << ",\"duration\":30"
                      << ",\"service\":\"" << w->getService() << "\""
                      << ",\"staff\":\"" << w->getStaffAssigned() << "\"";
        }
        std::cout << "}";
        if (i < m_bookings.size() - 1) std::cout << ",";
    }
    std::cout << "]\n";
}

bool BookingManager::addCustomerAPI(const std::string& name, const std::string& phone, const std::string& email) {
    Customer newCust(*m_nextCustomerId, name, phone, email);
    m_customers.push_back(newCust);
    (*m_nextCustomerId)++;
    saveData();
    std::cout << "{\"status\":\"success\", \"id\":" << newCust.getId() << "}\n";
    return true;
}

bool BookingManager::addWalkInAPI(int custId, const std::string& date, int hour, int minute, const std::string& service, const std::string& staff) {
    int idx = findCustomerIndexById(custId);
    if (idx == -1) {
        std::cout << "{\"status\":\"error\", \"message\":\"Customer not found.\"}\n";
        return false;
    }
    std::string custName = m_customers[idx].getName();
    WalkIn* newWI = new WalkIn(*m_nextBookingId, custId, custName, date, hour, minute, service, staff);
    
    if (!newWI->isValid() || !isSlotAvailable(date, hour, minute, 30)) {
        std::cout << "{\"status\":\"error\", \"message\":\"Invalid or overlapping slot.\"}\n";
        delete newWI;
        return false;
    }
    m_bookings.push_back(newWI);
    (*m_nextBookingId)++;
    saveData();
    std::cout << "{\"status\":\"success\", \"id\":" << newWI->getBookingId() << "}\n";
    return true;
}

bool BookingManager::makeReservationAPI(int custId, const std::string& date, int hour, int minute, int duration, const std::string& service, const std::string& notes) {
    int idx = findCustomerIndexById(custId);
    if (idx == -1) {
        std::cout << "{\"status\":\"error\", \"message\":\"Customer not found.\"}\n";
        return false;
    }
    std::string custName = m_customers[idx].getName();
    Reservation* newRes = new Reservation(*m_nextBookingId, custId, custName, date, hour, minute, duration, service, notes);
    
    if (!newRes->isValid() || !isSlotAvailable(date, hour, minute, duration)) {
        std::cout << "{\"status\":\"error\", \"message\":\"Invalid or overlapping slot.\"}\n";
        delete newRes;
        return false;
    }
    m_bookings.push_back(newRes);
    (*m_nextBookingId)++;
    saveData();
    std::cout << "{\"status\":\"success\", \"id\":" << newRes->getBookingId() << "}\n";
    return true;
}

bool BookingManager::cancelBookingAPI(int id) {
    int idx = findBookingIndexById(id);
    if (idx == -1) {
        std::cout << "{\"status\":\"error\", \"message\":\"Booking not found.\"}\n";
        return false;
    }
    m_bookings[idx]->setIsCancelled(true);
    saveData();
    std::cout << "{\"status\":\"success\", \"id\":" << id << "}\n";
    return true;
}
