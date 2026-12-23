---
name: deploy-to-production
description: Deploy Hyppykeli to production at https://hyppykeli.fi, verify the release, or roll it back. Use when asked to deploy, release or publish the site, or when asked how production deployment works.
---

# Deploy to production

Netlify hosts https://hyppykeli.fi and deploys every push to `main` on GitHub
(`esamattis/hyppykeli`). There is no deploy command. Cloudflare provides the DNS,
the `www` redirect and analytics. `hyppykeli.service` is only the local copy of
the app; restarting it does not deploy anything.

The GitHub Actions workflow only runs checks. Do not assume that a failing check
stops the Netlify deploy: run the checks before pushing.

Pushing to `main` releases to real users. Do it only when the user has asked for
a deploy.

## Netlify build settings

`netlify.toml` sets the build command, the publish directory and the Node
version. It overrides the Netlify dashboard for the commits that contain it.
Change the settings there, not in the dashboard. When updating Node, change
`NODE_VERSION` together with `devEngines.runtime` in `package.json`.

The dashboard still has the settings of the version before the Vite port: the
build command is `true`, which does nothing, and the publish directory is not
set, so the repository root is published. Never deploy the Vite version without
`netlify.toml`: the deploy would look successful but break the site, because
browsers cannot run the TypeScript sources.

`public/_headers` and `public/_redirects` are also Netlify configuration. The
build copies them to the root of `dist`.

Deploy logs are public, so builds must never print secrets.

To see which version is live, look at the scripts of the landing page. The Vite
version loads them from `/static/`, the old one from `/src/`:

```sh
curl -fsS https://hyppykeli.fi/ | grep -oE 'src="/[^"]+"'
```

## Deploy

1. Check that the worktree is clean, and review what will be released:

    ```sh
    git status --short
    git fetch origin
    git log --oneline origin/main..HEAD
    ```

2. Run the checks. `test` also formats files, so commit any changes it makes.

    ```sh
    mise exec -- pnpm test
    mise exec -- pnpm run build
    ```

3. Get the commits to `main`, by merging a pull request or by pushing `main`.
   Never force push `main`. Auto publishing is on, so the release goes live as
   soon as the Netlify build succeeds.

    Use a pull request when changing `netlify.toml`, Node, pnpm or the build. If
    deploy previews are enabled in Netlify, check the preview before merging.

4. Wait for Netlify to finish and verify the release.

## Verify

Build the released commit locally, then compare the hashed file names with the
live site. No output from `diff` means that they match:

```sh
diff <(grep -oE '/static/[^"]+' dist/index.html | sort) \
    <(curl -fsS https://hyppykeli.fi/ | grep -oE '/static/[^"]+' | sort)
diff <(grep -oE '/static/[^"]+' dist/dz/index.html | sort) \
    <(curl -fsS https://hyppykeli.fi/dz/ | grep -oE '/static/[^"]+' | sort)
```

If they still differ after a few minutes, the build may have failed or produced
different hashes. The deploy log is in the Netlify dashboard; ask the user to
check it. Report the deploy as done only after the live site has been verified.

## Roll back

Revert the faulty commits on `main` with `git revert` and push. For a faster
rollback, the user can publish an earlier deploy from the Netlify dashboard. The
revert is still needed, because the next push would release the fault again.
