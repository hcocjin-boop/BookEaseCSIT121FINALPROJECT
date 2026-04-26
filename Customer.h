#ifndef CUSTOMER_H
#define CUSTOMER_H
#include <string>

class Customer {
private:
    int         m_id;
    std::string m_name;
    std::string m_phone;
    std::string m_email;
public:
    Customer();
    Customer(int id, const std::string& name,
             const std::string& phone,
             const std::string& email);
    int         getId()    const;
    std::string getName()  const;
    std::string getPhone() const;
    std::string getEmail() const;
    void setId(int id);
    void setName(const std::string& name);
    void setPhone(const std::string& phone);
    void setEmail(const std::string& email);
    void display() const;
};

#endif
