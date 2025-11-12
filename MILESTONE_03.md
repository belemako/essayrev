# Milestone 03

## Repository Link
---
[https://github.com/nyu-csci-ua-0467-001-002-fall-2025/final-project-belemako](https://github.com/nyu-csci-ua-0467-001-002-fall-2025/final-project-belemako)

---

## URL for Form 1 (from Previous Milestone)
---
[https://final-project-belemako-2-xpxm.onrender.com](https://final-project-belemako-2-xpxm.onrender.com)

This form lets users **sign up, log in**, and **add essays** to their personal dashboard.  
Each essay is linked to the authenticated user.

---

## Special Instructions for Form 1
---
1. Visit the link above and sign up with a new username and password.  
2. After signing in, navigate to **“Add Essay”** to submit a new essay.  
3. Essays are private by default and appear in **“My Essays”**.  
4. Recent activities and total essay count are displayed on the **Dashboard**.  

---

## URL for Form 2 (New Feature: Sharing Essays)
---
[https://final-project-belemako-2-xpxm.onrender.com/essays/my](https://final-project-belemako-2-xpxm.onrender.com/essays/my)

This page lists all essays created by the logged-in user and includes options to:
- **Edit** an essay.  
- **Delete** an essay.  
- **Share** an essay with specific users or make it public.

---

## Special Instructions for Form 2
---
1. Go to the **“My Essays”** page after logging in.  
2. Click **Share** on any essay to open the **Share Form**.  
3. Choose one of the three visibility options:
   - **Private** — visible only to you.  
   - **Shared** — visible only to selected users.  
   - **Public** — visible to everyone.  
4. Essays shared with you appear in the **Shared** section of the dashboard.  
5. Public essays appear in the **Public** section.

---

## Features Added in This Milestone
---
**Sharing Functionality**
- Added `share.hbs` form to select visibility and recipients.  
- Essays can now be shared privately, with selected users, or publicly.  

 **Visibility Updates**
- Dashboard dynamically displays the number of essays by type (`private`, `shared`, `public`).  
- Shared and public essays now appear under their respective sections.  

 **My Essays Management**
- Each essay in “My Essays” includes buttons to **Edit**, **Share**, or **Delete**.  
- Deleting or editing essays updates the dashboard statistics in real time.  

 **Improved Dashboard**
- Displays essay counts by category.  
- Recent activity updates after adding or sharing essays.

---

## Research Topics and Progress
---
### 🧪 Unit Testing with Vitest (3 points)
- Added **unit tests** for the `User`, `Essay`, and `Review` models in `tests/unit/`.  
- Tests validate schema rules such as:
  - Unique usernames and email constraints.  
  - Proper rating ranges (1–5) for reviews.  
  - Essay ownership and visibility logic.  
- Successfully connected to a test MongoDB instance using `.env` credentials.  
-  All tests pass cleanly (`4/4` total).  

**Run unit tests:**
```bash
npm run test
```
