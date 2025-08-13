import requests
from bs4 import BeautifulSoup
import json
import re

def scrape_udyam_form_schema(url):
    """
    Scrapes the Udyam registration form for initial fields (Step 1)
    and manually defines schema for subsequent steps (Step 2 & 3)
    which are dynamically loaded on the actual website.

    Args:
        url (str): The URL of the Udyam registration page.

    Returns:
        dict: A dictionary containing the complete 3-step form schema.
    """
    form_schema = {
        "step1": {
            "title": "Aadhaar Validation",
            "fields": [],
            "buttons": []
        },
        "step2": { # Manually defined schema for PAN Verification based on provided HTML
            "title": "PAN Verification",
            "fields": [
                {
                    "name": "ctl00$ContentPlaceHolder1$txtPan", # From provided HTML
                    "id": "ctl00_ContentPlaceHolder1_txtPan", # From provided HTML
                    "label": "PAN Number",
                    "type": "text",
                    "validation": {
                        "pattern": "^[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}$",
                        "message": "Please enter a valid PAN number (e.g., ABCDE1234F)."
                    },
                    "placeholder": "Enter Pan Number", # From provided HTML
                    "required": True
                },
                {
                    "name": "ctl00$ContentPlaceHolder1$txtPanName", # From provided HTML
                    "id": "ctl00_ContentPlaceHolder1_txtPanName", # From provided HTML
                    "label": "Name as per PAN",
                    "type": "text",
                    "validation": {
                        "pattern": "^[A-Za-z\\s.'-]+$",
                        "message": "Please enter the name as per PAN."
                    },
                    "placeholder": "Name as per PAN", # From provided HTML
                    "required": True
                },
                {
                    "name": "ctl00$ContentPlaceHolder1$txtdob", # From provided HTML
                    "id": "ctl00_ContentPlaceHolder1_txtdob", # From provided HTML
                    "label": "DOB or DOI as per PAN",
                    "type": "date", # Use 'date' type for native date picker
                    "validation": {
                        "pattern": "^\\d{4}-\\d{2}-\\d{2}$", # YYYY-MM-DD for HTML date input
                        "message": "Please enter date in YYYY-MM-DD format."
                    },
                    "placeholder": "DD/MM/YYYY", # From provided HTML (for visual hint)
                    "required": True
                },
                {
                    "name": "consentPan",
                    "id": "consentPan",
                    "label": "I, the holder of the above PAN, hereby give my consent to MSME, Government of India, for using my data/ information available in the Income Tax Returns filed by me, and also the same available in the GST Returns and also from other Government organizations, for MSME classification and other official purposes, in pursuance of the MSMED Act, 2006.",
                    "type": "checkbox",
                    "required": True
                }
            ],
            "buttons": [
                {
                    "name": "panValidateButton",
                    "id": "panValidateButton",
                    "label": "PAN Validate",
                    "type": "button"
                }
            ]
        },
        "step3": { # Manually defined schema for Registration Details, including Type of Organisation
            "title": "Registration Details",
            "fields": [
                {
                    "name": "ctl00$ContentPlaceHolder1$ddlTypeofOrg", # From provided HTML
                    "id": "ctl00_ContentPlaceHolder1_ddlTypeofOrg", # From provided HTML
                    "label": "Type of Organisation / संगठन के प्रकार", # From provided HTML
                    "type": "select",
                    "options": [ # Scraped options from the HTML snippet
                        {"value": "0", "label": "Type of Organisation / संगठन के प्रकार"},
                        {"value": "1", "label": "1. Proprietary / एकल स्वामित्व"},
                        {"value": "2", "label": "2. Hindu Undivided Family / हिंदू अविभाजित परिवार (एचयूएफ)"},
                        {"value": "3", "label": "3. Partnership / पार्टनरशिप"},
                        {"value": "4", "label": "4. Co-Operative / सहकारी"},
                        {"value": "5", "label": "5. Private Limited Company / प्राइवेट लिमिटेड कंपनी"},
                        {"value": "6", "label": "6. Public Limited Company / पब्लिक लिमिटेड कंपनी"},
                        {"value": "7", "label": "7. Self Help Group / स्वयं सहायता समूह"},
                        {"value": "9", "label": "8. Limited Liability Partenership / सीमित दायित्व भागीदारी"},
                        {"value": "10", "label": "9. Society / सोसाईटी"},
                        {"value": "11", "label": "10. Trust / ट्रस्ट"},
                        {"value": "8", "label": "11. Others / अन्य"}
                    ],
                    "required": True
                },
                {
                    "name": "udyamRegistrationNumber",
                    "id": "udyamRegistrationNumber",
                    "label": "Udyam Registration Number",
                    "type": "text",
                    "validation": {
                        "pattern": "^UDYAM-[A-Z]{2}-[0-9]{2}-[0-9]{7}$",
                        "message": "Please enter a valid Udyam Registration Number (e.g., UDYAM-AA-01-1234567)."
                    },
                    "placeholder": "e.g., UDYAM-AA-01-1234567",
                    "required": True
                },
                {
                    "name": "businessActivity",
                    "id": "businessActivity",
                    "label": "Major Activity",
                    "type": "select",
                    "options": [
                        { "value": "", "label": "Select Activity" },
                        { "value": "manufacturing", "label": "Manufacturing" },
                        { "value": "service", "label": "Service" },
                        { "value": "trading", "label": "Trading" }
                    ],
                    "required": True
                }
            ],
            "buttons": [
                {
                    "name": "ctl00$ContentPlaceHolder1$btnSubmit",
                    "id": "ctl00$ContentPlaceHolder1$btnSubmit",
                    "label": "Submit Udyam Application",
                    "type": "submit"
                }
            ]
        }
    }

    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
    }

    try:
        response = requests.get(url, headers=headers)
        response.raise_for_status()
        html_content = response.text
        print(f"Successfully fetched the page from {url}")

    except requests.exceptions.RequestException as e:
        print(f"Error fetching the page: {e}")
        # Return the full manual schema even on fetch error for consistency
        return form_schema

    soup = BeautifulSoup(html_content, 'html.parser')

    # --- Step 1: Aadhaar Validation (elements present on initial load) ---
    print("\nScraping Step 1 (Aadhaar Validation)...")
    scraped_step1_fields = []
    scraped_step1_buttons = []

    # Aadhaar Number Input Field
    aadhaar_input = soup.find('input', {'name': 'ctl00$ContentPlaceHolder1$txtadharno'})
    if aadhaar_input:
        field_id = aadhaar_input.get('id', 'aadhaarNumber')
        field_name = aadhaar_input.get('name', 'aadhaarNumber')
        field_type = aadhaar_input.get('type', 'text')
        aadhaar_label = soup.find('label', {'for': field_id})
        label_text = aadhaar_label.text.strip() if aadhaar_label else 'Your Aadhaar No'
        aadhaar_validation_pattern = r"^\d{12}$"
        scraped_step1_fields.append({
            "name": field_name,
            "id": field_id,
            "label": label_text,
            "type": field_type,
            "validation": {
                "pattern": aadhaar_validation_pattern,
                "message": "Please enter a valid 12-digit Aadhaar number."
            },
            "placeholder": "Enter 12-digit Aadhaar Number",
            "required": True
        })
        print(f"  - Found Aadhaar Input: {field_name} (Label: '{label_text}')")
    else:
        print("  - Aadhaar input field not found. Manually adding placeholder for Aadhaar.")
        scraped_step1_fields.append({
            "name": "ctl00$ContentPlaceHolder1$txtadharno",
            "id": "ctl00_ContentPlaceHolder1_txtadharno",
            "label": "Your Aadhaar No",
            "type": "text",
            "validation": {
                "pattern": "^\\d{12}$",
                "message": "Please enter a valid 12-digit Aadhaar number."
            },
            "placeholder": "Enter 12-digit Aadhaar Number",
            "required": True
        })


    # Name of Entrepreneur (as per Aadhaar) Input Field
    owner_name_input = soup.find('input', {'name': 'ctl00$ContentPlaceHolder1$txtownername'})
    if owner_name_input:
        field_id = owner_name_input.get('id', 'ownerName')
        field_name = owner_name_input.get('name', 'ownerName')
        field_type = owner_name_input.get('type', 'text')
        owner_name_label = soup.find('label', {'for': field_id})
        label_text = owner_name_label.text.strip() if owner_name_label else 'Name as per Aadhaar'
        owner_name_validation_pattern = r"^[A-Za-z\s.'-]+$"
        scraped_step1_fields.append({
            "name": field_name,
            "id": field_id,
            "label": label_text,
            "type": field_type,
            "validation": {
                "pattern": owner_name_validation_pattern,
                "message": "Please enter a valid name."
            },
            "placeholder": "Name as per Aadhaar",
            "required": True
        })
        print(f"  - Found Owner Name Input: {field_name} (Label: '{label_text}')")
    else:
        print("  - Owner Name input field not found. Manually adding placeholder for Name as per Aadhaar.")
        scraped_step1_fields.append({
            "name": "ctl00$ContentPlaceHolder1$txtownername",
            "id": "ctl00_ContentPlaceHolder1_txtownername",
            "label": "Name as per Aadhaar",
            "type": "text",
            "validation": {
                "pattern": "^[A-Za-z\\s.'-]+$",
                "message": "Please enter a valid name."
            },
            "placeholder": "Name as per Aadhaar",
            "required": True
        })

    # PIN Code, City, State (manually added to step1 for UI consistency)
    scraped_step1_fields.append({
        "name": "pinCode",
        "id": "pinCode",
        "label": "PIN Code",
        "type": "text",
        "validation": {
            "pattern": "^\\d{6}$",
            "message": "Please enter a valid 6-digit PIN Code."
        },
        "placeholder": "Enter 6-digit PIN Code",
        "required": True
    })
    scraped_step1_fields.append({
        "name": "city",
        "id": "city",
        "label": "City",
        "type": "text",
        "readonly": True,
        "validation": {},
        "placeholder": "Auto-filled based on PIN"
    })
    scraped_step1_fields.append({
        "name": "state",
        "id": "state",
        "label": "State",
        "type": "text",
        "readonly": True,
        "validation": {},
        "placeholder": "Auto-filled based on PIN"
    })
    print("  - Manually added PIN Code, City, and State fields to Step 1 for UI consistency.")


    # Validate & Generate OTP Button
    get_otp_button = soup.find('input', {'id': 'ctl00_ContentPlaceHolder1_btnValidateAadhaar', 'type': 'submit'})
    if get_otp_button:
        button_text = get_otp_button.get('value', 'Validate & Generate OTP').strip()
        scraped_step1_buttons.append({
            "name": get_otp_button.get('name', 'getOtpButton'),
            "id": get_otp_button.get('id', 'getOtpButton'),
            "label": button_text,
            "type": get_otp_button.get('type', 'submit')
        })
        print(f"  - Found Button: '{button_text}'")
    else:
        print("  - Get OTP button not found. Manually adding placeholder for OTP button.")
        scraped_step1_buttons.append({
            "name": "ctl00$ContentPlaceHolder1$btnValidateAadhaar",
            "id": "ctl00_ContentPlaceHolder1$btnValidateAadhaar",
            "label": "Validate & Generate OTP",
            "type": "submit"
        })

    form_schema["step1"]["fields"] = scraped_step1_fields
    form_schema["step1"]["buttons"] = scraped_step1_buttons

    print("\nCompleted scraping Step 1. Steps 2 & 3 are manually defined in the schema.")

    return form_schema

# Main execution block when the script is run directly
if __name__ == "__main__":
    udyam_url = 'https://udyamregistration.gov.in/UdyamRegistration.aspx'
    scraped_data = scrape_udyam_form_schema(udyam_url)

    # Store the Data in JSON
    output_filename = 'form_schema.json'
    try:
        with open(output_filename, 'w', encoding='utf-8') as f:
            json.dump(scraped_data, f, indent=4, ensure_ascii=False)
        print(f"\nForm schema successfully saved to {output_filename}")
    except IOError as e:
        print(f"Error saving form schema to file: {e}")