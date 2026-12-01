// Where a Report a problem link goes: GitHub's own new-issue form, in the repository the page's
// text belongs to (src/layouts/Docs.astro, src/components/SiteFooter.astro).

/** The repositories a report goes to, by key. */
export const ISSUE_REPOS = {
  compiler: 'typeshade/typeshade',
  site: 'typeshade/web',
} as const;
export type IssueRepo = keyof typeof ISSUE_REPOS;

/** GitHub's own form for the repository. */
export const githubNewIssue = (repo: IssueRepo): string =>
  `https://github.com/${ISSUE_REPOS[repo]}/issues/new`;
