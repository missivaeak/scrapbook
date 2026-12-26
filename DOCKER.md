# Docker Hub publishing

Create `missivaeak/scrapbook-ws` in Docker Hub with the intended visibility. In GitHub, open **Settings → Secrets and variables → Actions** and add a repository secret named `DOCKERHUB_TOKEN`. Use a Docker Hub access token for `missivaeak` with read and write access. Keep the token out of the repository.

After the workflow is merged, a push to `main` or a manual run on `main` builds the Linux image and pushes `missivaeak/scrapbook-ws:sha-<full commit SHA>`. The current head of `main` also gets the `latest` tag. The workflow does not contact the VPS. Pull a commit tag to run a specific version.

Build locally with `docker build -t scrapbook-ws:local .`. Provide the same strong `JWT_SECRET` to both applications at runtime. Never pass it as a build argument.

The WebSocket server listens on port 8080. Mount a named volume at `/data` for SQLite. The container initializes a missing database from the build-time schema. Existing databases require separate migrations for schema changes.
