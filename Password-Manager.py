import random
import string
from SecurePass.database import (
    create_table,
    save_to_database,
    get_all_passwords
)

create_table()

def generate_Password():
    chars=string.ascii_letters + string.digits + "#$*!"
    password ="".join(random.choice(chars) for _ in range(8))
    return password

def show_Passwords():
    Passwords = get_all_passwords()
    if not Passwords:
        print("No passwords saved.")

    else:
        for website, pwd in Passwords:
            print(f"Website: {website}, Password: {pwd}")

def save_Password(website=None, password=None):
    if website is None:
        website = input("Enter website: ")
    if password is None:
        password = input("Enter password: ")
    save_to_database(website, password)
    print(f"Password saved for {website}")

def save_Random_Password():
    website = input("Enter website: ")  
    password = generate_Password()
    save_Password(website = website, password = password)
    print(f"Random password for {website} saved: {password}")

                
while True:
    print("1. Generate Password")
    print("2. Save Password")
    print("3. Show Password")
    print("4. Save Random Password")
    print("5. Exit")
    choice = input("Enter your choice: ")

    if choice == "1":
        password = generate_Password()
        print(f"Generated Password: {password}")

    elif choice == "2":
        save_Password()

    elif choice == "3":
        show_Passwords()


    elif choice == "4":
        save_Random_Password()

    elif choice == "5":
        print("Exiting the program.")
        break
    else:
        print("Invalid choice. Please try again.")
