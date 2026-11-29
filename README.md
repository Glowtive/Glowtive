# Glowtive

## Project Overview

Glowtive is an AI-powered mobile application designed to help users make informed decisions when selecting beauty and skincare products. The application identifies products through image recognition, analyzes their ingredients, detects potential allergens and irritants, and recommends suitable alternatives based on individual preferences.

Glowtive was developed as a graduation project at King Saud University, College of Computer and Information Sciences, Information Systems Department.

## Key Features

- User registration and authentication.
- OTP verification and password recovery.
- Product category selection.
- Personalized allergy management.
- Product image capture and gallery upload.
- AI-powered product recognition.
- Ingredient analysis and allergy detection.
- Potential irritant warnings.
- Personalized alternative recommendations.
- Cheaper and organic product filters.
- Account information management.

## Technologies Used

| Component | Technology |
|---|---|
| Frontend | React Native, Expo, JavaScript |
| Backend | Node.js, Express.js |
| Database | SQLite |
| Artificial Intelligence | OpenAI API |
| API Communication | REST API |
| Authentication | JWT, OTP, bcrypt |
| Development Environment | Visual Studio Code |
| UI/UX Design | Figma |
| Version Control | Git and GitHub |

## System Architecture

The system consists of three main components:

- Mobile Application: Provides the user interface and handles user interactions.
- Backend Server: Processes requests, integrates AI services, analyzes ingredients, and generates alternative recommendations.
- Database: Stores user information, allergies, products, and ingredients.

## Repository Structure

```text
Glowtive/
├── glowtive/
├── glowtive-server/
├── .gitignore
├── README.md
└── START-HERE.md
```

- `glowtive/`: Mobile application source code.
- `glowtive-server/`: Backend server and database implementation.
- `START-HERE.md`: Installation and configuration instructions.

## Getting Started

Follow the installation instructions in:

[START-HERE.md](./START-HERE.md)

Additional technical documentation:

- [Mobile Application Documentation](./glowtive/README.md)
- [Backend API Documentation](./glowtive-server/README.md)

## Important Notes

- The application is tested on iOS using Expo Go.
- An OpenAI API key is required for AI-powered product recognition.
- OTP verification operates in demonstration mode without actual SMS delivery.
- Product prices may be estimated and may differ from current retail prices.
- Ingredient analysis and recommendations are intended for informational purposes and do not guarantee the absence of allergic reactions.
- Sensitive configuration values must be stored locally in environment files.

## Academic Information

- University: King Saud University
- College: College of Computer and Information Sciences
- Department: Information Systems
- Project Type: Graduation Project
- Project Name: Glowtive

## GitHub Repository

https://github.com/Glowtive/Glowtive
