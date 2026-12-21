# مجتمع التأمين المصري

## Egyptian Insurance Community --- Platform Blueprint

**Project status:** Initial product and technical blueprint\
**Primary language:** Arabic (RTL)\
**Secondary language:** English (optional bilingual support)\
**Target market:** Egyptian insurance industry

------------------------------------------------------------------------

## 1. Project overview

**مجتمع التأمين المصري** is a public professional community platform for
people working in, studying, or interested in the Egyptian insurance
sector.

The platform will bring together insurance professionals, newcomers,
volunteers, recruiters, and learners through discussions, career
opportunities, volunteer initiatives, and professional development
resources.

### Core objectives

-   Create a professional online community for the Egyptian insurance
    sector.
-   Enable members to share knowledge and discuss insurance topics.
-   Connect professionals with career opportunities.
-   Organize volunteer teams and community initiatives.
-   Support learning and career development.
-   Provide a trusted place to discover insurance-related resources.

------------------------------------------------------------------------

## 2. Main navigation --- six tabs

Five sections have been defined. The sixth tab is intentionally left
**to be defined**.

  -----------------------------------------------------------------------
  \#                Section           Arabic label      Purpose
  ----------------- ----------------- ----------------- -----------------
  1                 General           النقاشات العامة   General community
                    Discussion                          conversations,
                                                        introductions,
                                                        questions, and
                                                        networking.

  2                 Community &       المجتمع وفرق      Volunteer
                    Volunteer Teams   المتطوعين         recruitment,
                                                        initiatives,
                                                        events, and team
                                                        activities.

  3                 Insurance Careers الوظائف والفرص    Vacancies,
                    & Opportunities   التأمينية         internships,
                                                        recruitment,
                                                        referrals, and
                                                        career
                                                        opportunities.

  4                 Learning & Career التعلم والتطوير   Courses,
                    Development       المهني            certifications,
                                                        educational
                                                        materials, and
                                                        professional
                                                        development.

  5                 Insurance         النقاشات          Medical
                    Discussions       التأمينية         insurance,
                                      المتخصصة          claims,
                                                        underwriting,
                                                        approvals,
                                                        policies, and
                                                        industry
                                                        knowledge.

  6                 To be defined     يحدد لاحقاً        The sixth section
                                                        is still open for
                                                        a separate
                                                        concept.
  -----------------------------------------------------------------------

### Section distinction

-   **General Discussion** is for broad community topics and networking.
-   **Insurance Discussions** is for technical and professional
    insurance subjects.

The sixth tab should be confirmed before finalizing navigation and
database categories.

------------------------------------------------------------------------

## 3. Access and membership model

The platform is **publicly accessible**. Visitors can browse public
content without creating an account.

Registration is open to anyone. Members should verify their email
address before using interactive features.

### User roles

  -----------------------------------------------------------------------------------
  Capability             Visitor             Member          Moderator          Admin
  --------------- -------------- ------------------ ------------------ --------------
  Browse                     Yes                Yes                Yes            Yes
  published                                                            
  public posts                                                         

  View public                Yes                Yes                Yes            Yes
  profiles                                                             

  Publish posts               No                Yes                Yes            Yes

  Comment and                 No                Yes                Yes            Yes
  react                                                                

  Join volunteer              No                Yes                Yes            Yes
  teams                                                                

  Publish                     No   Permission-based   Permission-based            Yes
  opportunities                                                        

  Moderate                    No                 No                Yes            Yes
  content                                                              

  Manage platform             No                 No            Limited            Yes
  settings                                                             
  -----------------------------------------------------------------------------------

Permissions must be enforced in Supabase Row Level Security (RLS), not
only by hiding interface controls.

------------------------------------------------------------------------

## 4. Member profiles

Profiles should support both basic community identity and optional
professional information.

### Basic profile

-   Display name
-   Profile photo
-   Short biography
-   City or governorate
-   Join date

### Optional professional profile

-   Current job title
-   Employer or company
-   Insurance specialty
-   Years of experience
-   Qualifications and certifications
-   Professional interests
-   LinkedIn profile URL

Professional fields should be optional. Members who are students, job
seekers, newcomers, or simply interested in insurance should also be
able to join.

Members should be able to control the visibility of selected profile
information.

------------------------------------------------------------------------

## 5. Core platform features

### 5.1 Community discussions

