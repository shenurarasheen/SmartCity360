<div align="center">

# 🏙️ SmartCity360 🌆

### ✨ Smarter Cities, Powered by Design Patterns ✨

![Java](https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Java EE](https://img.shields.io/badge/Java_EE-007396?style=for-the-badge)
![JSP](https://img.shields.io/badge/JSP-5382A1?style=for-the-badge)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

⚡ Telemeter &nbsp;•&nbsp; 🏢 Infrastructure &nbsp;•&nbsp; 📢 Governance &nbsp;•&nbsp; 💡 Lighting &nbsp;•&nbsp; 📜 Policies

</div>

---

A Java EE web application that helps municipalities monitor, automate and manage city operations, including secure meter data, city infrastructure, citizen complaints, smart street lighting and city policies. The project shows how Gang of Four (GoF) design patterns solve real problems of security, scalability, memory use and extensibility.

## 📚 Table of Contents

- [🚀 Features](#-features)
- [🧰 Technologies Used](#-technologies-used)
- [🧩 Design Patterns](#-design-patterns)
- [📸 Screenshots](#-screenshots)
- [🏁 Getting Started](#-getting-started)
- [🔮 Future Improvements](#-future-improvements)
- [🎓 Author](#-author)

---

## 🚀 Features

### ⚡ Telemeter: Secure Data Streams
- Adds encryption, compression and token authentication layers to energy meter data
- Layers can be stacked at runtime without changing the core data stream
- Encryption and compression are currently simulated for demonstration

### 🏢 Infrastructure: Smart Zone Management
- Models the city as a hierarchy of zones and buildings
- Calculates total energy consumption for a single building or a whole zone
- Shuts down power for a zone and everything inside it with one action
- Logs each shutdown

### 📢 Governance: Citizen Complaint Escalation
Complaints are passed along a chain until the responsible role handles them.

| Handler | Issues handled |
|---|---|
| 👷 Local Staff | Garbage collection delays, street light outages |
| 🧑‍💼 Supervisor | Water supply leaks, traffic signal malfunctions, park facility damage |
| 👔 City Manager | Major grid failures, public safety hazards |

### 💡 Lighting: Smart Street Lights
- Tracks each pole by ID, street and status (On, Off or Dimmed)
- Shares model, wattage and bulb type between lights to reduce memory use
- Logs light status

### 📜 Policies: City Rule Evaluation
- Represents city rules as expression objects that can be combined
- Checks conditions such as zone and noise level
- Combines conditions with `AND` logic

---

## 🧰 Technologies Used

| Area | Technology |
|---|---|
| ☕ Language | Java |
| 🏗️ Platform | Java EE |
| 🌐 Web layer | Servlets, JSP |
| 📐 Architecture | Custom MVC |
| 🎨 Styling | Tailwind CSS (dark, responsive dashboard) |

---

## 🧩 Design Patterns

| Module | Pattern | Key classes |
|---|---|---|
| Telemeter | Decorator | `DataStream`, `DataStreamDecorator`, `EncryptionDecorator`, `CompressionDecorator`, `AuthenticationDecorator` |
| Infrastructure | Composite | `GeoNode`, `GeoContainer`, `BuildingLeaf` |
| Governance | Chain of Responsibility | `ComplaintHandler`, `LocalStaff`, `Supervisor`, `CityManager` |
| Lighting | Flyweight | `SharedStreetLight`, `SharedStreetLightPool`, `UniqueStreetLight` |
| Policies | Interpreter | `PolicyExpression`, `PolicyContext`, `ZoneExpression`, `NoiceExceededExpression`, `AndExpression` |

---

## 📸 Screenshots

### ⚡ Telemeter Dashboard
<div align="center">

![Telemeter Dashboard](/assets/telemeter.png)

</div>

### 🏢 Infrastructure Dashboard
<div align="center">

![Infrastructure Dashboard](/assets/infrastructure.png)

</div>

### 📢 Governance Dashboard
<div align="center">

![Governance Dashboard](/assets/governance.png)

</div>

### 💡 Lighting Dashboard
<div align="center">

![Lighting Dashboard](/assets/lightning.png)

</div>

### 📜 Policies Dashboard
<div align="center">

![Policies Dashboard](/assets/policies.png)

</div>

---

## 🏁 Getting Started

### ✅ Prerequisites
- Java Development Kit (JDK)
- A Java EE compatible application server
- An IDE such as IntelliJ IDEA

### 🔧 Run the Project
1. Clone the repository.
2. Open the project in your IDE.
3. Build the project.
4. Deploy it to your application server.
5. Open the application's URL in a browser.

---

## 🔮 Future Improvements

- Replace the simulated encryption and compression with real algorithms
- Add more policy expressions (speed, air quality, bin level, pH level)
- Store data in a database
- Add user login and role-based access

---

## 🎓 Author

**Shenura Rasheen**

Developed for the Object Oriented Design Pattern II assignment.

---

<div align="center">

⭐ **If you like this project, give it a star!** ⭐

Made with ☕ and 💙

</div>