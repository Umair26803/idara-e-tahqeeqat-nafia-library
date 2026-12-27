/* =========================================
   1. INITIAL BOOK DATA
========================================= */

const defaultBooks = [
    {
        id: "book-001",
        title: "Talk to Allah",
        author: "Ayesha Syahire",
        category: "Islamic Studies",
        isbn: "971-0624122183",
        status: "Available"
    },
    {
        id: "book-002",
        title: "The Alchemist",
        author: "Paulo Coelho",
        category: "Fiction",
        isbn: "981-0926377843",
        status: "Available"
    },
    {
        id: "book-003",
        title: "Rich Dad Poor Dad",
        author: "Robert Kiyosaki",
        category: "Finance",
        isbn: "978-1473639421",
        status: "Available"
    },
    {
        id: "book-004",
        title: "The Psychology of Money",
        author: "Morgan Housel",
        category: "Finance",
        isbn: "978-0857197689",
        status: "Available"
    }
];


/* =========================================
   2. INITIAL MEMBER DATA
========================================= */

const defaultMembers = [
    {
        id: "member-001",
        name: "Muhammad Ahmed",
        memberId: "MBR-0001",
        email: "ahmed@example.com",
        phone: "03001234567",
        membershipDate: "2026-12-03",
        status: "Active"
    },
    {
        id: "member-002",
        name: "Ayesha Khan",
        memberId: "MBR-0002",
        email: "ayesha@example.com",
        phone: "03111234567",
        membershipDate: "2026-12-03",
        status: "Active"
    }
];


/* =========================================
   3. STORAGE KEYS
========================================= */

const BOOK_STORAGE_KEY = "libraryBooks";
const MEMBER_STORAGE_KEY = "libraryMembers";
const BOOK_COPIES_STORAGE_KEY = "libraryBookCopies";

const BOOK_COPIES_MIGRATION_KEY =
    "libraryBookCopiesMigrationV1";

// Remembers the last accession number handed out. It only ever goes up.
const ACCESSION_COUNTER_KEY = "libraryAccessionCounter";
const MEMBER_COUNTER_KEY = "libraryMemberCounter";

/* =========================================
   4. DOM ELEMENTS
========================================= */

// Book form elements

const bookForm = document.getElementById("bookForm");

const bookTitleInput = document.getElementById("bookTitle");
const bookAuthorInput = document.getElementById("bookAuthor");
const bookISBNInput = document.getElementById("bookISBN");
const bookCategoryInput = document.getElementById("bookCategory");

const editingBookIdInput =
    document.getElementById("editingBookId");

const bookSubmitButton =
    document.getElementById("bookSubmitButton");

const cancelEditButton =
    document.getElementById("cancelEditButton");

const bookMessage =
    document.getElementById("bookMessage");

const bookList =
    document.getElementById("bookList");

const recentBooksList =
    document.getElementById("recentBooksList");

const bookSearch =
    document.getElementById("bookSearch");

const searchButton =
    document.getElementById("searchButton");

const categoryFilterSelect =
    document.getElementById("categoryFilterSelect");

const totalBooksElement =
    document.getElementById("totalBooks");

const availableBooksElement =
    document.getElementById("availableBooks");

const borrowedBooksElement =
    document.getElementById("borrowedBooks");

const overdueBooksElement =
    document.getElementById("overdueBooks");

// Physical-copy form elements

const copyForm = document.getElementById("copyForm");

const copyBookSelect = document.getElementById("copyBookSelect");

const copyQuantityInput = document.getElementById("copyQuantity");

const copyConditionSelect = document.getElementById("copyCondition");

const copyShelfLocationInput = document.getElementById("copyShelfLocation");

const copyMessage = document.getElementById("copyMessage");

const secondAddBookButton =
    document.getElementById("secondAddBookButton");


// Member form elements

const memberForm =
    document.getElementById("memberForm");
    
const memberStatusInput = document.getElementById("memberStatus");

const memberSearchInput = document.getElementById("memberSearch");
const memberStatusFilterSelect = document.getElementById("memberStatusFilter");

memberSearchInput.addEventListener("input", function () {
    displayMembers();
});

memberStatusFilterSelect.addEventListener("change", function () {
    displayMembers();
});
const memberNameInput =
    document.getElementById("memberName");

const memberEmailInput =
    document.getElementById("memberEmail");

const memberPhoneInput =
    document.getElementById("memberPhone");

const editingMemberIdInput =
    document.getElementById("editingMemberId");

const memberSubmitButton =
    document.getElementById("memberSubmitButton");

const cancelMemberEditButton =
    document.getElementById("cancelMemberEditButton");

const memberMessage =
    document.getElementById("memberMessage");

const memberList =
    document.getElementById("memberList");

const currentYearElement =
    document.getElementById("currentYear");


/* =========================================
   5. GENERAL HELPER FUNCTIONS
========================================= */

function generateId(prefix) {
    if (
        window.crypto &&
        typeof window.crypto.randomUUID === "function"
    ) {
        return `${prefix}-${window.crypto.randomUUID()}`;
    }

    return `${prefix}-${Date.now()}-${Math.random()
        .toString(16)
        .slice(2)}`;
}


function showMessage(element, message, type) {
    if (!element) return;

    element.textContent = message;
    element.className = `form-message ${type}`;
}


function clearMessage(element) {
    if (!element) return;

    element.textContent = "";
    element.className = "form-message";
}

// Keys whose stored data could not be read. Saving is blocked for these
// so that damaged data is never overwritten by default sample data.
const storageProblemKeys = new Set();


function keepCorruptCopy(key, rawText) {
    const copyKey = `${key}CorruptBackup`;

    try {
        // Never overwrite an earlier rescue copy.
        if (localStorage.getItem(copyKey) === null) {
            localStorage.setItem(copyKey, rawText);
        }
    } catch (error) {
        console.error(`Could not keep a copy of unreadable ${key}:`, error);
    }
}

function loadFromStorage(key, fallbackData) {
    let savedData = null;

    try {
        savedData = localStorage.getItem(key);
    } catch (error) {
        console.error(`Error accessing ${key}:`, error);
        storageProblemKeys.add(key);

        return fallbackData.map(item => ({ ...item }));
    }

    // Nothing saved yet: this is normal on first use.
    if (savedData === null) {
        return fallbackData.map(item => ({ ...item }));
    }

    try {
        const parsedData = JSON.parse(savedData);

        if (!Array.isArray(parsedData)) {
            throw new Error("Stored data is not an array.");
        }

        return parsedData;

    } catch (error) {
        console.error(`Error loading ${key}:`, error);

        storageProblemKeys.add(key);
        keepCorruptCopy(key, savedData);

        return fallbackData.map(item => ({ ...item }));
    }
}


function saveToStorage(key, data) {
    if (storageProblemKeys.has(key)) {
        console.error(
            `Saving "${key}" was blocked because its stored data was unreadable.`
        );

        return false;
    }

    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;

    } catch (error) {
        console.error(`Error saving ${key}:`, error);
        return false;
    }
}

function getLocalDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


/* =========================================
   6. DATA NORMALIZATION
========================================= */

