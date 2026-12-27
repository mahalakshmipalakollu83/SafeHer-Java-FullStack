

# SafeHer - Proactive Women's Safety System



## Project Overview



SafeHer is a Java Full Stack web application designed to

support women's safety through emergency alerts, trusted

contact management, GPS-based location sharing and

proactive safe journey monitoring.



Unlike conventional SOS applications that depend entirely

on manual emergency actions, SafeHer can automatically

generate an alert when a user misses their expected

arrival time.



## Project Objectives



- Provide a simple and accessible safety platform.

- Enable users to manage trusted emergency contacts.

- Capture location during emergency situations.

- Generate automatic alerts for overdue journeys.

- Maintain emergency alert and journey history.

- Protect user accounts through secure authentication.



## Key Features



### 1. User Authentication

- User registration and login

- BCrypt password hashing

- Session-based authentication

- CSRF protection

- Secure logout functionality



### 2. Emergency Contact Management

- Add emergency contacts

- View saved contacts

- Update contact details

- Delete contacts



### 3. Emergency SOS

- One-click emergency alert

- Browser-based GPS location capture

- Google Maps location links

- Emergency alert status tracking



### 4. Safe Journey Mode

- Enter starting location and destination

- Set expected arrival time

- Live countdown timer

- Confirm safe arrival

- Automatic alert generation for overdue journeys



### 5. Alert History

- View previous emergency alerts

- Manual and automatic alert classification

- Location and timestamp information

- Notification status tracking



### 6. User Dashboard

- Emergency contact statistics

- Active journey statistics

- Emergency alert statistics

- Quick access to safety features



## Technology Stack



| Layer | Technologies |

|---|---|

| Frontend | React.js, HTML, CSS, JavaScript |

| Backend | Java 17, Spring Boot |

| Database | MySQL |

| Security | Spring Security, BCrypt |

| API | REST API, JSON |

| ORM | Spring Data JPA, Hibernate |

| Notifications | JavaMailSender |

| Location | Browser Geolocation API |

| Build Tools | Maven, Vite, npm |

| Version Control | Git and GitHub |

| Development Tool | Visual Studio Code |



## System Architecture



User

&#x20; |

React Frontend

&#x20; |

REST API

&#x20; |

Spring Boot Backend

&#x20; |

Service and Repository Layers

&#x20; |

MySQL Database



The backend also includes a scheduled journey monitoring

service and an email notification service.



## Database Design



The database name is `safeher\_db`.



| Table | Purpose |

|---|---|

| users | User account information |

| emergency\_contacts | Trusted emergency contacts |

| sos\_alerts | Emergency alert records |

| safe\_journeys | Journey monitoring records |



Primary keys and foreign keys maintain relationships

between users and their safety records.



## Project Structure



&#x20;   SafeHer/

&#x20;   |

&#x20;   |-- backend/

&#x20;   |   |-- src/

&#x20;   |   |-- pom.xml

&#x20;   |   |-- mvnw.cmd

&#x20;   |

&#x20;   |-- frontend/

&#x20;   |   |-- src/

&#x20;   |   |-- package.json

&#x20;   |   |-- vite.config.js

&#x20;   |

&#x20;   |-- database/

&#x20;   |   |-- schema.sql

&#x20;   |

&#x20;   |-- documentation/

&#x20;   |

&#x20;   |-- .gitignore

&#x20;   |-- README.md



## REST API Endpoints



| Method | Endpoint | Purpose |

|---|---|---|

| GET | /api/health | Backend health check |

| POST | /api/users/register | Register user |

| GET | /api/auth/csrf | Obtain CSRF token |

| POST | /api/auth/login | Authenticate user |

| GET | /api/auth/me | Current user |

| POST | /api/auth/logout | Logout |

| GET | /api/contacts | View contacts |

| POST | /api/contacts | Add contact |

| PUT | /api/contacts/{id} | Update contact |

| DELETE | /api/contacts/{id} | Delete contact |

| GET | /api/sos | View alerts |

| POST | /api/sos | Generate SOS |

| GET | /api/sos/{id} | View individual alert |

| GET | /api/journeys | View journeys |

| POST | /api/journeys | Start journey |

| GET | /api/journeys/{id} | View individual journey |

| PUT | /api/journeys/{id}/complete | Confirm safe arrival |



Protected endpoints require an authenticated session.

Protected state-changing requests require a CSRF token.



## Installation and Execution



### Prerequisites



- Java 17

- Node.js compatible with the project's Vite version

- npm

- MySQL Server

- Git



### Step 1: Database Setup



Import `database/schema.sql` using a MySQL administrator

account.



Create a dedicated database application user with SELECT,

INSERT, UPDATE and DELETE permissions on safeher\_db.



The default application configuration uses MySQL port 3307.

Adjust the datasource URL if your installation uses a

different port.



### Step 2: Run the Backend



Open PowerShell inside the backend folder.



&#x20;   $env:DB\_USERNAME = Read-Host "Database username"

&#x20;   $env:DB\_PASSWORD = Read-Host "Database password" -MaskInput

&#x20;   $env:MAIL\_ENABLED = "false"

&#x20;   .\\mvnw.cmd spring-boot:run



Use PowerShell 7.2 or newer for the masked password prompt.

Alternatively, configure the database password privately

as an environment variable before starting the backend.



Backend URL:



&#x20;   http://localhost:8080



### Step 3: Run the Frontend



Open another terminal inside the frontend folder.



&#x20;   npm.cmd ci

&#x20;   npm.cmd run dev



Frontend URL:



&#x20;   http://localhost:5173



Keep both servers running during the demonstration.



### Step 4: Production Build



&#x20;   npm.cmd run build



The frontend production files are generated in the

dist directory. Production hosting requires appropriate

API routing and server configuration.



## Testing



The following functionality was tested during development:



- User registration and authentication

- Invalid login handling

- Duplicate registration handling

- Emergency contact creation

- User-specific data access restrictions

- Manual SOS generation

- GPS location capture

- Safe journey creation

- Safe arrival confirmation

- Overdue journey detection

- Automatic emergency alert generation

- Alert history display

- Logout redirection

- Frontend production build passed
- Final lint check: 0 warnings and 0 errors
- Final browser testing: 8 out of 8 passed



## Innovation



The main innovation of SafeHer is proactive safety

monitoring through its Safe Journey Mode.



When a user fails to confirm arrival within the expected

time, the backend automatically identifies the overdue

journey and generates an emergency alert without requiring

the user to manually press the SOS button.



## Current Limitations



- Email notifications currently operate in demo mode.

- Actual email delivery has not been verified.

- Location access requires browser permission.

- Continuous background GPS tracking is not implemented.

- Journey monitoring requires the backend to remain active.

- Post-logout session verification passed during local browser testing.

- The application has not been deployed to production.



SafeHer is an academic prototype and is not a replacement

for official emergency services. In India, call 112 during

a real emergency.



## Future Enhancements



- SMS and push notifications

- Real-time location tracking with user consent

- Mobile application development

- Multilingual support

- AI-based risk detection

- Cloud deployment

- Integration with authorized emergency services



## Developer



Palakollu Mahalakshmi



B.Tech - Computer Science and Engineering



Java Full Stack Development - Major Project



## Conclusion



SafeHer demonstrates how Java Full Stack technologies

can be applied to a socially relevant problem by combining

secure authentication, emergency contact management,

location-based SOS alerts and proactive journey monitoring.



This project was developed for academic and educational

purposes.
