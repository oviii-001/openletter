# Openletter Glossary

- **Letter**: A single anonymous message document stored in the Firestore `messages` collection (`body`, `category`, `senderAlias`, `surface`, `createdAt`, `reply`). Avoid calling it "tweet", "post", or "card" in domain logic.
- **Category**: The intent tag chosen by the sender when writing a Letter: `advice`, `question`, or `random`.
- **Surface**: The flat editorial color tone assigned to a Letter cell on the Wall: `paper`, `sand`, `sage`, `blush`, or `dusk`.
- **Reply**: The single optional owner response attached directly to a Letter (`body`, `repliedAt`), or `null` when unanswered.
- **Owner**: Ismam Hasan Ovi, authenticated via Firebase Auth Google Sign-In with verified email `ismamhasanovi@gmail.com`. Only the Owner may write a Reply or delete a Letter.
- **Wall**: The live public editorial grid displaying all Letters in reverse chronological order, filterable by Category.