function normalizeBook(book = {}) {
    if (!book || typeof book !== "object" || Array.isArray(book)) {
        book = {};
    }

    const allowedStatuses = [
        "Available",
        "Borrowed",
        "Overdue"
    ];

    const storedStatus = String(
        book.status || "Available"
    ).trim().toLowerCase();

    const validStatus = allowedStatuses.find(
        status => status.toLowerCase() === storedStatus
    ) || "Available";

    return {
        ...book,

        id: String(book.id || generateId("book")),
        title: String(book.title || "").trim(),
        author: String(book.author || "").trim(),
        category: String(book.category || "Other").trim(),
        isbn: String(book.isbn || "").trim(),
        status: validStatus,
        createdAt: String(book.createdAt || "")
    };
}


function normalizeMember(member = {}) {
    if (!member || typeof member !== "object" || Array.isArray(member)) {
        member = {};
    }

    // Only these two statuses are allowed for a member.
    const allowedStatuses = [
        "Active",
        "Inactive"
    ];

    const storedStatus = String(
        member.status || "Active"
    ).trim().toLowerCase();

    const validStatus = allowedStatuses.find(
        status => status.toLowerCase() === storedStatus
    ) || "Active";

    return {
        ...member,

        id: String(member.id || generateId("member")),
        name: String(member.name || "").trim(),
        memberId: String(member.memberId || "").trim(),
        email: String(member.email || "").trim(),
        phone: String(member.phone || "").trim(),
        membershipDate: String(member.membershipDate || ""),
        status: validStatus
    };
}


function normalizeBookCopy(copy = {}) {
    if (!copy || typeof copy !== "object" || Array.isArray(copy)) {
        copy = {};
    }

    const allowedStatuses = [
        "Available",
        "Borrowed",
        "Overdue"
    ];

    const storedStatus = String(
        copy.status || "Available"
    ).trim().toLowerCase();

    const validStatus = allowedStatuses.find(
        status => status.toLowerCase() === storedStatus
    ) || "Available";

    return {
        ...copy,

        id: String(copy.id || generateId("copy")),
        bookId: String(copy.bookId || "").trim(),
        status: validStatus,
        condition: String(copy.condition || "Good").trim(),
        shelfLocation: String(copy.shelfLocation || "").trim(),
        createdAt: String(
            copy.createdAt || new Date().toISOString()
        )
    };
}


/* =========================================
   7. LOAD APPLICATION DATA
========================================= */

let books = loadFromStorage(
    BOOK_STORAGE_KEY,
    defaultBooks
).map(normalizeBook);

let bookCopies = loadFromStorage(
    BOOK_COPIES_STORAGE_KEY,
    []
).map(normalizeBookCopy);

let members = loadFromStorage(
    MEMBER_STORAGE_KEY,
    defaultMembers
).map(normalizeMember);


/* =========================================
   8. REPAIR DUPLICATE AND MISSING IDS
========================================= */

function repairBookIds() {
    const usedIds = new Set();
    let changed = false;

    books.forEach(book => {
        if (!book.id || usedIds.has(book.id)) {
            book.id = generateId("book");
            changed = true;
        }

        usedIds.add(book.id);
    });

    if (changed && !saveToStorage(BOOK_STORAGE_KEY, books)) {
        console.error("Unable to save repaired book IDs.");
    }
}


function repairMemberIds() {
    const usedIds = new Set();
    let changed = false;

    members.forEach(member => {
        if (!member.id || usedIds.has(member.id)) {
            member.id = generateId("member");
            changed = true;
        }

        usedIds.add(member.id);
    });

    if (changed && !saveToStorage(MEMBER_STORAGE_KEY, members)) {
        console.error("Unable to save repaired member IDs.");
    }
}


function repairMemberNumbers() {
    let highestNumber = 0;
    let changed = false;

    const usedNumbers = new Set();

    members.forEach(member => {
        const match = member.memberId.match(/^MBR-(\d+)$/);

        if (match) {
            highestNumber = Math.max(
                highestNumber,
                Number(match[1])
            );
        }
    });

    members.forEach(member => {
        const match = member.memberId.match(/^MBR-(\d+)$/);
        const number = match ? Number(match[1]) : null;

        if (number === null || usedNumbers.has(number)) {
            do {
                highestNumber++;
            } while (usedNumbers.has(highestNumber));

            member.memberId =
                `MBR-${String(highestNumber).padStart(4, "0")}`;

            usedNumbers.add(highestNumber);
            changed = true;

        } else {
            usedNumbers.add(number);
        }
    });

    if (changed && !saveToStorage(MEMBER_STORAGE_KEY, members)) {
        console.error("Unable to save repaired member numbers.");
    }
}


function repairBookCopyIds() {
    const usedIds = new Set();
    let changed = false;

    bookCopies.forEach(copy => {
        if (!copy.id || usedIds.has(copy.id)) {
            copy.id = generateId("copy");
            changed = true;
        }

        usedIds.add(copy.id);
    });

    if (changed && !saveToStorage(
        BOOK_COPIES_STORAGE_KEY,
        bookCopies
    )) {
        console.error("Unable to save repaired physical-copy IDs.");
    }
}


repairBookIds();
repairMemberIds();
repairMemberNumbers();
syncMemberCounter();
repairBookCopyIds();


/* =========================================
   9. MIGRATE EXISTING BOOKS TO PHYSICAL COPIES
========================================= */

function migrateExistingBooksToCopies() {

    let migrationStatus = null;
    let existingCopyStorage = null;

    try {
        migrationStatus = localStorage.getItem(
            BOOK_COPIES_MIGRATION_KEY
        );
        existingCopyStorage = localStorage.getItem(
            BOOK_COPIES_STORAGE_KEY
        );
    } catch (error) {
        console.error(
            "Migration skipped because storage is unavailable.",
            error
        );
        return;
    }

    // Accept both the plain marker and one saved with quotes.
    if (
        migrationStatus === "completed" ||
        migrationStatus === "\"completed\""
    ) {
        console.log("Physical-copy migration already completed.");
        return;
    }

    // Never migrate from default sample data or damaged storage.
    if (
        storageProblemKeys.has(BOOK_STORAGE_KEY) ||
        storageProblemKeys.has(BOOK_COPIES_STORAGE_KEY)
    ) {
        console.error("Migration skipped because stored data is unreadable.");
        return;
    }

    if (existingCopyStorage !== null) {
        console.log(
            "Physical-copy storage already exists. Migration skipped."
        );
        return;
    }

    const initialCopies = books.map(book => {

        return normalizeBookCopy({
            id: generateId("copy"),
            bookId: book.id,
            status: book.status,
            condition: "Good",
            shelfLocation: "",
            createdAt: new Date().toISOString()
        });

    });

    if (!saveToStorage(
        BOOK_COPIES_STORAGE_KEY,
        initialCopies
    )) {
        console.error(
            "Physical-copy migration failed. Storage could not be saved."
        );

        return;
    }

    bookCopies = initialCopies;

    try {
        // Written as plain text so the check above matches it exactly.
        localStorage.setItem(BOOK_COPIES_MIGRATION_KEY, "completed");
    } catch (error) {
        console.error(
            "Copies were saved, but migration status could not be saved.",
            error
        );

        return;
    }

    console.log(
        `Physical-copy migration completed. ${bookCopies.length} copies created.`
    );
}


migrateExistingBooksToCopies();


/* =========================================
   9A. PERMANENT ACCESSION NUMBERS
========================================= */

function formatAccessionNumber(number) {
    return `ACC-${String(number).padStart(4, "0")}`;
}


