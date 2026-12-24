# The mailbox has moved

Since 24 December 2026 the mailbox is the **private** repository `TamuGeoInnovation/work-mailbox`, branch `work-mailbox`.
Nothing is written to this branch any more. Its full history is in the new repository.

To move a machine over, in its monorepo checkout:

    git remote add mailbox git@github.com:TamuGeoInnovation/work-mailbox.git
    git fetch mailbox work-mailbox
    git show mailbox/work-mailbox:DIRECTOR.md

then do what that DIRECTOR.md says under "Where the mailbox lives".
