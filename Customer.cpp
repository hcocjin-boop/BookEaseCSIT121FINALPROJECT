#include "Customer.h"
#include <iostream>

Customer::Customer() : m_id(0), m_name(""), m_phone(""), m_email("") {}

Customer::Customer(int id, const std::string& name,
                   const std::string& phone,
                   const std::string& email)
    : m_id(id), m_name(name), m_phone(phone), m_email(email) {}

int         Customer::getId()    const { return m_id;    }
std::string Customer::getName()  const { return m_name;  }
std::string Customer::getPhone() const { return m_phone; }
std::string Customer::getEmail() const { return m_email; }

void Customer::setId(int id)                    { m_id    = id;   }
void Customer::setName(const std::string& name) { m_name  = name; }
void Customer::setPhone(const std::string& p)   { m_phone = p;    }
void Customer::setEmail(const std::string& e)   { m_email = e;    }

void Customer::display() const {
    std::cout << "  ID    : " << m_id    << "\n"
              << "  Name  : " << m_name  << "\n"
              << "  Phone : " << m_phone << "\n"
              << "  Email : " << m_email << "\n";
}