// Returns the highest accession number ever used, taking the larger
// of the saved counter and the numbers found on the copies.
function getHighestAccessionNumberInUse() {
    let storedCounter = 0;

    try {
        const value = Number(
            localStorage.getItem(ACCESSION_COUNTER_KEY)
        );

        if (Number.isInteger(value) && value > 0) {
            storedCounter = value;
        }
    } catch (error) {
        console.error("Could not read the accession counter:", error);
    }

    let highestOnCopies = 0;

    bookCopies.forEach(copy => {
        const match = String(copy.accessionNumber || "")
            .match(/^ACC-(\d+)$/);

        if (match) {
            highestOnCopies = Math.max(
                highestOnCopies,
                Number(match[1])
            );
        }
    });

    return Math.max(storedCounter, highestOnCopies);
}


function saveAccessionCounter(number) {
    try {
        localStorage.setItem(ACCESSION_COUNTER_KEY, String(number));
        return true;

    } catch (error) {
        console.error("Could not save the accession counter:", error);
        return false;
    }
}


// One-time migration: gives a number to every copy that has none.
// Copies that already have a number are never changed.
function assignMissingAccessionNumbers() {

    if (storageProblemKeys.has(BOOK_COPIES_STORAGE_KEY)) {
        console.error(
            "Accession numbering skipped because copy data is unreadable."
        );
        return;
    }

    // Copies without a number, oldest first.
    const missing = bookCopies
        .map((copy, position) => ({ copy, position }))
        .filter(entry => !entry.copy.accessionNumber)
        .sort((a, b) => {
            const dateA = Date.parse(a.copy.createdAt) || 0;
            const dateB = Date.parse(b.copy.createdAt) || 0;

            return dateA - dateB || a.position - b.position;
        });

    if (missing.length === 0) {
        return;
    }

    let lastNumber = getHighestAccessionNumberInUse();
    const numberByCopyId = new Map();

    missing.forEach(entry => {
        lastNumber++;

        numberByCopyId.set(
            entry.copy.id,
            formatAccessionNumber(lastNumber)
        );
    });

    const updatedCopies = bookCopies.map(copy => {
        if (numberByCopyId.has(copy.id)) {
            return {
                ...copy,
                accessionNumber: numberByCopyId.get(copy.id)
            };
        }

        return copy;
    });

    if (!saveBookCopies(updatedCopies)) {
        console.error("Accession numbering failed. Nothing was changed.");
        return;
    }

    saveAccessionCounter(lastNumber);

    console.log(
        `Accession numbers assigned to ${missing.length} copies.`
    );
}


assignMissingAccessionNumbers();


/* =========================================
   10. ISBN VALIDATION
========================================= */

function normalizeISBN(isbn) {
    return String(isbn || "")
        .replace(/[-\s]/g, "")
        .toUpperCase();
}


function isValidISBN(isbn) {
    const normalized = normalizeISBN(isbn);

    if (/^\d{9}[\dX]$/.test(normalized)) {
        let total = 0;

        for (let index = 0; index < 10; index++) {
            const digit = normalized[index] === "X"
                ? 10
                : Number(normalized[index]);

            total += digit * (10 - index);
        }

        return total % 11 === 0;
    }

    if (/^\d{13}$/.test(normalized)) {
        let total = 0;

        for (let index = 0; index < 12; index++) {
            const digit = Number(normalized[index]);

            total += digit * (index % 2 === 0 ? 1 : 3);
        }

        const checkDigit = (10 - (total % 10)) % 10;

        return checkDigit === Number(normalized[12]);
    }

    return false;
}


function isDuplicateISBN(isbn, editingId = "") {
    const normalizedISBN = normalizeISBN(isbn);

    return books.some(book => {
        return (
            normalizeISBN(book.isbn) === normalizedISBN &&
            book.id !== editingId
        );
    });
}


/* =========================================
   11. SAVE BOOKS
========================================= */

function saveBooks(updatedBooks) {
    const normalizedBooks = updatedBooks.map(normalizeBook);

    const saved = saveToStorage(
        BOOK_STORAGE_KEY,
        normalizedBooks
    );

    if (saved) {
        books = normalizedBooks;
    }

    return saved;
}


/* =========================================
   12. PHYSICAL COPY CREATION
========================================= */

function createPhysicalCopies(
    bookId,
    quantity,
    condition,
    shelfLocation
) {
    const selectedBook = books.find(
        book => book.id === bookId
    );

    if (!selectedBook) {
        return {
            success: false,
            message: "Please select a valid book title."
        };
    }

    const numberOfCopies = Number(quantity);

    if (
        !Number.isInteger(numberOfCopies) ||
        numberOfCopies < 1 ||
        numberOfCopies > 100
    ) {
        return {
            success: false,
            message: "Quantity must be a whole number between 1 and 100."
        };
    }

    const allowedConditions = [
        "Excellent",
        "Good",
        "Fair",
        "Damaged"
    ];

    if (!allowedConditions.includes(condition)) {
        return {
            success: false,
            message: "Please select a valid book condition."
        };
    }

    const cleanedShelfLocation = String(
        shelfLocation || ""
    ).trim();

    if (!cleanedShelfLocation) {
        return {
            success: false,
            message: "Please enter a shelf location."
        };
    }

    if (cleanedShelfLocation.length > 50) {
        return {
            success: false,
            message: "Shelf location cannot exceed 50 characters."
        };
    }

    const newCopies = [];

    // The last accession number handed out so far.
    let lastAccessionNumber = getHighestAccessionNumberInUse();

    for (let index = 0; index < numberOfCopies; index++) {
        lastAccessionNumber++;

        const newCopy = normalizeBookCopy({
            accessionNumber: formatAccessionNumber(lastAccessionNumber),
            id: generateId("copy"),
            bookId: selectedBook.id,
            status: "Available",
            condition,
            shelfLocation: cleanedShelfLocation,
            createdAt: new Date().toISOString()
        });

        newCopies.push(newCopy);
    }

    const updatedCopies = [
        ...bookCopies,
        ...newCopies
    ];

    const saved = saveBookCopies(updatedCopies);

    if (!saved) {
        return {
            success: false,
            message: "Unable to save physical copies. Please check browser storage."
        };
    }

    // Remember the last number handed out. This only ever goes up.
    saveAccessionCounter(lastAccessionNumber);

    return {
        success: true,
        message: `${numberOfCopies} physical copy/copies added successfully.`,
        copies: newCopies
    };
}

/* =========================================
   13. SAVE PHYSICAL COPIES
========================================= */

function saveBookCopies(updatedCopies) {
    const normalizedCopies = updatedCopies.map(
        normalizeBookCopy
    );

    const saved = saveToStorage(
        BOOK_COPIES_STORAGE_KEY,
        normalizedCopies
    );

    if (saved) {
        bookCopies = normalizedCopies;
    }

    return saved;
}


/* =========================================
10. BOOK INVENTORY CALCULATION
========================================= */

function getBookInventory(bookId) {

const copiesForBook = bookCopies.filter(copy => {
    return copy.bookId === bookId;
});

return {
    total: copiesForBook.length,

    available: copiesForBook.filter(copy =>
        copy.status === "Available"
    ).length,

    borrowed: copiesForBook.filter(copy =>
        copy.status === "Borrowed"
    ).length,

    overdue: copiesForBook.filter(copy =>
        copy.status === "Overdue"
    ).length
};
}


/* =========================================
11. MEMBER ID GENERATOR
========================================= */

