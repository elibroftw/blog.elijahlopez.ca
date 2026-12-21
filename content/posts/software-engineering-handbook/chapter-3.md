---
title: "SWE Handbook Chapter 3 - Version Control System (Git)"
date: 2026-12-21T14:55:03+05:30
publishDate: 2026-12-21T14:55:03+05:30
tags:
    - swe-handbook
    - git
    - programming
summary: "An introduction to Git as a distributed version control system for archiving, collaboration, and recovery. Covers installation, SSH authentication, basic operations, Git's internal database structure, merge conflicts, rebasing, automating tasks with Git hooks, and some cheat codes."
aliases: ["/posts/software-engineering-handbook/chapter-3"]
---

Due to the rise and efficacy of AI-prompt programming, rather than keeping my software engineering handbook notes for myself, I will be publishing each chapter whenever I feel it is a relevant time to publish. Today happens to be that day for chapter 3 to be published.

---

You've learned how to program or have started using AI to program on your behalf. Now it's time to learn how to archive, back up, and enable collaboration of your code that is currently sitting only on your machine.

> Cursor f*ck up my 4 months of works

\- [smartest vibecoder on r/cursor](https://www.reddit.com/r/cursor/comments/1inoryp/cursor_fck_up_my_4_months_of_works/) (Feb _2025_)

{{< toc >}}

## Purpose of a Version Control System

- Archiving versions of source code
- Maintaining historical information
- Enable collaboration
- Recovery
- Conserve disk space since there is only one central point and VCS uses compression
- [`git`](https://git-scm.com/) is a distributed version control system

[GitHub](https://github.com/) is a webapp to host git repositories and your software projects. GitHub is the defacto way to showcase software side projects you've worked on. An alternative for data-ownership and privacy-caring folks is [Forgejo](https://forgejo.org/) which is open-source and can be **self-hosted**.

Fun fact: I got my first job because of code I published on GitHub

## Installing Git

Install git using your package installer. On Windows,  you can use `winget search git -n 5` and then `winget install Git.Git`.

## SSH Keys

When you onboard for jobs in the industry, unless you are working as a developer for a company that is 100% open-source, you will most likely need to provide someone with a public SSH key.

Follow [GitHub: Generating a new SSH key](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent#generating-a-new-ssh-key)

To learn how to passwordless SSH into a remote machine, you can follow my blog post [How to SSH into VirtualBox](/posts/ssh-virtualbox) which showcases how to copy your **public** (NOT YOUR PRIVATE) ssh key into the `.ssh/authorized_keys` file on the remote machine.

## Git Operations

- `git init .`
  - Initialize the current directory as a git repo
- `git init new-project`
  - Creates a new local repo in the folder new-project
- `git clone`
  - Cloud repo → Local repo
- Local
  - `git log`: view the log of the checked out revision
  - `git branch`: use to create a new branch
  - `git tag`: view tags
  - `git switch`  : use to switch branches
  - `git checkout` : use to checkout a commit
  - `git restore -s  --` : if you want a file to be restored to its version at another commit
- `git diff [--staged]`
- `git add FILE`
- `git reset FILE` to remove changes
- `git bare repository server`
- `git init --bare`

### Problems with Merging

- if you merge a branch that points to an older commit:
  - could cause conflicts in the default branch
  - messes up the log because commits will have multiple parents (not that important)
- solution: git rebase
  - want to move the head to the latest of a branch
  - read my website's cheat codes

### Git Database

- objects
  - Blob
    - A file being tracked by git
  - Tree
    - A directory tracked by git
    - Contains a list of blob and trees
  - Commit
    - A reference to a state being tracked by Git
      - Refers to a tree object
- refs
  - heads
    - what commit each branch points to
    - HEAD
      - A reference to the current branch that is checked out
      - May refer to a commit if we are in a detached HEAD state
  - remotes
    - branches that are being tracked
  - tags
    - what commit each tag corresponds to
    - tags are IMMUTABLE

```sh
git cat-file -t COMMIT
git cat-file -p COMMIT
```

Can then find the blob we are looking for.

## Git Hooks

- Script to run when particular events occur on client or server side
- chmod u+x ./.git/hooks/commit-msg.sample

Even if the software project build system enforces enabling hooks (e.g. husky for nodejs projects), git server hooks should always be used for verification.

- Problems with client-side hooks
  - not everyone will enable it
  - bad actors can turn off client-side hooks
- Solution: [server-side hooks](https://git-scm.com/book/en/v2/Customizing-Git-Git-Hooks#_server_side_hooks)

Fortunately we are in an age where platforms like GitHub offer abstracted git server-side hooks (e.g. Github Actions and Forgejo Actions), and offer features where you can run scripts, use plugins, use secrets, and interact with APIs on different events like pushing updates to the server repository (origin).

Hook name |  Description | Args
--------------- | ---------------- | --------
pre-receive | First script to run after a push from a client. Args are a list of references that are being pushed from stdin | NONE
update     | Run once for each branch that was updated. | BRANCH_NAME BRANCH_SHA-1_OLD BRANCH_SHA-1_NEW. Rejects only per branch.
post-receive | Runs after update completion, can be used to broadcast or create a new change | ???

### Tutorial Enforce Code Quality Before Push Using Pre-Commit Hooks

In the era of AI and CI, pre-commit hooks can be used to save time and money. As a programmer we aren't concerned about automation server spend, which is where pre-commit hooks can be useful. Since pre-commit hooks need to be enabled on the client-side, READMEs have to explicitly tell the user (or agent) to enable them or projects can use frameworks that auto-enable them like [Lefthook](https://github.com/evilmartians/lefthook) does for "Node.js, Ruby, Python, and many other types of projects."

1. Pre-Commit pass linting
2. Pre-Commit pass formatting
3. Pre-Commit pass type checking (will it compile?)
4. Pre-Commit pass tests
5. Pre-Commit LLM Reviewer (use grep for returning an exit code)

## Advanced Git Tips

Over the years, I've had to do very specific things using git. No joke, I used to just copy paste from [my website's resources page](https://web.archive.org/web/20261028144652/https://elijahlopez.ca/resources/#git-advanced-tips) which lists them.

1. Signing git commits with ssh keys.

Assuming you already have an ssh key
```
git config --global gpg.format ssh
git config --global user.signingkey C:\Users\maste\.ssh\id_ed25519.pub
```

2. fix CRLF on Windows

- Use LF line endings in your IDE (if you use Windows)
- Set autocrlf to input (check-out as is, check-in as is) `git config --global core.autocrlf input`
- If you have already checked out some repositories, ensure you have no unchanged changes and run: `git rm --cached -r . && git reset --hard`

3. Troubleshooting .gitignore

If your `.gitignore` is not working as expected, it's often because the files were already committed or there's an encoding issue. See my guide on [.gitignore Not Working](/posts/gitignore-not-working).

4. Enable [diff3](https://blog.nilbus.com/take-the-pain-out-of-git-conflict-resolution-use-diff3/)

5. Pasting diffs to apply code patches from other people.

Although you can use git apply for patch files, you can also simply paste the diff after running

`git apply -`

6. To print only the current branch name

`git rev-parse --abbrev-ref HEAD`

7. To reorder and "squash" commits

Ensure you do not have the default branch checked out

`git rebase --interactive $UNTOUCHED_COMMIT`

if you want to rebase the last n commits (2 in my case), you can run `git rebase -i HEAD^^` where the number of ^ corresponds to _n_. In the editor that opens up, type "squash" (in place of "pick") to merge a commit with its predecessor (the commit listed above it).

`git push --force`

8. If you are on a non-collaborating branch, and want to group your changes (committed and working) differently

First pick a commit you don't want to touch: `git reset $UNTOUCHED_COMMIT`

If you are resetting to the local HEAD of the branch you are merging from, you can use this instead:

`git reset $(git log main --format=%H | head -1)`

Commit your changes as desired: `git push --force`

9. If you want to sync with a remote branch that had its history rewritten (e.g. coworker force pushed) and you have commits on local but not on the remote (i.e. git rebase --hard will not work). --hard gets rid of your local commits.

`git reset --hard "@{u}"` of commits that were updated to the repository reference logs Shows

`git reflog --before=2024-10-23T21:41:24.107351Zw`

10. [Git Trailers (reading)](https://alchemists.io/articles/git_trailers)

11. Make a shell file executable once it has been staged or committed

`git update-index --chmod=+x foo.sh`

12. Updating the date of an commit amendment (commit --amend).

Linux

`git commit --amend --date "$(date -R)"`
Windows & MacOS

`git commit --amend --date "$(date)"`

13. See remote info, including the default branch

`git remote show origin`

14. Changing the remote origin (useful for when you clone before you fork)

`git remote remove origin ; git remote add origin https://github.com/elibroftw/RSSHub`

15. Reset a file to a commit SHA

`git checkout $COMMIT_SHA -- path/to/file`

16. Revert the last 3 commits in a single commit (avoids reverting manually in reverse)

`git revert --no-commit HEAD~3..`

17. How can I effectively rebase B off A so that it looks like B started from A? Assuming you want to move exactly one commit:

`git rebase --onto A B~ B`

If you want to move more then one commit use:

`git rebase --onto A old_A B`
.
`git rebase -i $(git merge-base origin/HEAD HEAD)`

19. Store format only commits in .git-bame-ignore-revs, then configure git blame to ignore those commits.

`git config blame.ignoreRevsFile .git-blame-ignore-revs`

## Lab Tutorial Workflow

Create a git repository called playground, push to GitHub, create a branch, commit your programming notes thus far, like the tutorials you were asked to program. For the shell script, read my advanced git tips to ensure that it remains executable.

--- 

Chapter 4 - Introduction to Software Projects (not published)
