# marshaltaylor

Marshal Taylor's website: a Django REST API (`server/`) behind a SvelteKit front end (`client/`), served by nginx-proxy with Let's Encrypt certificates. It's built on the same stack as calyps (lem).

## Local development

```bash
docker compose up --build
```

- Site: http://localhost:3000
- API: http://localhost:8000 (admin at `/admin/`; the dev entrypoint creates `admin` / `password`)
- The debugger attaches on port 8001 (see `.vscode/launch.json`)

## First deploy

1. Point DNS for `marshaltaylor.com`, `www.marshaltaylor.com` and `api.marshaltaylor.com` at the server, and install Docker on it.
2. On the server, create `/root/marshaltaylor` and copy in each `.example` file without the `.example` suffix, with real secrets filled in:
   - `server/.env.prod`
   - `server/.env.prod.db`
   - `server/.env.prod.proxy-companion`
   - `client/.env.prod`
3. Run `./deploy.sh` from this folder.

## Deploying

```bash
./deploy.sh                          # to marshaltaylor.com
DEPLOY_HOST=203.0.113.5 ./deploy.sh  # somewhere else
```

The images are built locally and streamed to the server over SSH. Building on the server can run it out of memory. Before restarting, the script backs up the database to `/root/marshaltaylor/backups/`. Migrations and `collectstatic` run when the server container starts.

## Useful commands (on the server, in /root/marshaltaylor)

```bash
docker compose -f docker-compose.prod.yml logs -f
docker compose -f docker-compose.prod.yml exec server python manage.py createsuperuser
docker compose -f docker-compose.prod.yml exec acme-companion /app/force_renew   # max 5 per week per domain
```

Reference: https://testdriven.io/blog/django-lets-encrypt/