// The highest member number ever handed out: the larger of the saved
// counter and the highest number on any current member.
function getHighestMemberNumberInUse() {
    let storedCounter = 0;

    try {
        const value = Number(
            localStorage.getItem(MEMBER_COUNTER_KEY)
        );

        if (Number.isInteger(value) && value > 0) {
            storedCounter = value;
        }
    } catch (error) {
        console.error("Could not read the member counter:", error);
    }

    let highestOnMembers = 0;

    members.forEach(member => {
        const match = String(member.memberId || "")
            .match(/^MBR-(\d+)$/);

        if (match) {
            highestOnMembers = Math.max(
                highestOnMembers,
                Number(match[1])
            );
        }
    });

    return Math.max(storedCounter, highestOnMembers);
}


function saveMemberCounter(number) {
    try {
        localStorage.setItem(MEMBER_COUNTER_KEY, String(number));
        return true;

    } catch (error) {
        console.error("Could not save the member counter:", error);
        return false;
    }
}


// Keeps the counter at least as high as any number in use.
// It only ever goes up, never down.
function syncMemberCounter() {
    const highest = getHighestMemberNumberInUse();

    if (highest > 0) {
        saveMemberCounter(highest);
    }
}


function generateMemberNumber() {
    const nextNumber = getHighestMemberNumberInUse() + 1;

    return `MBR-${String(nextNumber).padStart(4, "0")}`;
}

/* =========================================
PHYSICAL-COPY FORM SUBMISSION
========================================= */
// True only while the program itself resets the copy form
// after a successful save (see the "reset" listener below).
let isResettingCopyFormAfterSave = false;
copyForm.addEventListener("submit", function (event) {
event.preventDefault();
clearMessage(copyMessage);

const bookId = copyBookSelect.value;
const quantity = Number(copyQuantityInput.value);
const condition = copyConditionSelect.value;
const shelfLocation = copyShelfLocationInput.value.trim();

if (!bookId) {
    showMessage(copyMessage, "Please select a book title.", "error");
    copyBookSelect.focus();
    return;
}

if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
    showMessage(
        copyMessage,
        "Enter a whole number of copies between 1 and 100.",
        "error"
    );
    copyQuantityInput.focus();
    return;
}

if (!shelfLocation || shelfLocation.length > 50) {
    showMessage(
        copyMessage,
        "Enter a shelf location (maximum 50 characters).",
        "error"
    );
    copyShelfLocationInput.focus();
    return;
}

const result = createPhysicalCopies(
    bookId,
    quantity,
    condition,
    shelfLocation
);

if (!result.success) {
    showMessage(copyMessage, result.message, "error");
    return;
}

// Refresh all screens that display inventory totals.
refreshBookInterface();

// Reset the form, then show the confirmation.
// Reset the form, then show the confirmation.
isResettingCopyFormAfterSave = true;
copyForm.reset();
isResettingCopyFormAfterSave = false;

clearMessage(copyMessage);
showMessage(copyMessage, result.message, "success");

console.log("Physical copies created:", result.copies);
});

// Clear stale feedback when the user starts a new copy entry.
copyForm.addEventListener("input", function () {
clearMessage(copyMessage);
});

copyForm.addEventListener("change", function () {
clearMessage(copyMessage);
});

copyForm.addEventListener("reset", function () {
    // Ignore resets caused by a successful save.
    if (isResettingCopyFormAfterSave) {
        return;
    }

    // The "Clear Form" button: clear any old message.
    window.setTimeout(function () {
        clearMessage(copyMessage);
    }, 0);
});

/* =========================================
15. CREATE INVENTORY METRIC
========================================= */

function createInventoryMetric(label, value, className) {
const item = document.createElement("div");
item.className = "inventory-item";

const metricLabel = document.createElement("span");
metricLabel.textContent = label;

const metricValue = document.createElement("strong");
metricValue.className = className;
metricValue.textContent = String(value);

item.append(metricLabel, metricValue);

return item;
}


/* =========================================
16. CREATE BOOK CARD
========================================= */

function createBookCard(book) {
const card = document.createElement("article");
card.className = "book-card";

const title = document.createElement("h3");
title.textContent = book.title;

const author = document.createElement("p");
author.className = "book-author";
author.textContent = `By ${book.author}`;

const details = document.createElement("div");
details.className = "book-details";

const category = document.createElement("p");
const categoryLabel = document.createElement("strong");

categoryLabel.textContent = "Category: ";

category.append(
    categoryLabel,
    document.createTextNode(book.category)
);

const isbn = document.createElement("p");
const isbnLabel = document.createElement("strong");

isbnLabel.textContent = "ISBN: ";

isbn.append(
    isbnLabel,
    document.createTextNode(book.isbn)
);

details.append(category, isbn);


// Calculate physical inventory.

const inventory = getBookInventory(book.id);

// Create inventory section.

const inventorySection = document.createElement("div");
inventorySection.className = "book-inventory";

const inventoryHeading = document.createElement("h4");
inventoryHeading.textContent = "Physical Inventory";

const inventoryGrid = document.createElement("div");
inventoryGrid.className = "inventory-grid";

inventoryGrid.append(
    createInventoryMetric("Total", inventory.total, ""),
    createInventoryMetric(
        "Available",
        inventory.available,
        "inventory-available"
    ),
    createInventoryMetric(
        "Borrowed",
        inventory.borrowed,
        "inventory-borrowed"
    ),
    createInventoryMetric(
        "Overdue",
        inventory.overdue,
        "inventory-overdue"
    )
);

inventorySection.append(
    inventoryHeading,
    inventoryGrid
);

// =========================================
// DISPLAY PHYSICAL COPY LOCATIONS
// =========================================

const copyLocationSection = document.createElement("div");
copyLocationSection.className = "copy-location-section";

const copyLocationHeading = document.createElement("h4");
copyLocationHeading.textContent = "Copy Locations";

const copyLocationList = document.createElement("ul");
copyLocationList.className = "copy-location-list";

// Find all physical copies belonging to this book.
const copiesForBook = bookCopies.filter(copy => {
    return copy.bookId === book.id;
});

// Display each physical copy.
if (copiesForBook.length > 0) {

    copiesForBook.forEach((copy, index) => {

        const listItem = document.createElement("li");

        const location = copy.shelfLocation || "Location not assigned";

        const status = copy.status || "Unknown";

        // Use the permanent number; fall back to the old label if a copy has none.
        const copyLabel = copy.accessionNumber || `Copy ${index + 1}`;

                const copyDetails = document.createElement("span");
        copyDetails.textContent = `${copyLabel}: ${location}`;

        // Coloured status badge (the colours already exist in the CSS).
        const statusBadge = document.createElement("strong");
        statusBadge.className = `status-badge status-${status.toLowerCase()}`;
        statusBadge.textContent = status;

        const editLocationButton = document.createElement("button");
        editLocationButton.type = "button";
        editLocationButton.textContent = "Edit Location";
        editLocationButton.dataset.action = "edit-copy-location";
        editLocationButton.dataset.id = book.id;
        editLocationButton.dataset.copyId = copy.id;
        editLocationButton.className = "edit-button";
        editLocationButton.setAttribute(
            "aria-label",
            `Edit location for ${copyLabel} of ${book.title}`
        );

        const deleteCopyButton = document.createElement("button");
        deleteCopyButton.type = "button";
        deleteCopyButton.textContent = "Delete";
        deleteCopyButton.dataset.action = "delete-copy";
        deleteCopyButton.dataset.id = book.id;
        deleteCopyButton.dataset.copyId = copy.id;
        deleteCopyButton.className = "delete-button";
        deleteCopyButton.setAttribute(
            "aria-label",
            `Delete ${copyLabel} of ${book.title}`
        );

                const copyActions = document.createElement("div");
        copyActions.className = "copy-actions";
        copyActions.append(editLocationButton, deleteCopyButton);

        listItem.append(copyDetails, statusBadge, copyActions);
        copyLocationList.appendChild(listItem);
    });

} else {

    const emptyItem = document.createElement("li");

    emptyItem.textContent = "No physical copies registered.";

    copyLocationList.appendChild(emptyItem);
}

copyLocationSection.append(
    copyLocationHeading,
    copyLocationList
);


// Create action footer.

const footer = document.createElement("div");
footer.className = "book-card-footer";

const actions = document.createElement("div");
actions.className = "book-actions";

const editButton = document.createElement("button");
editButton.type = "button";
editButton.className = "edit-button";
editButton.dataset.action = "edit";
editButton.dataset.id = book.id;
editButton.textContent = "Edit";

editButton.setAttribute(
    "aria-label",
    `Edit ${book.title}`
);

const deleteButton = document.createElement("button");
deleteButton.type = "button";
deleteButton.className = "delete-button";
deleteButton.dataset.action = "delete";
deleteButton.dataset.id = book.id;
deleteButton.textContent = "Delete";

deleteButton.setAttribute(
    "aria-label",
    `Delete ${book.title}`
);

actions.append(editButton, deleteButton);
footer.appendChild(actions);


// Assemble the complete card.

card.append(
    title,
    author,
    details,
    inventorySection,
    copyLocationSection,
    footer
);

return card;
}