-   Create, edit, and delete own posts.
-   Comment on posts.
-   React to posts and comments.
-   Categorize posts by section and topic.
-   Search and filter discussions.
-   Report inappropriate content.
-   Support Arabic and English text.

### 5.2 Volunteer teams

-   Browse available teams and initiatives.
-   View team descriptions and activities.
-   Apply to join a team.
-   Manage team membership.
-   Publish team announcements and updates.
-   Assign team leaders or coordinators.

### 5.3 Careers and opportunities

-   Publish job vacancies, internships, and other opportunities.
-   Include company, job title, location, employment type, description,
    requirements, and application method.
-   Support moderation or approval before publication.
-   Mark expired or closed opportunities.
-   Allow members to save opportunities.
-   Optionally support applications through the platform in a later
    phase.

### 5.4 Learning and career development

-   Publish learning resources and educational materials.
-   List courses and professional certifications.
-   Organize content by specialty and difficulty.
-   Provide links to external learning resources.
-   Allow administrators or approved contributors to publish educational
    content.

### 5.5 Insurance discussions

Potential subjects include:

-   Medical insurance
-   Claims management and adjudication
-   Pre-authorization and utilization review
-   Medical underwriting
-   Policy wording and coverage
-   Provider networks
-   Life and general insurance
-   Regulatory and market developments

### 5.6 Sixth section

**Pending product decision.** Do not implement a final section until its
purpose and name are agreed.

Possible concepts previously considered:

-   Events and Networking
-   Insurance News and Updates
-   Insurance Tools and Resources

These are suggestions, not a confirmed decision.

------------------------------------------------------------------------

## 6. Recommended technology stack

  Layer                Technology
  -------------------- -------------------------------------------
  Frontend             React + Vite
  UI styling           Tailwind CSS
  Backend services     Supabase
  Database             Supabase PostgreSQL
  Authentication       Supabase Auth
  File storage         Supabase Storage
  Hosting              GitHub Pages
  CI/CD                GitHub Actions
  Source control       GitHub
  Language direction   Arabic RTL, with optional English support

### Architecture

``` text
                   Public visitors and members
                              |
                              v
                    GitHub Pages hosting
                       React + Vite
                              |
                  Supabase JavaScript SDK
                              |
                              v
                     Supabase project
                  /          |          \
                 /           |           \
          Auth service   PostgreSQL    Storage
              |          + RLS policies    |
         User sessions    Community data   Files
```

The frontend communicates directly with Supabase using the publishable
key (or legacy anon key where applicable).

**Never expose a Supabase service-role key or secret key in frontend
code, GitHub Pages, or public environment variables.**

------------------------------------------------------------------------

## 7. Proposed database structure

Use one Supabase project and a shared database. Organize the application
into related modules rather than creating a separate database for each
tab.

### 7.1 Identity and access

  Table                Purpose
  -------------------- -----------------------------------------------------
  `profiles`           Public and professional member profile information.
  `user_roles`         Roles such as member, moderator, and admin.
  `user_preferences`   User settings and preferences.

Supabase Auth remains the source of authentication identities. The
`profiles` table should reference the corresponding Auth user ID.

### 7.2 Community engine

  Table          Purpose
  -------------- --------------------------------------
  `posts`        Posts across community sections.
  `comments`     Comments and replies.
  `reactions`    Likes and other supported reactions.
  `categories`   Main sections and subcategories.
  `reports`      Member reports for moderation.

Use a shared posts engine. Each post should reference a section/category
rather than maintaining a separate discussion system for every tab.

### 7.3 Volunteer management

  Table               Purpose
  ------------------- ------------------------------------
  `volunteer_teams`   Teams, descriptions, and status.
  `team_members`      Membership and application status.
  `team_projects`     Initiatives and team projects.

### 7.4 Careers

  Table             Purpose
  ----------------- --------------------------------------------
  `companies`       Employer or organization information.
  `opportunities`   Vacancies, internships, and opportunities.
  `applications`    Optional in-platform applications.

The `applications` table can be postponed if applications initially use
external links or email.

### 7.5 Learning

  Table                  Purpose
  ---------------------- -----------------------------------------
  `courses`              Courses and training programs.
  `learning_resources`   Articles, documents, videos, and links.
  `certifications`       Professional certification information.

### 7.6 Platform services

  -----------------------------------------------------------------------
  Table                               Purpose
  ----------------------------------- -----------------------------------
  `notifications`                     In-platform notifications.

  `announcements`                     Official community announcements.

  `audit_logs`                        Administrative and
                                      security-relevant activity records.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 8. Security and moderation

