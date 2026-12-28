# Manual Testing Checklist

AbdulHaq Nafi Academy Library Management System

Run this checklist in the browser **before every commit** that changes `script.js`, `index.html` or `style.css`.
Tick a box only after you have seen the expected result with your own eyes.

---

## 0. Before you start

- [ ] `node --check script.js` printed **nothing** (if it prints anything, stop and fix it first).
- [ ] A fresh backup is saved in `E:\Projects` (never inside Git, it contains real member data).
- [ ] You will use **test records only** (fake names and emails such as `test.checklist@example.com`).
- [ ] You will **never** clear LocalStorage or reset a migration marker to make a test pass.

---

## A. Page basics

- [ ] The page loads and looks normal (green and gold design).
- [ ] The Console (F12) shows **no red errors**.
- [ ] Reloading the page keeps all data.

---

## B. Books

- [ ] Add a test book (title `Checklist Test Book`, author `Test Author`, ISBN `978-0-306-40615-7`, any category). A green success message appears.
- [ ] Adding the same ISBN again is refused with a red message.
- [ ] Adding a book with an invalid ISBN (for example `123`) is refused with a red message.
- [ ] Editing the test book (change the author) saves and shows the new author.
- [ ] Book search: typing part of the title shows only matching books; clearing the box shows all.
- [ ] Category filter narrows the list and "All Categories" restores it.

---

## C. Physical copies

- [ ] Add **1 copy** of the test book with a shelf location. The green message **stays visible**.
- [ ] The new copy shows its **permanent number** (`ACC-xxxx`), the next number after the previous highest.
- [ ] The copy row shows a **coloured status badge** ("Available" in green).
- [ ] **Edit Location** opens the dialog with accession number, title, condition and location filled in.
- [ ] Cancel and Esc close the dialog without changing anything.
- [ ] Saving with an **empty** location shows a red message and the dialog stays open.
- [ ] Saving a new location and condition updates the copy row, and it survives a reload.
- [ ] Deleting the test **book** while it still has a copy is refused with a red message.
- [ ] **Delete** (on the copy) opens the confirmation dialog; the cursor starts on **Cancel**.
- [ ] Confirming deletes the copy. The accession counter does **not** go down (the next new copy gets a **new** number, never the deleted one).
- [ ] Delete the extra test copies you made, then delete the test book. It now works because it has no copies.

---

## D. Members

- [ ] The member form has a **Membership Status** dropdown (Active / Inactive).
- [ ] Register `Test Member A` as **Inactive**. The card shows a grey "Inactive" badge, and it survives a reload.
- [ ] Edit it: the dropdown shows Inactive. Change to Active and update: the badge turns green.
- [ ] **Member search:** typing part of a name, email, phone or member ID (lower case works) narrows the list.
- [ ] A word nobody has shows "No members match your search."; clearing the box shows everyone.
- [ ] **Status filter:** Active shows active members, Inactive shows inactive members, All Members shows everyone.
- [ ] **Member numbers:** run `localStorage.getItem("libraryMemberCounter")` in the Console. It equals the highest member number.
- [ ] Delete `Test Member A` (the highest number). The counter stays the same.
- [ ] Register `Test Member B`. Its number is **new** (higher than A's), never A's number again.
- [ ] Delete `Test Member B`. Only your real members remain, and their numbers are unchanged.

---

## E. Dashboard and counts

- [ ] Dashboard totals (books, copies, members) match what the lists show.
- [ ] Totals update after adding or deleting a test record.

---

## F. Phone width

- [ ] Make the browser narrow like a phone: nothing sticks out sideways.
- [ ] Book cards, copy rows, member cards and both toolbars still look tidy.

---

## G. After testing

- [ ] All test records are deleted. Only real books, copies and members remain.
- [ ] Console shows no red errors.
- [ ] Only then: `git status`, `git add`, `git commit`, `git push`.

---

## Not testable yet (will be added with circulation)

- Borrowed and Overdue copies (red/blue badges, refusal to delete a borrowed copy).
- Inactive members and borrowing.

---

## Result log

Copy this block for each test session:

```
Date:
Commit tested:
Sections passed:
Sections failed (what was seen):
```