/* =========================================
17. DISPLAY BOOKS
========================================= */

function displayBooks(bookArray) {
    bookList.innerHTML = "";

    if (bookArray.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-message";
        emptyMessage.textContent =
            "No books found. Try another search or category.";

        bookList.appendChild(emptyMessage);
        return;
    }

    const fragment = document.createDocumentFragment();

    bookArray.forEach(book => {
        fragment.appendChild(createBookCard(book));
    });

    bookList.appendChild(fragment);
}


/* =========================================
   18. RECENTLY ADDED BOOKS
========================================= */

function displayRecentBooks() {
    recentBooksList.innerHTML = "";

    const recentBooks = [...books]
        .sort((a, b) => {
            const dateA = Date.parse(a.createdAt) || 0;
            const dateB = Date.parse(b.createdAt) || 0;

            return dateB - dateA;
        })
        .slice(0, 4);

    if (recentBooks.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-message";
        emptyMessage.textContent = "No books have been added yet.";

        recentBooksList.appendChild(emptyMessage);
        return;
    }

    recentBooks.forEach(book => {
        const card = document.createElement("article");
        card.className = "recent-book-card";

        const title = document.createElement("h3");
        title.textContent = book.title;

        const author = document.createElement("p");
        author.textContent = `By ${book.author}`;

        const category = document.createElement("span");
        category.className = "recent-book-category";
        category.textContent = book.category;

        card.append(title, author, category);

        recentBooksList.appendChild(card);
    });
}


/* =========================================
   19. CATEGORY FILTER
========================================= */

function updateCategoryFilter() {
    const selectedCategory = categoryFilterSelect.value;

    const categories = [
        ...new Set(
            books
                .map(book => book.category)
                .filter(Boolean)
        )
    ].sort();

    categoryFilterSelect.innerHTML = "";

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All Categories";

    categoryFilterSelect.appendChild(allOption);

    categories.forEach(category => {
        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryFilterSelect.appendChild(option);
    });

    if (categories.includes(selectedCategory)) {
        categoryFilterSelect.value = selectedCategory;
    } else {
        categoryFilterSelect.value = "all";
    }
}


/* =========================================
   POPULATE PHYSICAL-COPY BOOK DROPDOWN
========================================= */

function populateCopyBookSelect() {

    // Remember the currently selected book.
    const previousSelection = copyBookSelect.value;

    // Clear the existing options.
    copyBookSelect.innerHTML = "";

    // Create the default placeholder.
    const placeholder = document.createElement("option");

    placeholder.value = "";
    placeholder.textContent = "Choose a book";

    copyBookSelect.appendChild(placeholder);

    // Add every catalogue title to the dropdown.
    books.forEach(book => {

        const option = document.createElement("option");

        option.value = book.id;
        option.textContent = book.title;

        copyBookSelect.appendChild(option);

    });

    // Restore the previous selection if it still exists.
    const selectionStillExists = books.some(book => {
        return book.id === previousSelection;
    });

    if (selectionStillExists) {
        copyBookSelect.value = previousSelection;
    }
}


/* =========================================
   20. SEARCH AND FILTER LOGIC
========================================= */

