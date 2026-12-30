# Marketplace AI Knowledge Base

**Project:** B2B materials marketplace  
**Status:** Initial documentation draft based on the workflow and answers supplied by the project team.  
**Important:** These documents describe current project behavior. They are not legal advice and should be reviewed and approved by the project team before being treated as binding legal policies.

## Folder guide

- `policies/`: official platform policies and operating terms.
- `guidelines/`: practical instructions for companies using the marketplace.
- `platform/`: factual descriptions of current platform features and workflows.
- `ai/`: instructions for the AI assistant, including what it must not assume.
- `faq/`: reusable answers to common questions.

## Confirmed project facts

1. Accounts represent companies, not individual consumer accounts.
2. Registration uses a work email and email verification.
3. Companies complete a company profile.
4. Sellers can publish listings immediately; no admin approval is currently required.
5. No platform-defined prohibited-material list has been established yet.
6. Listings do not expire automatically.
7. Sellers must set a price for each listing.
8. Using the marketplace and listing materials are free.
9. Any company can contact any seller; no contact restriction is currently defined.
10. There is currently no admin/moderation process or company suspension workflow.
11. There is currently no reporting system; companies cannot report listings or other companies through the platform.
12. Sellers can pause a listing or mark it as sold.
13. The marketplace connects companies. Negotiation and deal arrangements are made directly between the companies.
14. The marketplace does not provide a platform-managed refund process.

## Important limitations

The team has not yet defined:
- Required company profile fields or document verification beyond work-email verification.
- A formal prohibited-materials list.
- A listing review, moderation, reporting, suspension or appeal process.
- A platform dispute-resolution or mediation process.
- Payment, delivery, returns or cancellation procedures between companies.
- Detailed copyright complaint and takedown procedures.
- Data retention, deletion and privacy-rights procedures.
- Governing law, jurisdiction or legally approved terms.

The AI must say when these details are not defined. It must not invent answers or present assumptions as official policy.

## File format

Use Markdown (`.md`) for human-readable policies and guidance. The AI service can load these files from the backend repository and retrieve relevant sections. Keep live listing/company information in the existing database and expose it through authenticated, permission-checked APIs rather than copying it into these documents.
