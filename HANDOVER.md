# Shop website: handover notes

## Change shop details
Open `js/config.js` and edit: shop name, address, opening hours, WhatsApp number, Facebook link.

## Admin panel
- Go to `/admin/login.html` on the live site.
- The login is a username and password. The developer gives you these privately.
- Change the password right after your first login (Supabase dashboard > Authentication > Users).
- Public sign ups are turned off, so nobody else can create an account.

## Database security
`supabase/security.sql` was run in the Supabase SQL Editor. It makes the catalog readable by
everyone but editable only by the admin account. If you ever replace the admin user, the
policies must be updated with the new user's ID (ask your developer).

## Publishing a clean copy (no old history)
Copy the project folder to a new place, then run:
    git init && git add -A && git commit -m "Initial commit"
and push to a new private repository.

## Files kept out of the repository
The design blueprint PDF and two reference images are not tracked in git. Keep them locally.