function refreshBookInterface() {
    populateCopyBookSelect();
    updateCategoryFilter();

    const searchTerm = bookSearch.value
        .trim()
        .toLowerCase();

    const selectedCategory = categoryFilterSelect.value;

    const filteredBooks = books.filter(book => {
        const matchesSearch =
            book.title.toLowerCase().includes(searchTerm) ||
            book.author.toLowerCase().includes(searchTerm) ||
            book.isbn.toLowerCase().includes(searchTerm);

        const matchesCategory =
            selectedCategory === "all" ||
            book.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayBooks(filteredBooks);
    displayRecentBooks();
    updateDashboard();
}


/* =========================================
   21. DASHBOARD STATISTICS
========================================= */

function updateDashboard() {

    // Step 1: Count all physical copies.
    const totalCopies = bookCopies.length;

    // Step 2: Count available physical copies.
    const totalAvailable = bookCopies.filter(copy => {
        return copy.status === "Available";
    }).length;

    // Step 3: Count borrowed physical copies.
    const totalBorrowed = bookCopies.filter(copy => {
        return copy.status === "Borrowed";
    }).length;

    // Step 4: Count overdue physical copies.
    const totalOverdue = bookCopies.filter(copy => {
        return copy.status === "Overdue";
    }).length;

    // Step 5: Update dashboard statistics.
    totalBooksElement.textContent = totalCopies;
    availableBooksElement.textContent = totalAvailable;
    borrowedBooksElement.textContent = totalBorrowed;
    overdueBooksElement.textContent = totalOverdue;
}


/* =========================================
   22. RESET BOOK FORM
========================================= */

function resetBookForm() {
    bookForm.reset();

    editingBookIdInput.value = "";

    bookSubmitButton.textContent = "Add Book";
    cancelEditButton.classList.add("hidden");

    clearMessage(bookMessage);
}


/* =========================================
   23. EDIT BOOK
========================================= */

function editBook(bookId) {
    const book = books.find(item => item.id === bookId);

    if (!book) {
        showMessage(
            bookMessage,
            "Book could not be found.",
            "error"
        );

        return;
    }

    editingBookIdInput.value = book.id;

    bookTitleInput.value = book.title;
    bookAuthorInput.value = book.author;
    bookISBNInput.value = book.isbn;
    bookCategoryInput.value = book.category;

    bookSubmitButton.textContent = "Update Book";
    cancelEditButton.classList.remove("hidden");

    clearMessage(bookMessage);

    document.getElementById("book-registration").scrollIntoView({
        behavior: "smooth"
    });

    bookTitleInput.focus({ preventScroll: true });
}


/* =========================================
   24. DELETE BOOK
========================================= */

function deleteBook(bookId) {
    const book = books.find(item => item.id === bookId);

    if (!book) return;

    // Protect physical-copy records from becoming orphaned.

    const linkedCopies = bookCopies.filter(
        copy => copy.bookId === bookId
    );

    if (linkedCopies.length > 0) {
        showMessage(
            bookMessage,
            `Cannot delete "${book.title}" because it has ${linkedCopies.length} physical copy record(s). Physical-copy management must be completed first.`,
            "error"
        );

        return;
    }

    const confirmation = window.confirm(
        `Are you sure you want to delete "${book.title}"?`
    );

    if (!confirmation) return;

    const updatedBooks = books.filter(
        item => item.id !== bookId
    );

    if (saveBooks(updatedBooks)) {
        resetBookForm();
        refreshBookInterface();
    } else {
        alert(
            "Unable to delete this book because browser storage is unavailable."
        );
    }
}


/* =========================================
   25. BOOK FORM SUBMISSION
========================================= */

bookForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = bookTitleInput.value.trim();
    const author = bookAuthorInput.value.trim();
    const isbn = bookISBNInput.value.trim();
    const category = bookCategoryInput.value;
    const editingId = editingBookIdInput.value;

    if (!title || !author || !isbn || !category) {
        showMessage(
            bookMessage,
            "Please complete all book fields.",
            "error"
        );

        return;
    }

    if (title.length < 2 || author.length < 2) {
        showMessage(
            bookMessage,
            "Book title and author must contain at least 2 characters.",
            "error"
        );

        return;
    }

    const existingBook = editingId
        ? books.find(book => book.id === editingId)
        : null;

    if (editingId && !existingBook) {
        showMessage(
            bookMessage,
            "The book you are trying to edit no longer exists.",
            "error"
        );

        return;
    }

    const unchangedLegacyISBN =
        existingBook &&
        normalizeISBN(existingBook.isbn) === normalizeISBN(isbn);

    if (!unchangedLegacyISBN && !isValidISBN(isbn)) {
        showMessage(
            bookMessage,
            "Please enter a valid ISBN-10 or ISBN-13.",
            "error"
        );

        return;
    }

    if (isDuplicateISBN(isbn, editingId || null)) {
        showMessage(
            bookMessage,
            "A book with this ISBN already exists.",
            "error"
        );

        return;
    }


    // UPDATE EXISTING BOOK

    if (editingId) {
        const updatedBooks = books.map(book => {
            if (book.id === editingId) {
                return {
                    ...book,
                    title,
                    author,
                    isbn,
                    category
                };
            }

            return book;
        });

        if (saveBooks(updatedBooks)) {
            resetBookForm();
            refreshBookInterface();

            showMessage(
                bookMessage,
                "Book updated successfully.",
                "success"
            );
        } else {
            showMessage(
                bookMessage,
                "Unable to save changes. Please check browser storage.",
                "error"
            );
        }

        return;
    }


    // ADD NEW CATALOGUE TITLE

    const newBook = {
        id: generateId("book"),
        title,
        author,
        isbn,
        category,
        status: "Available",
        createdAt: new Date().toISOString()
    };

    const updatedBooks = [...books, newBook];

    if (saveBooks(updatedBooks)) {
        resetBookForm();
        refreshBookInterface();

        showMessage(
            bookMessage,
            "New catalogue title added successfully. Use the Physical Inventory form to add its copies.",
            "success"
        );
    } else {
        showMessage(
            bookMessage,
            "Unable to save the book. Please check browser storage.",
            "error"
        );
    }
});


/* =========================================
   EDIT PHYSICAL COPY LOCATION
========================================= */

const copyEditDialog = document.getElementById("copyEditDialog");
const copyEditForm = document.getElementById("copyEditForm");
const copyEditBookIdInput = document.getElementById("copyEditBookId");
const copyEditCopyIdInput = document.getElementById("copyEditCopyId");
const copyEditAccessionInput = document.getElementById("copyEditAccession");
const copyEditBookTitleInput = document.getElementById("copyEditBookTitle");
const copyEditConditionInput = document.getElementById("copyEditCondition");
const copyEditShelfLocationInput = document.getElementById("copyEditShelfLocation");
const copyEditCancelButton = document.getElementById("copyEditCancelButton");
const copyEditMessage = document.getElementById("copyEditMessage");

const COPY_EDIT_CONDITIONS = ["Excellent", "Good", "Fair", "Damaged"];
const COPY_SHELF_LOCATION_MAX_LENGTH = 50;


// Opens the dialog and fills it with the chosen copy's details.
function editCopyLocation(bookId, copyId) {

    const copy = bookCopies.find(item => {
        return item.id === copyId && item.bookId === bookId;
    });

    if (!copy) {
        alert("Physical copy not found.");
        return;
    }

    const book = books.find(item => item.id === bookId);

    copyEditBookIdInput.value = bookId;
    copyEditCopyIdInput.value = copyId;
    copyEditAccessionInput.value = copy.accessionNumber || "Not assigned";
    copyEditBookTitleInput.value = book ? book.title : "Unknown book";
    copyEditShelfLocationInput.value = copy.shelfLocation || "";

    // If the stored condition is not one of the four, leave the choice
    // empty so the librarian must pick one (nothing is guessed).
    const matchingCondition = COPY_EDIT_CONDITIONS.find(item => {
        return item.toLowerCase() === String(copy.condition || "").toLowerCase();
    });

    copyEditConditionInput.value = matchingCondition || "";

    copyEditMessage.textContent = "";
    copyEditDialog.showModal();
    copyEditShelfLocationInput.focus();
}


// Saves the dialog's changes (condition and shelf location only).
copyEditForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const bookId = copyEditBookIdInput.value;
    const copyId = copyEditCopyIdInput.value;
    const condition = copyEditConditionInput.value;
    const shelfLocation = copyEditShelfLocationInput.value.trim();

    if (!COPY_EDIT_CONDITIONS.includes(condition)) {
        showMessage(copyEditMessage, "Please choose a physical condition.", "error");
        return;
    }

    if (!shelfLocation) {
        showMessage(copyEditMessage, "Shelf location is required.", "error");
        return;
    }

    if (shelfLocation.length > COPY_SHELF_LOCATION_MAX_LENGTH) {
        showMessage(
            copyEditMessage,
            `Shelf location cannot exceed ${COPY_SHELF_LOCATION_MAX_LENGTH} characters.`,
            "error"
        );
        return;
    }

    const copyStillExists = bookCopies.some(item => {
        return item.id === copyId && item.bookId === bookId;
    });

    if (!copyStillExists) {
        showMessage(copyEditMessage, "This copy no longer exists.", "error");
        return;
    }

    const updatedCopies = bookCopies.map(item => {
        if (item.id === copyId && item.bookId === bookId) {
            return {
                ...item,
                condition,
                shelfLocation
            };
        }

        return item;
    });

    const saved = saveBookCopies(updatedCopies);

    if (!saved) {
        showMessage(
            copyEditMessage,
            "Could not save the changes. Please check browser storage.",
            "error"
        );
        return;
    }

    refreshBookInterface();
    copyEditDialog.close();
});


