
## EssayRev

Overview

EssayRev is a peer-review web application where users can post essays and receive constructive feedback from others. Each user can write essays, share them publicly or privately with specific people, and review essays written by other users.

The app allows writers to:

Post essays with titles and content.

Choose the essay’s visibility — public (anyone can read), private (only the author), or shared (selected users with view, comment, or edit permission).

Receive reviews with ratings and comments.

View all essays they’ve written, essays shared with them, and public essays in one dashboard.

Reviewers can rate essays (1–5 stars), add comments, and earn “review points” for each feedback they provide. This encourages collaboration and helps users improve their writing.


## Data Model

The application stores Users, Essays, and Reviews.

  Each user can post multiple essays.

  Each essay can have multiple reviews.

  Essays can be public, private, or shared (visible only to selected users with a permission level).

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
  visibility: "shared", // "public", "private", or "shared"
  allowedViewers: [
    { user: ObjectId("userId1"), permission: "comment" }, // "view" | "comment" | "edit"
    { user: ObjectId("userId2"), permission: "view" }
  ],
  publicPermission: "view", // used when visibility is "public": "view" | "comment" | "edit"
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



## [Link to Commented First Draft Schema](src/db.mjs)
Schemas included: UserSchema, EssaySchema, ReviewSchema


## Wireframes

`/` – landing page introducing EssayRev and its core features  
![homepage](documentation/homepage.png)

`/signup` – page for creating a new user account  
![signup](documentation/signup.png)

`/signin` – page for logging in to an existing account  
![login](documentation/login.png)

`/dashboard` – main user dashboard with quick stats and recent activity  
![dashboard](documentation/dashboard.png)

`/essays/my` – page showing all essays created by the logged-in user  
![myessay](documentation/myessay.png)

`/essays/shared` – page displaying essays shared privately with the user  
![sharedessay](documentation/sharedessay.png)

`/essays/public` – page listing all public essays for browsing and review  
![publicessay](documentation/publicessay.png)

`/essays/add` – page for submitting a new essay (title and content; starts private)  
![addnewessay](documentation/addnewessay.png)

`/essays/edit/:id` – page for editing an existing essay  
![editessay](documentation/editessay.png)

`/essays/share/:id` – page for setting visibility and sharing permissions  
Reviews are posted from the shared/public essay pages via `POST /essays/:id/comment`.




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

Express setup with routes (`src/app.mjs`, `src/essays.mjs`, `src/auth.mjs`)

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

 ## Copyright

Copyright © 2025 Belema J. Debela. All rights reserved.

EssayRev was created by Belema J. Debela as an individual project. Original source code, documentation, and project materials in this repository belong to the author.

Third-party libraries and tools used in this project remain under their respective licenses.
