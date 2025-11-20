
## EssayRev

Overview

EssayRev is a peer-review web application where users can post essays and receive constructive feedback from others. Each user can write essays, share them publicly or privately with specific people, and review essays written by other users.

The app allows writers to:

Post essays with titles, tags, and content.

Choose the essay’s visibility — public (anyone can read and review) or private (only specific users can access).

Receive reviews with ratings and comments.

View all essays they’ve written, essays shared with them, and public essays in one dashboard.

Reviewers can rate essays (1–5 stars), add comments, and earn “review points” for each feedback they provide. This encourages collaboration and helps users improve their writing.


## Data Model

The application stores Users, Essays, and Reviews.

  Each user can post multiple essays.

  Each essay can have multiple reviews.

  Essays can be public or private (visible only to selected users).

  Each review references both the essay and the reviewer.

Example Documents

User:

```javascript
{
  username: "belwriter",
  email: "bel@essayrev.com",
  passwordHash: "hashed_password_here",
  points: 12, // points earned by reviewing essays
  createdAt: ISODate("2025-10-29T18:00:00Z")
}

```

Essay:

```javascript

{
  author: ObjectId("..."), // reference to User
  title: "The Ethics of AI",
  content: "Artificial intelligence is reshaping the future...",
  tags: ["AI", "ethics", "technology"],
  visibility: "private", // or "public"
  allowedViewers: [ObjectId("userId1"), ObjectId("userId2")],
  avgRating: 4.5,
  createdAt: ISODate("2025-10-29T18:00:00Z")
}
```

Review :
```javascript
{
  essay: ObjectId("essayId"),
  reviewer: ObjectId("userId"),
  rating: 5,
  comment: "Excellent structure and clarity!",
  createdAt: ISODate("2025-10-29T19:00:00Z")
}
```



## [Link to Commented First Draft Schema](db.mjs)
Schemas included: UserSchema, EssaySchema, ReviewSchema


## Wireframes

/homepage – landing page introducing EssayRev and its core features  
![homepage](documentation/homepage.png)

/signup – page for creating a new user account  
![signup](documentation/signup.png)

/login – page for logging in to an existing account  
![login](documentation/login.png)

/dashboard – main user dashboard with quick stats and recent activity  
![dashboard](documentation/dashboard.png)

/myessay – page showing all essays created by the logged-in user  
![myessay](documentation/myessay.png)

/sharedessay – page displaying essays shared privately with the user  
![sharedessay](documentation/sharedessay.png)

/publicessay – page listing all public essays for browsing and review  
![publicessay](documentation/publicessay.png)

/addnewessay – page for submitting a new essay (title, content, tags, visibility)  
![addnewessay](documentation/addnewessay.png)

/editessay – page for editing an existing essay  
![editessay](documentation/editessay.png)

/addreview – page for reviewing another user’s essay (rating + comment)  
![addreview](documentation/addreview.png)




## Site map

/sitemap – overview diagram of all pages and navigation flow  
![sitemap](documentation/sitemap.png)

## User Stories or Use Cases

User Stories / Use Cases

  As a non-registered user, I can create an account to use EssayRev.

  As a registered user, I can log in to my dashboard.

  As a user, I can create a new essay by filling out a form.

  As a user, I can choose to make an essay public or share it privately with selected users.

  As a user, I can view essays shared with me and all public essays.

  As a user, I can post a review on another user’s essay.

  As a user, I can view reviews left on my essays.

  As a user, I can edit or delete my essays.


## Research Topics

(2 points) Tailwind CSS – used to create responsive and modern UI with custom typography for essay readability.

(2 points) ESLint + Vite integration – automatic linting on save to maintain consistent code style.

(3 points) Unit testing with Vitest – for testing models and service logic (EssayService, ReviewService).

(5 points) Functional testing with Playwright – simulates user flows like login, posting, and reviewing essays.

Total: 12 points (only 10 required)



## Link to Initial Main Project File

Includes:

Express setup with routes (index.mjs, essays.mjs, auth.mjs)

MongoDB connection via mongoose

Session handling via express-session and connect-mongo

Template rendering via hbs

## Annotations / References Used

Express.js Documentation
 – for route and middleware setup.

Mongoose Docs
 – for defining and managing MongoDB schemas.

Tailwind CSS Guide
 – for UI design and layout.

Vitest Official Docs
 – for writing unit tests.

Playwright Docs
 – for end-to-end testing setup.

Milestone 04 - Final Project Documentation
===

NetID
---
bjd8427

Name
---
Belema J. Debela

Repository Link
---
https://github.com/nyu-csci-ua-0467-001-002-fall-2025/final-project-belemako

URL for deployed site 
---
Not deployed; run locally with `npm install` then `npm run dev`.

URL for form 1 (from previous milestone) 
---
http://localhost:3000/signup

Special Instructions for Form 1
---
Start the local server, visit the link above, and submit a unique username/email/password to create an account.

URL for form 2 (for current milestone)
---
http://localhost:3000/essays/share/:id (navigate via “Share” button from My Essays)

Special Instructions for Form 2
---
Log in, go to “My Essays”, click “Share” on an essay, and choose visibility + permission before submitting. Replace `:id` with the essay’s actual ID if navigating directly.

URL for form 3 (from previous milestone) 
---
http://localhost:3000/essays/add

Special Instructions for Form 3
---
Requires authentication. After logging in, fill out the title/content fields and submit to create an essay.

First link to github line number(s) for constructor, HOF, etc.
---
https://github.com/nyu-csci-ua-0467-001-002-fall-2025/final-project-belemako/blob/main/src/app.mjs#L14-L40

Second link to github line number(s) for constructor, HOF, etc.
---
https://github.com/nyu-csci-ua-0467-001-002-fall-2025/final-project-belemako/blob/main/src/essays.mjs#L119-L134

Short description for links above
---
- ActivityTracker is an ES6 class that encapsulates session-backed recent-activity storage.
- The reduce helper groups reviews by essay ID to attach comments before rendering.

Link to github line number(s) for schemas (db.js or models folder)
---
https://github.com/nyu-csci-ua-0467-001-002-fall-2025/final-project-belemako/blob/main/src/db.mjs#L1-L110

Description of research topics above with points
---
- 2 points – Tailwind CSS for the dashboard/auth/homepage layouts and typography.
- 2 points – ESLint + Vite integration for lint-on-save and dev server tooling.
- 3 points – Unit testing with Vitest for User and Essay models.
- 5 points – Functional testing with Playwright covering signup/login/share/review flows.

Links to github line number(s) for research topics described above (one link per line)
---
https://github.com/nyu-csci-ua-0467-001-002-fall-2025/final-project-belemako/blob/main/src/views/dashboard.hbs#L1-L114
https://github.com/nyu-csci-ua-0467-001-002-fall-2025/final-project-belemako/blob/main/eslint.config.js
https://github.com/nyu-csci-ua-0467-001-002-fall-2025/final-project-belemako/blob/main/tests/unit/userModel.test.mjs
https://github.com/nyu-csci-ua-0467-001-002-fall-2025/final-project-belemako/blob/main/tests/playwright/publish-and-review-flow.test.js

Optional project notes 
--- 
- Requires a MongoDB connection string in `DSN` and `SESSION_SECRET` env vars before starting.
- Set `BASE_URL` when running Playwright tests if the server is not on `http://localhost:3000`.

Attributions
---
See source code comments.