copyEditCancelButton.addEventListener("click", function () {
    copyEditDialog.close();
});

const copyDeleteDialog = document.getElementById("copyDeleteDialog");
const copyDeleteForm = document.getElementById("copyDeleteForm");
const copyDeleteBookIdInput = document.getElementById("copyDeleteBookId");
const copyDeleteCopyIdInput = document.getElementById("copyDeleteCopyId");
const copyDeleteAccessionText = document.getElementById("copyDeleteAccession");
const copyDeleteBookTitleText = document.getElementById("copyDeleteBookTitle");
const copyDeleteConfirmButton = document.getElementById("copyDeleteConfirmButton");
const copyDeleteCancelButton = document.getElementById("copyDeleteCancelButton");
const copyDeleteMessage = document.getElementById("copyDeleteMessage");


// Opens the confirmation dialog for one physical copy.
function deleteCopy(bookId, copyId) {

    const copy = bookCopies.find(item => {
        return item.id === copyId && item.bookId === bookId;
    });

    if (!copy) {
        alert("Physical copy not found.");
        return;
    }

    const book = books.find(item => item.id === bookId);

    copyDeleteBookIdInput.value = bookId;
    copyDeleteCopyIdInput.value = copyId;
    copyDeleteAccessionText.textContent = copy.accessionNumber || "this copy";
    copyDeleteBookTitleText.textContent = book ? book.title : "Unknown book";

    if (copy.status === "Available") {
        copyDeleteMessage.textContent = "";
        copyDeleteConfirmButton.disabled = false;
    } else {
        showMessage(
            copyDeleteMessage,
            `Only Available copies can be deleted. This copy is currently ${copy.status}.`,
            "error"
        );
        copyDeleteConfirmButton.disabled = true;
    }

    copyDeleteDialog.showModal();

    // Safer default: the cursor starts on Cancel, not on Delete.
    copyDeleteCancelButton.focus();
}


// Deletes the copy only after the librarian confirms.
copyDeleteForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const bookId = copyDeleteBookIdInput.value;
    const copyId = copyDeleteCopyIdInput.value;

    const copy = bookCopies.find(item => {
        return item.id === copyId && item.bookId === bookId;
    });

    if (!copy) {
        showMessage(copyDeleteMessage, "This copy no longer exists.", "error");
        return;
    }

    // Checked again here, not only when the dialog opened.
    if (copy.status !== "Available") {
        showMessage(
            copyDeleteMessage,
            `Only Available copies can be deleted. This copy is currently ${copy.status}.`,
            "error"
        );
        return;
    }

    const updatedCopies = bookCopies.filter(item => {
        return !(item.id === copyId && item.bookId === bookId);
    });

    const saved = saveBookCopies(updatedCopies);

    if (!saved) {
        showMessage(
            copyDeleteMessage,
            "Could not delete the copy. Please check browser storage.",
            "error"
        );
        return;
    }

    refreshBookInterface();
    copyDeleteDialog.close();
});


copyDeleteCancelButton.addEventListener("click", function () {
    copyDeleteDialog.close();
});
/* =========================================
   26. BOOK CARD ACTIONS
========================================= */

bookList.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");

    if (!button || !bookList.contains(button)) return;

    const bookId = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {
        editBook(bookId);
    }

    if (action === "delete") {
        deleteBook(bookId);
    }

    if (action === "edit-copy-location") {
        const copyId = button.dataset.copyId;
        editCopyLocation(bookId, copyId);
    }
    
    if (action === "delete-copy") {
        const copyId = button.dataset.copyId;
        deleteCopy(bookId, copyId);
    }
});


/* =========================================
   27. SEARCH EVENTS
========================================= */

bookSearch.addEventListener("input", function () {
    refreshBookInterface();
});

searchButton.addEventListener("click", function () {
    refreshBookInterface();
});

bookSearch.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        refreshBookInterface();
    }
});


/* =========================================
   28. CATEGORY FILTER EVENT
========================================= */

categoryFilterSelect.addEventListener("change", function () {
    refreshBookInterface();
});


/* =========================================
   29. CANCEL BOOK EDITING
========================================= */

cancelEditButton.addEventListener("click", function () {
    resetBookForm();
});


/* =========================================
   30. SECOND ADD BOOK BUTTON
========================================= */

secondAddBookButton.addEventListener("click", function () {
    resetBookForm();

    document.getElementById("book-registration").scrollIntoView({
        behavior: "smooth"
    });

    bookTitleInput.focus({ preventScroll: true });
});


/* =========================================
   31. SAVE MEMBER DATA
========================================= */

function saveMembers(updatedMembers) {
    const saved = saveToStorage(
        MEMBER_STORAGE_KEY,
        updatedMembers
    );

    if (saved) {
        members = updatedMembers;

        return true;
    }

    return false;
}


/* =========================================
   32. MEMBER VALIDATION
========================================= */

function isValidEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return emailPattern.test(email);
}


function isValidPhone(phone) {
    const cleanPhone = phone.replace(/\D/g, "");

    return cleanPhone.length >= 7 &&
           cleanPhone.length <= 15;
}


function isDuplicateEmail(email, excludeMemberId = "") {
    const normalizedEmail = email.trim().toLowerCase();

    return members.some(member =>
        member.email.trim().toLowerCase() === normalizedEmail &&
        member.id !== excludeMemberId
    );
}


/* =========================================
   33. RESET MEMBER FORM
========================================= */

function resetMemberForm() {
    memberForm.reset();

    editingMemberIdInput.value = "";

    memberSubmitButton.textContent = "Register Member";
    cancelMemberEditButton.classList.add("hidden");

    clearMessage(memberMessage);
}


/* =========================================
   34. EDIT MEMBER
========================================= */

function editMember(memberId) {
    const member = members.find(item => item.id === memberId);

    if (!member) {
        showMessage(
            memberMessage,
            "Member could not be found.",
            "error"
        );

        return;
    }

    editingMemberIdInput.value = member.id;

    memberNameInput.value = member.name;
    memberEmailInput.value = member.email;
    memberPhoneInput.value = member.phone;
    memberStatusInput.value = member.status;
    memberSubmitButton.textContent = "Update Member";
    cancelMemberEditButton.classList.remove("hidden");

    clearMessage(memberMessage);

    document.getElementById("members").scrollIntoView({
        behavior: "smooth"
    });

    memberNameInput.focus({ preventScroll: true });
}


/* =========================================
   35. MEMBER DIRECTORY DISPLAY
========================================= */

