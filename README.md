# 🎫 Ticket Raising and Escalation Platform (MERN Stack)

A full-stack **MERN** application for managing support tickets within an organizational hierarchy.  
The system allows users to raise, track, and resolve tickets while automatically handling **escalations** using **BullMQ** and **Redis**.

---

## 🧠 Overview

This platform helps streamline internal ticket handling by:
- Allowing employees or users to raise tickets.
- Assigning tickets to department-level roles (Junior Associate → Senior Associate → Head of Department).
- Automatically escalating unresolved tickets based on time or priority.
- Using **Redis caching** for performance and **BullMQ queues** for asynchronous escalation handling.

---

## 🏗️ Project Structure


---

## ⚙️ Tech Stack

### **Frontend**
- ⚛️ React.js (Vite)
- 🎨 Tailwind CSS
- ⚡ Axios for API communication

### **Backend**
- 🟢 Node.js + Express.js
- 🍃 MongoDB + Mongoose
- 🔐 JWT Authentication
- ⚙️ Redis for caching user sessions and ticket lookups
- 📬 BullMQ for background job scheduling and escalation handling
- 🌐 dotenv for environment variables

---

## 🏢 Hierarchy & Escalation Rules

### 🧭 Organizational Roles
1. **Junior Associate** → Handles first-level tickets.  
2. **Senior Associate** → Handles escalated tickets if unresolved by Junior Associate.
3. **Manager** → Handles escalated tickets if unresolved by Senior Associate.   
4. **Head of Department (HOD)** → Final escalation level and department authority.  

Each department (e.g., IT, HR, Finance) can have:
- Only **one HOD**
- Multiple **Managers** **SAs** and **JAs** 

---

### 🔁 Escalation Flow

When a ticket is raised:
1. It is assigned to the **Junior Associate** of that department.  
2. If the JA does **not resolve it within a set time limit**, it is **escalated automatically** to the **Senior Associate**.
3. If still unresolved within the next time window, the **BullMQ worker** escalates it further to the **HOD**.
4. Notifications are sent automatically at each stage.

The **escalation logic** runs via:
- A background job managed by **BullMQ**.
- Redis as a **job queue and cache store**.
- A **worker file (`escalationWorker.js`)** that runs continuously to process pending escalations.

Example rule (configurable in worker):
```js
// If ticket is pending > 24 hours → escalate to Senior Associate
// If still pending > 24 hours total → escalate to HOD