Security should be designed before public launch.

### Supabase security requirements

-   Enable RLS on every table exposed through the Supabase Data API.
-   Allow anonymous visitors to read only published public content.
-   Require authenticated users to create posts, comments, and
    reactions.
-   Restrict members to editing or deleting their own content.
-   Enforce moderator and administrator permissions through trusted role
    data.
-   Do not use user-editable profile metadata as an authorization
    source.
-   Protect private user information with restrictive policies.
-   Apply appropriate Storage policies to uploaded images and documents.
-   Validate input and enforce sensible upload limits.
-   Add moderation workflows for reports and inappropriate content.

Role assignments must not be editable by ordinary members. Use trusted
server-controlled authorization data and carefully designed database
policies.

------------------------------------------------------------------------

## 9. Frontend project structure

Suggested initial structure:

``` text
egyptian-insurance-community/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── layout/
│   │   ├── navigation/
│   │   ├── posts/
│   │   ├── profiles/
│   │   └── shared/
│   ├── pages/
│   │   ├── Home/
│   │   ├── GeneralDiscussion/
│   │   ├── VolunteerTeams/
│   │   ├── Careers/
│   │   ├── Development/
│   │   ├── InsuranceDiscussion/
│   │   └── SixthSection/
│   ├── features/
│   │   ├── authentication/
│   │   ├── community/
│   │   ├── opportunities/
│   │   ├── learning/
│   │   ├── volunteers/
│   │   └── administration/
│   ├── services/
│   │   └── supabase.js
│   ├── hooks/
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

The `SixthSection` page is a placeholder until the sixth tab is defined.

------------------------------------------------------------------------

## 10. Deployment plan

### GitHub Pages

1.  Create the GitHub repository.
2.  Initialize the React + Vite project.
3.  Configure the Vite base path for the repository or custom domain.
4.  Add the Supabase project URL and publishable key as build-time
    variables.
5.  Configure GitHub Actions to install dependencies, build, and deploy.
6.  Configure client-side routing and a GitHub Pages fallback strategy.
7.  Test authentication redirects, page refreshes, and protected
    actions.

### Environment variables

Example `.env.example`:

``` env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

Use the currently recommended Supabase publishable key where available.
These frontend values are public by design; RLS is what protects the
database.

------------------------------------------------------------------------

## 11. Suggested implementation phases

### Phase 1 --- Foundation

-   Create the React + Vite project.
-   Establish the visual design system.
-   Build the responsive navigation and homepage.
-   Configure Supabase.
-   Implement registration, login, logout, and email verification.

### Phase 2 --- Member profiles

-   Create the profiles table and RLS policies.
-   Build profile creation and editing.
-   Add optional professional information.
-   Build public profile pages.

### Phase 3 --- Community engine

-   Implement posts, comments, and reactions.
-   Add section categories.
-   Add search, filtering, and reporting.
-   Build moderation tools.

### Phase 4 --- Specialized modules

-   Volunteer teams.
-   Careers and opportunities.
-   Learning resources.
-   Insurance-specific discussions.

### Phase 5 --- Administration and launch

-   Admin dashboard.
-   Moderation and reporting workflows.
-   Notifications.
-   Security and permission testing.
-   GitHub Pages deployment.
-   Mobile and RTL testing.

------------------------------------------------------------------------

## 12. Product decisions still open

  Decision                             Current status
  ------------------------------------ -------------------------
  Platform name                        مجتمع التأمين المصري
  Public browsing                      Confirmed
  Open registration                    Confirmed
  Email verification                   Recommended
  Basic profiles                       Confirmed
  Optional professional profiles       Confirmed
  First five tabs                      Defined
  Sixth tab                            Pending
  Arabic RTL interface                 Recommended
  English support                      Optional; confirm scope
  Opportunity publishing permissions   To be finalized
  Volunteer application approval       To be finalized
  Visual identity and logo             To be designed

------------------------------------------------------------------------

## 13. Initial product direction

Build the platform as one integrated React application backed by one
Supabase project.

Keep the discussion engine shared across sections, keep profile and role
management centralized, and implement each specialized area as a
separate feature module.

Prioritize a secure and usable foundation before adding advanced
features such as in-platform job applications, real-time notifications,
or complex team workflows.

**The next product decision is the purpose and name of the sixth tab.**