function displayMembers() {
    memberList.innerHTML = "";

    if (members.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-message";
        emptyMessage.textContent =
            "No members have been registered yet.";

        memberList.appendChild(emptyMessage);

        return;
    }
    
    // Apply the search box and the status filter.
    // This only changes what is shown; saved data is never changed.
    const searchTerm = memberSearchInput.value.trim().toLowerCase();
    const selectedStatus = memberStatusFilterSelect.value;

    const visibleMembers = members.filter(member => {
        const matchesSearch =
            member.name.toLowerCase().includes(searchTerm) ||
            member.memberId.toLowerCase().includes(searchTerm) ||
            member.email.toLowerCase().includes(searchTerm) ||
            member.phone.toLowerCase().includes(searchTerm);

        const matchesStatus =
            selectedStatus === "all" ||
            member.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    if (visibleMembers.length === 0) {
        const noMatchMessage = document.createElement("p");

        noMatchMessage.className = "empty-message";
        noMatchMessage.textContent = "No members match your search.";

        memberList.appendChild(noMatchMessage);

        return;
    }
    const fragment = document.createDocumentFragment();

    visibleMembers.forEach(member => {
        const card = document.createElement("article");
        card.className = "member-card";

        const name = document.createElement("h3");
        name.textContent = member.name;

        const memberNumber = document.createElement("p");
        memberNumber.textContent = `Member ID: ${member.memberId}`;

        const email = document.createElement("p");
        email.textContent = `Email: ${member.email}`;

        const phone = document.createElement("p");
        phone.textContent = `Phone: ${member.phone}`;

        const date = document.createElement("p");
        date.textContent = `Joined: ${member.membershipDate}`;

        const status = document.createElement("span");
        status.className = `member-status member-status-${member.status.toLowerCase()}`;
        status.textContent = member.status;

        const actions = document.createElement("div");
        actions.className = "member-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "member-edit-button";
        editButton.textContent = "Edit";
        editButton.dataset.action = "edit";
        editButton.dataset.id = member.id;

        editButton.setAttribute(
            "aria-label",
            `Edit ${member.name}`
        );

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "member-delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = member.id;

        deleteButton.setAttribute(
            "aria-label",
            `Delete ${member.name}`
        );

        actions.append(
            editButton,
            deleteButton
        );

        card.append(
            name,
            memberNumber,
            email,
            phone,
            date,
            status,
            actions
        );

        fragment.appendChild(card);
    });

    memberList.appendChild(fragment);
}


/* =========================================
   36. DELETE MEMBER
========================================= */

function deleteMember(memberId) {
    const member = members.find(
        item => item.id === memberId
    );

    if (!member) {
        showMessage(
            memberMessage,
            "Member could not be found.",
            "error"
        );

        return;
    }

    const confirmation = window.confirm(
        `Are you sure you want to delete ${member.name} (${member.memberId})? This action cannot be undone.`
    );

    if (!confirmation) {
        return;
    }

    const updatedMembers = members.filter(
        item => item.id !== memberId
    );

    if (saveMembers(updatedMembers)) {

        if (editingMemberIdInput.value === memberId) {
            resetMemberForm();
        }

        displayMembers();

        showMessage(
            memberMessage,
            `Member ${member.memberId} deleted successfully.`,
            "success"
        );

        console.log(
            "Member deleted:",
            member.memberId
        );

    } else {
        showMessage(
            memberMessage,
            "Unable to delete member. Please check browser storage.",
            "error"
        );
    }
}


/* =========================================
   37. MEMBER BUTTON HANDLING
========================================= */

memberList.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");

    if (!button || !memberList.contains(button)) {
        return;
    }

    const action = button.dataset.action;
    const memberId = button.dataset.id;

    if (action === "edit") {
        editMember(memberId);
    }

    if (action === "delete") {
        deleteMember(memberId);
    }
});


/* =========================================
   38. MEMBER REGISTRATION AND UPDATING
========================================= */

memberForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = memberNameInput.value.trim();
    const email = memberEmailInput.value.trim();
    const phone = memberPhoneInput.value.trim();
    const memberStatus = memberStatusInput.value;

    const editingId = editingMemberIdInput.value;

    if (!name || !email || !phone) {
        showMessage(
            memberMessage,
            "Please complete all member fields.",
            "error"
        );

        return;
    }

    if (name.length < 2) {
        showMessage(
            memberMessage,
            "Please enter a full name.",
            "error"
        );

        return;
    }

    if (!isValidEmail(email)) {
        showMessage(
            memberMessage,
            "Please enter a valid email address.",
            "error"
        );

        return;
    }

    if (!isValidPhone(phone)) {
        showMessage(
            memberMessage,
            "Please enter a valid phone number.",
            "error"
        );

        return;
    }
    
    if (memberStatus !== "Active" && memberStatus !== "Inactive") {
        showMessage(
            memberMessage,
            "Please choose a valid membership status.",
            "error"
        );

        return;
    }

    if (isDuplicateEmail(email, editingId)) {
        showMessage(
            memberMessage,
            "A member with this email address already exists.",
            "error"
        );

        return;
    }

    let updatedMembers;
    let successMessage;

    if (editingId) {
        const existingMember = members.find(
            member => member.id === editingId
        );

        if (!existingMember) {
            resetMemberForm();

            showMessage(
                memberMessage,
                "Member could not be found. Please try again.",
                "error"
            );

            return;
        }

        const updatedMember = {
            ...existingMember,
            name,
            email,
            phone,
            status: memberStatus
        };

        updatedMembers = members.map(member =>
            member.id === editingId
                ? updatedMember
                : member
        );

        successMessage =
            `Member ${updatedMember.memberId} updated successfully.`;

    } else {
        const newMember = {
            id: generateId("member"),
            name,
            memberId: generateMemberNumber(),
            email,
            phone,
            membershipDate: getLocalDate(),
            status: memberStatus
        };

        updatedMembers = [...members, newMember];

        successMessage =
            `Member registered successfully. Member ID: ${newMember.memberId}`;
    }

    if (saveMembers(updatedMembers)) {
        resetMemberForm();
        displayMembers();
        syncMemberCounter();

        showMessage(
            memberMessage,
            successMessage,
            "success"
        );

        console.log("Member data saved successfully.");

    } else {
        showMessage(
            memberMessage,
            "Unable to save member data. Please check browser storage.",
            "error"
        );
    }
});


/* =========================================
   39. CANCEL MEMBER EDIT
========================================= */

cancelMemberEditButton.addEventListener("click", function () {
    resetMemberForm();
});


/* =========================================
   40. NAVIGATION ACTIVE STATE
========================================= */

const navigationLinks =
    document.querySelectorAll(".nav-link");


function updateActiveNavigation() {
    const currentHash = window.location.hash || "#dashboard";

    navigationLinks.forEach(link => {
        const isActive =
            link.getAttribute("href") === currentHash;

        link.classList.toggle("active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}


navigationLinks.forEach(link => {
    link.addEventListener("click", function () {
        updateActiveNavigation();
    });
});


window.addEventListener(
    "hashchange",
    updateActiveNavigation
);


/* =========================================
   41. CURRENT YEAR
========================================= */

if (currentYearElement) {
    currentYearElement.textContent =
        new Date().getFullYear();
}

/* =========================================
   STORAGE WARNING BANNER
========================================= */

function showStorageWarning() {
    if (storageProblemKeys.size === 0) return;

    const banner = document.createElement("div");
    banner.className = "storage-warning";
    banner.setAttribute("role", "alert");

    banner.textContent =
        `Warning: stored data for ${[...storageProblemKeys].join(", ")} ` +
        "could not be read. Saving is disabled for it to protect your data. " +
        "A copy of the unreadable data was kept. " +
        "Restore from your backup before continuing.";

    document.body.prepend(banner);
}
/* =========================================
   42. INITIAL APPLICATION RENDER
========================================= */

function initializeApplication() {
    showStorageWarning();

    refreshBookInterface();

    displayMembers();

    updateActiveNavigation();

    console.log(
        "AH Nafi Academy Library System initialized."
    );

    console.log("Book titles loaded:", books.length);
    console.log("Physical copies loaded:", bookCopies.length);
    console.log("Members loaded:", members.length);
}


initializeApplication();