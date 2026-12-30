# Pages deployment runtime review, December 30, 2026

The manual Pages workflow and its narrow allowlist now pin `actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346`. GitHub's [v5.0.1 release](https://github.com/actions/deploy-pages/releases/tag/v5.0.1), inspected in the in-session browser on December 30, links that exact commit. Its [action definition](https://github.com/actions/deploy-pages/blob/368f82528645a54fb793d4d04e342629a3f51346/action.yml) specifies `using: 'node24'` and retains the `artifact_name` input and `page_url` output used here.

The prior successful deployment's forced Node 24 warning is historical. This maintenance replaces the action that requested Node 20; it does not add a workflow, trigger, runner, permission, dependency-installation, build or test step. Existing main/actor/environment guards and reviewed-artifact checks remain in place.

## Local checks

The workflow diff contains only the exact deploy-pages pin replacement. The policy remains a four-entry exact-commit allowlist, including the existing upload dependency. The configured deployment action is present in that list. The workflow retains only `workflow_dispatch`, Ubuntu 24.04, empty top-level permissions and the existing restricted deployment job. JSON and formatting checks pass.

Actions was disabled when the change was reviewed. Pages continues to use the workflow source. This source commit does not publish the site or execute the action. Any subsequent manual free deployment and its real result are recorded in that publication's receipt; build/test CI remains off.
