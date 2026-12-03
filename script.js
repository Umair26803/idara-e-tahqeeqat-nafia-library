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

const memberForm = document.getElementById("memberForm");
const memberNameInput = document.getElementById("memberName");
const memberEmailInput = document.getElementById("memberEmail");
const memberPhoneInput = document.getElementById("memberPhone");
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
        id: String(book.id || generateId("book")),
        title: String(book.title || "").trim(),
        author: String(book.author || "").trim(),
        category: String(book.category || "Other").trim(),
        isbn: String(book.isbn || "").trim(),
        status: validStatus
    };
}


function normalizeMember(member = {}) {
    if (!member || typeof member !== "object" || Array.isArray(member)) {
        member = {};
    }

    return {
        id: String(member.id || generateId("member")),
        name: String(member.name || "").trim(),
        memberId: String(member.memberId || "").trim(),
        email: String(member.email || "").trim(),
        phone: String(member.phone || "").trim(),
        membershipDate: String(member.membershipDate || ""),
        status: String(member.status || "Active").trim()
    };
}


/* =========================================
   7. LOAD APPLICATION DATA
========================================= */

let books = loadFromStorage(
    BOOK_STORAGE_KEY,
    defaultBooks
).map(normalizeBook);


let members = loadFromStorage(
    MEMBER_STORAGE_KEY,
    defaultMembers
).map(normalizeMember);


/* =========================================
   8. MEMBER ID REPAIR
========================================= */

function repairMemberNumbers() {
    let highestNumber = 0;
    let changed = false;

    members.forEach(member => {
        const match = member.memberId.match(/^MBR-(\d+)$/);

        if (match) {
            highestNumber = Math.max(
                highestNumber,
                Number(match[1])
            );
        }
    });

    const usedNumbers = new Set(
        members
            .map(member => {
                const match = member.memberId.match(/^MBR-(\d+)$/);
                return match ? Number(match[1]) : null;
            })
            .filter(number => number !== null)
    );

    members.forEach(member => {
        if (!/^MBR-\d+$/.test(member.memberId)) {
            do {
                highestNumber++;
            } while (usedNumbers.has(highestNumber));

            member.memberId =
                `MBR-${String(highestNumber).padStart(4, "0")}`;

            usedNumbers.add(highestNumber);
            changed = true;
        }
    });

    if (changed) {
        if (!saveToStorage(MEMBER_STORAGE_KEY, members)) {
            console.error("Unable to save repaired member IDs.");
        }
    }
}

repairMemberNumbers();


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
        .replace(/[^0-9Xx]/g, "")
        .toUpperCase();
}


function isValidISBNLength(isbn) {
    const cleanISBN = normalizeISBN(isbn);

    return cleanISBN.length === 10 ||
           cleanISBN.length === 13;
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

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = book.id;
    deleteButton.textContent = "Delete";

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

    const recentBooks = [...books].slice(-4).reverse();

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

    if (!isValidISBNLength(isbn)) {
        showMessage(
            bookMessage,
            "ISBN must contain 10 or 13 characters (excluding spaces and hyphens).",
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
        const existingBook = books.find(
            book => book.id === editingId
        );

        if (!existingBook) {
            showMessage(
                bookMessage,
                "The book you are trying to edit no longer exists.",
                "error"
            );

            return;
        }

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
        status: "Available"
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

    if (!button) return;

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

    bookTitleInput.focus();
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


function isDuplicateEmail(email) {
    const normalizedEmail = email.trim().toLowerCase();

    return members.some(member =>
        member.email.trim().toLowerCase() === normalizedEmail
    );
}

/* =========================================
   MEMBER DIRECTORY DISPLAY
========================================= */

function displayMembers() {

    memberList.innerHTML = "";

    if (members.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-message";
        emptyMessage.textContent = "No members have been registered yet.";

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

        card.append(
            name,
            memberNumber,
            email,
            phone,
            date,
            status
        );

        fragment.appendChild(card);

    });

    memberList.appendChild(fragment);

}
/* =========================================
   29. MEMBER REGISTRATION
========================================= */

memberForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = memberNameInput.value.trim();
    const email = memberEmailInput.value.trim();
    const phone = memberPhoneInput.value.trim();

    if (!name || !email || !phone) {
        showMessage(
            memberMessage,
            "Please complete all member fields.",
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

    if (isDuplicateEmail(email)) {
        showMessage(
            memberMessage,
            "A member with this email address already exists.",
            "error"
        );

        return;
    }

    const newMember = {
        id: generateId("member"),
        name,
        memberId: generateMemberNumber(),
        email,
        phone,
        membershipDate: getLocalDate(),
        status: "Active"
    };

    const updatedMembers = [...members, newMember];

    if (saveMembers(updatedMembers)) {
        memberForm.reset();
        displayMembers();

        showMessage(
            memberMessage,
            `Member registered successfully. Member ID: ${newMember.memberId}`,
            "success"
        );

        console.log("New member registered:", newMember);

    } else {
        showMessage(
            memberMessage,
            "Unable to register member. Please check browser storage.",
            "error"
        );
    }
});


/* =========================================
   30. NAVIGATION ACTIVE STATE
========================================= */

const navigationLinks = document.querySelectorAll(".nav-link");

navigationLinks.forEach(link => {
    link.addEventListener("click", function () {
        navigationLinks.forEach(navLink => {
            navLink.classList.remove("active");
        });

        this.classList.add("active");
    });
});


/* =========================================
   31. CURRENT YEAR
========================================= */

if (currentYearElement) {
    currentYearElement.textContent = new Date().getFullYear();
}


/* =========================================
   32. INITIAL APPLICATION RENDER
========================================= */

function initializeApplication() {

    refreshBookInterface();

    displayMembers();

    console.log("AH Nafi Academy Library System initialized.");
    console.log("Books loaded:", books.length);
    console.log("Members loaded:", members.length);

}

initializeApplication();