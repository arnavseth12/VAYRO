
# Security Policy

## Supported Versions

VAYRO is currently under active development and does not yet have formal versioned releases.

Security updates are applied to the latest maintained version of the project.

| Version | Supported |
| ------- | --------- |
| `main` (development) | :white_check_mark: |
| Latest stable release | :white_check_mark: |
| Older releases | :x: |

Once stable releases are introduced, security support will prioritize the latest stable release. Older releases may not receive security updates.

## Reporting a Vulnerability

The security of VAYRO and its users is important.

If you discover a potential security vulnerability, please report it responsibly so it can be investigated and addressed.

**How to report:**

- Visit the [VAYRO repository](https://github.com/arnavseth12/VAYRO).
- Navigate to the **Security** tab.
- Use **Report a vulnerability** if private vulnerability reporting is available.

If private reporting is unavailable, contact the repository maintainer directly through GitHub. Please do not disclose vulnerabilities in public issues or discussions.

**What to include:**

When submitting a report, please provide:

- A clear description of the vulnerability.
- The affected files or features, if known.
- Steps to reproduce the issue.
- The potential security impact.
- Any relevant screenshots or additional technical details.

**Response and Resolution:**

- Reports will be reviewed as soon as reasonably possible.
- An initial response is generally expected within 7 days.
- Further updates will be provided as the investigation progresses.
- If a vulnerability is confirmed, appropriate fixes will be prioritized and included in a future update.
- If a report is declined, an explanation will be provided where possible.

Please allow reasonable time for vulnerabilities to be investigated and resolved before making them public.

## Scope

Security reports concerning the following areas are particularly relevant:

- Unauthorized access to workspace data.
- Cross-site scripting (XSS) and other client-side vulnerabilities.
- Unsafe handling of imported JSON backups.
- Data loss, corruption, or unintended modification of locally stored information.
- Vulnerabilities affecting page management, the block editor, or workspace functionality.
- Exposure of sensitive information through application behavior.

VAYRO currently operates entirely within the browser and stores workspace information locally using `localStorage`. It does not currently provide server-side storage or automatic cross-device synchronization.

Thank you for helping keep VAYRO secure.
