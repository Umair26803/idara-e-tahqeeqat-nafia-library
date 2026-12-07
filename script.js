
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
/* =========================================
   4. DOM ELEMENTS
========================================= */

const bookForm = document.getElementById("bookForm");

const bookTitleInput = document.getElementById("bookTitle");
const bookAuthorInput = document.getElementById("bookAuthor");
const bookISBNInput = document.getElementById("bookISBN");
const bookCategoryInput = document.getElementById("bookCategory");

const editingBookIdInput = document.getElementById("editingBookId");

const bookSubmitButton = document.getElementById("bookSubmitButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const bookMessage = document.getElementById("bookMessage");

const bookList = document.getElementById("bookList");
const recentBooksList = document.getElementById("recentBooksList");

const bookSearch = document.getElementById("bookSearch");
const searchButton = document.getElementById("searchButton");
const categoryFilterSelect = document.getElementById("categoryFilterSelect");

const totalBooksElement = document.getElementById("totalBooks");
const availableBooksElement = document.getElementById("availableBooks");
const borrowedBooksElement = document.getElementById("borrowedBooks");
const overdueBooksElement = document.getElementById("overdueBooks");

const secondAddBookButton = document.getElementById("secondAddBookButton");

/* Member elements */

/* Member elements */

const memberForm = document.getElementById("memberForm");
const memberNameInput = document.getElementById("memberName");
const memberEmailInput = document.getElementById("memberEmail");
const memberPhoneInput = document.getElementById("memberPhone");

const editingMemberIdInput = document.getElementById("editingMemberId");

const memberSubmitButton = document.getElementById("memberSubmitButton");
const cancelMemberEditButton = document.getElementById("cancelMemberEditButton");

const memberMessage = document.getElementById("memberMessage");
const memberList = document.getElementById("memberList");

const currentYearElement = document.getElementById("currentYear");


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


function loadFromStorage(key, fallbackData) {
    try {
        const savedData = localStorage.getItem(key);

        if (savedData === null) {
            return fallbackData.map(item => ({ ...item }));
        }

        const parsedData = JSON.parse(savedData);

        if (!Array.isArray(parsedData)) {
            throw new Error("Stored data is not an array.");
        }

        return parsedData;

    } catch (error) {
        console.error(`Error loading ${key}:`, error);

        return fallbackData.map(item => ({ ...item }));
    }
}


function saveToStorage(key, data) {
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

    const allowedStatuses = ["Available", "Borrowed", "Overdue"];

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

    return {
        ...member,

        id: String(member.id || generateId("member")),
        name: String(member.name || "").trim(),
        memberId: String(member.memberId || "").trim(),
        email: String(member.email || "").trim(),
        phone: String(member.phone || "").trim(),
        membershipDate: String(member.membershipDate || ""),
        status: String(member.status || "Active").trim()
    };
}

function normalizeBookCopy(copy = {}) {
    // Step 1: Check that the incoming data is an object.
    if (!copy || typeof copy !== "object" || Array.isArray(copy)) {
        copy = {};
    }

    // Step 2: Define the statuses allowed for physical copies.
    const allowedStatuses = ["Available", "Borrowed", "Overdue"];

    // Step 3: Read and standardize the stored status.
    const storedStatus = String(
        copy.status || "Available"
    ).trim().toLowerCase();

    // Step 4: Use a valid status, or default to Available.
    const validStatus = allowedStatuses.find(
        status => status.toLowerCase() === storedStatus
    ) || "Available";

    // Step 5: Return a properly structured physical-copy record.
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


repairBookIds();
repairMemberIds();
repairMemberNumbers();

/* =========================================
   8A. MIGRATE EXISTING BOOKS TO PHYSICAL COPIES
========================================= */

function migrateExistingBooksToCopies() {

    // Step 1: Check whether migration has already completed.
    const migrationStatus = localStorage.getItem(
        BOOK_COPIES_MIGRATION_KEY
    );

    if (migrationStatus === "completed") {
        console.log("Physical-copy migration already completed.");
        return;
    }


    // Step 2: Check whether physical-copy storage already exists.
    const existingCopyStorage = localStorage.getItem(
        BOOK_COPIES_STORAGE_KEY
    );

    if (existingCopyStorage !== null) {
        console.log(
            "Physical-copy storage already exists. Migration skipped."
        );
        return;
    }


    // Step 3: Create one initial physical copy for each catalogue book.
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


    // Step 4: Save the physical copies.
    const saved = saveToStorage(
        BOOK_COPIES_STORAGE_KEY,
        initialCopies
    );

    if (!saved) {
        console.error(
            "Physical-copy migration failed. Copies could not be saved."
        );
        return;
    }


    // Step 5: Update the in-memory collection.
    bookCopies = initialCopies;


    // Step 6: Record migration completion.
    try {
        localStorage.setItem(
            BOOK_COPIES_MIGRATION_KEY,
            "completed"
        );

        console.log(
            "Physical-copy migration completed successfully."
        );

        console.log(
            "Physical copies created:",
            bookCopies.length
        );

    } catch (error) {
        console.error(
            "Copies were saved, but the migration marker could not be saved:",
            error
        );
    }
}
migrateExistingBooksToCopies();


/* =========================================
   9. MEMBER ID GENERATOR
========================================= */

function generateMemberNumber() {
    let highestNumber = 0;

    members.forEach(member => {
        const match = String(member.memberId).match(/^MBR-(\d+)$/);

        if (match) {
            highestNumber = Math.max(
                highestNumber,
                Number(match[1])
            );
        }
    });

    return `MBR-${String(highestNumber + 1).padStart(4, "0")}`;
}


/* =========================================
   10. ISBN VALIDATION
========================================= */

function normalizeISBN(isbn) {
    return String(isbn)
        .replace(/[\s-]/g, "")
        .toUpperCase();
}


function isValidISBN(isbn) {
    const cleanISBN = normalizeISBN(isbn);

    /* ISBN-10 validation */

    if (/^\d{9}[\dX]$/.test(cleanISBN)) {
        let sum = 0;

        for (let i = 0; i < 10; i++) {
            const character = cleanISBN[i];

            const value = character === "X"
                ? 10
                : Number(character);

            sum += value * (10 - i);
        }

        return sum % 11 === 0;
    }

    /* ISBN-13 validation */

    if (/^\d{13}$/.test(cleanISBN)) {
        let sum = 0;

        for (let i = 0; i < 12; i++) {
            const weight = i % 2 === 0 ? 1 : 3;

            sum += Number(cleanISBN[i]) * weight;
        }

        const checkDigit = (10 - (sum % 10)) % 10;

        return checkDigit === Number(cleanISBN[12]);
    }

    return false;
}


function isDuplicateISBN(isbn, excludedBookId = null) {
    const cleanISBN = normalizeISBN(isbn);

    return books.some(book => {
        if (book.id === excludedBookId) {
            return false;
        }

        return normalizeISBN(book.isbn) === cleanISBN;
    });
}


/* =========================================
   11. SAVE BOOK DATA
========================================= */

function saveBooks(updatedBooks) {
    const saved = saveToStorage(
        BOOK_STORAGE_KEY,
        updatedBooks
    );

    if (saved) {
        books = updatedBooks;
        return true;
    }

    return false;
}


/* =========================================
   12. CREATE BOOK CARD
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

    const footer = document.createElement("div");
    footer.className = "book-card-footer";

    const status = document.createElement("span");
    status.className = "status-badge";

    const normalizedStatus = book.status.toLowerCase();

    if (normalizedStatus === "available") {
        status.classList.add("status-available");
    } else if (normalizedStatus === "borrowed") {
        status.classList.add("status-borrowed");
    } else if (normalizedStatus === "overdue") {
        status.classList.add("status-overdue");
    }

    status.textContent = book.status;

    const actions = document.createElement("div");
    actions.className = "book-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "edit-button";
    editButton.dataset.action = "edit";
    editButton.dataset.id = book.id;
    editButton.textContent = "Edit";
    editButton.setAttribute("aria-label", `Edit ${book.title}`);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = book.id;
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${book.title}`);

    actions.append(editButton, deleteButton);
    footer.append(status, actions);

    card.append(title, author, details, footer);

    return card;
}


/* =========================================
   13. DISPLAY BOOKS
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
   14. RECENTLY ADDED BOOKS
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
   15. CATEGORY FILTER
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
   16. SEARCH AND FILTER LOGIC
========================================= */

function refreshBookInterface() {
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
   17. DASHBOARD STATISTICS
========================================= */

function updateDashboard() {
    const total = books.length;

    const available = books.filter(book =>
        book.status.toLowerCase() === "available"
    ).length;

    const borrowed = books.filter(book =>
        book.status.toLowerCase() === "borrowed"
    ).length;

    const overdue = books.filter(book =>
        book.status.toLowerCase() === "overdue"
    ).length;

    totalBooksElement.textContent = total;
    availableBooksElement.textContent = available;
    borrowedBooksElement.textContent = borrowed;
    overdueBooksElement.textContent = overdue;
}


/* =========================================
   18. RESET BOOK FORM
========================================= */

function resetBookForm() {
    bookForm.reset();

    editingBookIdInput.value = "";

    bookSubmitButton.textContent = "Add Book";
    cancelEditButton.classList.add("hidden");

    clearMessage(bookMessage);
}


/* =========================================
   19. EDIT BOOK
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
   20. DELETE BOOK
========================================= */

function deleteBook(bookId) {
    const book = books.find(item => item.id === bookId);

    if (!book) return;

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
   21. BOOK FORM SUBMISSION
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

    /*
       An unchanged legacy ISBN is allowed during editing.
       A new or changed ISBN must pass checksum validation.
    */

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


    /* UPDATE EXISTING BOOK */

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


    /* ADD NEW BOOK */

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
            "New book added successfully.",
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
   22. BOOK CARD ACTIONS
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
});


/* =========================================
   23. SEARCH EVENTS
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
   24. CATEGORY FILTER EVENT
========================================= */

categoryFilterSelect.addEventListener("change", function () {
    refreshBookInterface();
});


/* =========================================
   25. CANCEL BOOK EDITING
========================================= */

cancelEditButton.addEventListener("click", function () {
    resetBookForm();
});


/* =========================================
   26. SECOND ADD BOOK BUTTON
========================================= */

secondAddBookButton.addEventListener("click", function () {
    resetBookForm();

    document.getElementById("book-registration").scrollIntoView({
        behavior: "smooth"
    });

    bookTitleInput.focus({ preventScroll: true });
});


/* =========================================
   27. SAVE MEMBER DATA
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
   28. MEMBER VALIDATION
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
   29. RESET MEMBER FORM
========================================= */

function resetMemberForm() {
    memberForm.reset();

    editingMemberIdInput.value = "";

    memberSubmitButton.textContent = "Register Member";
    cancelMemberEditButton.classList.add("hidden");

    clearMessage(memberMessage);
}


/* =========================================
   30. EDIT MEMBER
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

    memberSubmitButton.textContent = "Update Member";
    cancelMemberEditButton.classList.remove("hidden");

    clearMessage(memberMessage);

    document.getElementById("members").scrollIntoView({
        behavior: "smooth"
    });

    memberNameInput.focus({ preventScroll: true });
}


/* =========================================
   31. MEMBER DIRECTORY DISPLAY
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

    const fragment = document.createDocumentFragment();

    members.forEach(member => {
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
        status.className = "member-status";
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
   DELETE MEMBER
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

        // Reset the form if this member was being edited.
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
   32. MEMBER EDIT BUTTON HANDLING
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
   33. MEMBER REGISTRATION AND UPDATING
========================================= */

memberForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = memberNameInput.value.trim();
    const email = memberEmailInput.value.trim();
    const phone = memberPhoneInput.value.trim();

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
            phone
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
            status: "Active"
        };

        updatedMembers = [...members, newMember];

        successMessage =
            `Member registered successfully. Member ID: ${newMember.memberId}`;
    }

    if (saveMembers(updatedMembers)) {
        resetMemberForm();
        displayMembers();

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
   34. CANCEL MEMBER EDIT
========================================= */

cancelMemberEditButton.addEventListener("click", function () {
    resetMemberForm();
});


/* =========================================
   35. NAVIGATION ACTIVE STATE
========================================= */

const navigationLinks = document.querySelectorAll(".nav-link");


function updateActiveNavigation() {
    const currentHash = window.location.hash || "#dashboard";

    navigationLinks.forEach(link => {
        const isActive = link.getAttribute("href") === currentHash;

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


window.addEventListener("hashchange", updateActiveNavigation);


/* =========================================
   32. CURRENT YEAR
========================================= */

if (currentYearElement) {
    currentYearElement.textContent = new Date().getFullYear();
}


/* =========================================
   33. INITIAL APPLICATION RENDER
========================================= */

function initializeApplication() {
    refreshBookInterface();

    displayMembers();

    updateActiveNavigation();

    console.log("AH Nafi Academy Library System initialized.");
    console.log("Books loaded:", books.length);
    console.log("Members loaded:", members.length);
}


initializeApplication();
