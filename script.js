
/* =========================================
   1. INITIAL BOOK DATA
========================================= */

const defaultBooks = [
    {
        title: "Talk to Allah",
        author: "Ayesha Syahire",
        category: "Islamic Studies",
        isbn: "971-0624122183",
        status: "Available"
    },
    {
        title: "The Alchemist",
        author: "Paulo Coelho",
        category: "Fiction",
        isbn: "981-0926377843",
        status: "Available"
    },
    {
        title: "Rich Dad Poor Dad",
        author: "Robert Kiyosaki",
        category: "Finance",
        isbn: "978-1473639421",
        status: "Available"
    },
    {
        title: "The Psychology of Money",
        author: "Morgan Housel",
        category: "Finance",
        isbn: "978-0857197689",
        status: "Available"
    }
];


/* =========================================
   2. GENERATE UNIQUE BOOK ID
========================================= */

function generateBookId() {

    return "book-" + Date.now() + "-" +
        Math.random().toString(36).slice(2, 9);

}


/* =========================================
   3. LOAD BOOKS FROM LOCAL STORAGE
========================================= */

let books = [];

try {

    const savedBooks = localStorage.getItem("libraryBooks");

    books = savedBooks ? JSON.parse(savedBooks) : defaultBooks;

    if (!Array.isArray(books)) {
        books = defaultBooks;
    }

} catch (error) {

    console.error("Error loading books:", error);

    books = defaultBooks;

}


// Make sure every book has a status and unique ID

books.forEach(function(book) {

    if (!book.status) {
        book.status = "Available";
    }

    if (!book.id) {
        book.id = generateBookId();
    }

    // Support older records without an ISBN
    if (book.isbn === undefined || book.isbn === null) {
        book.isbn = "";
    }

});


// Save books with their updated information

localStorage.setItem("libraryBooks", JSON.stringify(books));


/* =========================================
   4. SELECT HTML ELEMENTS
========================================= */

// Add Book Form

const bookForm = document.getElementById("bookForm");

const bookTitle = document.getElementById("bookTitle");
const bookAuthor = document.getElementById("bookAuthor");
const bookISBN = document.getElementById("bookISBN");
const bookCategory = document.getElementById("bookCategory");


// Search and Filter

const bookSearch = document.getElementById("bookSearch");

const categoryFilterSelect =
    document.getElementById("categoryFilterSelect");


// Book Display

const bookMessage = document.getElementById("bookMessage");

const bookList = document.getElementById("bookList");


// Second Add Book Button

const secondAddBookButton =
    document.getElementById("secondAddBookButton");


// Dashboard Statistics

const totalBooksElement =
    document.getElementById("totalBooks");

const availableBooksElement =
    document.getElementById("availableBooks");

const borrowedBooksElement =
    document.getElementById("borrowedBooks");

const overdueBooksElement =
    document.getElementById("overdueBooks");


/* =========================================
   5. DISPLAY FORM MESSAGES
========================================= */

function showMessage(message, type) {

    bookMessage.textContent = message;

    bookMessage.className = type;

}


/* =========================================
   6. POPULATE CATEGORY FILTER
========================================= */

function populateCategoryFilter() {

    // Get all category names

    const categories = books.map(function(book) {

        return book.category;

    });


    // Remove duplicate categories

    const uniqueCategories = [...new Set(categories)];


    // Arrange categories alphabetically

    uniqueCategories.sort();


    // Remember currently selected category

    const selectedCategory = categoryFilterSelect.value;


    // Create default option

    const defaultOption = document.createElement("option");

    defaultOption.value = "All";

    defaultOption.textContent = "All Categories";


    // Create a document fragment

    const optionsFragment = document.createDocumentFragment();

    optionsFragment.appendChild(defaultOption);


    // Create category options

    uniqueCategories.forEach(function(category) {

        const option = document.createElement("option");

        option.value = category;

        option.textContent = category;

        optionsFragment.appendChild(option);

    });


    // Replace old options with new options

    categoryFilterSelect.replaceChildren(optionsFragment);


    // Restore previously selected category if it still exists

    if (uniqueCategories.includes(selectedCategory)) {

        categoryFilterSelect.value = selectedCategory;

    } else {

        categoryFilterSelect.value = "All";

    }

}


/* =========================================
   7. DISPLAY BOOKS AS CARDS
========================================= */

function displayBooks() {

    // Clear previously displayed books

    bookList.replaceChildren();


    // Get search text

    const searchText = bookSearch.value.toLowerCase().trim();


    // Get selected category

    const selectedCategory = categoryFilterSelect.value;


    // Filter books

    const filteredBooks = books.filter(function(book) {

        const matchesSearch =
            book.title.toLowerCase().includes(searchText) ||
            book.author.toLowerCase().includes(searchText) ||
            (book.isbn || "").toLowerCase().includes(searchText);


        const matchesCategory =
            selectedCategory === "All" ||
            book.category === selectedCategory;


        return matchesSearch && matchesCategory;

    });


    // Display message if no books are found

    if (filteredBooks.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.textContent = "No books found.";

        emptyMessage.className = "empty-message";

        bookList.appendChild(emptyMessage);

        return;

    }


    // Create a card for every book

    filteredBooks.forEach(function(book) {

        // Main Card

        const bookCard = document.createElement("div");

        bookCard.className = "book-card";


        // Book Cover

        const bookCover = document.createElement("div");

        bookCover.className = "book-cover";

        bookCover.textContent = "📚";


        // Book Title

        const title = document.createElement("h3");

        title.textContent = book.title;


        // Book Author

        const author = document.createElement("p");

        author.textContent = "By " + book.author;


        // Book Information

        const bookMeta = document.createElement("div");

        bookMeta.className = "book-meta";


        // Category

        const category = document.createElement("p");

        category.textContent = "Category: " + book.category;


        // ISBN

        const isbn = document.createElement("p");

        isbn.textContent = "ISBN: " + (book.isbn || "Not provided");


        // Status Badge

        const status = document.createElement("span");

        status.className = "status " + book.status.toLowerCase();

        status.textContent = book.status;


        // Add information to book metadata

        bookMeta.appendChild(category);

        bookMeta.appendChild(isbn);


        // Delete Button

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "book-delete-btn";

        // Store the book's unique ID on the button

        deleteButton.dataset.bookId = book.id;


        // Add all elements to the card

        bookCard.appendChild(bookCover);

        bookCard.appendChild(title);

        bookCard.appendChild(author);

        bookCard.appendChild(bookMeta);

        bookCard.appendChild(status);

        bookCard.appendChild(deleteButton);


        // Add complete card to the book list

        bookList.appendChild(bookCard);

    });

}


/* =========================================
   8. ISBN VALIDATION
========================================= */

function isValidISBN(isbn) {

    // Empty ISBN is allowed

    if (!isbn) {
        return true;
    }


    // Remove hyphens and spaces

    const cleanISBN = isbn.replace(/[-\s]/g, "");


    // Check ISBN length

    return /^\d{10}$/.test(cleanISBN) ||
        /^\d{13}$/.test(cleanISBN);

}


/* =========================================
   9. UPDATE DASHBOARD STATISTICS
========================================= */

function updateDashboardStats() {

    // Total Books

    const totalBooks = books.length;


    // Available Books

    const availableBooks = books.filter(function(book) {

        return book.status === "Available";

    }).length;


    // Borrowed Books

    const borrowedBooks = books.filter(function(book) {

        return book.status === "Borrowed";

    }).length;


    // Overdue Books

    const overdueBooks = books.filter(function(book) {

        return book.status === "Overdue";

    }).length;


    // Update HTML

    totalBooksElement.textContent = totalBooks;

    availableBooksElement.textContent = availableBooks;

    borrowedBooksElement.textContent = borrowedBooks;

    overdueBooksElement.textContent = overdueBooks;

}


/* =========================================
   10. ADD NEW BOOK
========================================= */

bookForm.addEventListener("submit", function(event) {

    // Prevent page refresh

    event.preventDefault();


    // Get form values

    const title = bookTitle.value.trim();

    const author = bookAuthor.value.trim();

    const isbn = bookISBN.value.trim();

    const category = bookCategory.value;


    // Validate required fields

    if (!title || !author || !category) {

        showMessage("Please fill in all required fields.", "error");

        return;

    }


    // Validate ISBN only if provided

    if (!isValidISBN(isbn)) {

        showMessage(
            "Please enter a valid 10 or 13 digit ISBN.",
            "error"
        );

        return;

    }


    // Check duplicate ISBN only if provided

    if (isbn) {

        const duplicateISBN = books.some(function(book) {

            return book.isbn &&
                book.isbn.replace(/[-\s]/g, "") ===
                isbn.replace(/[-\s]/g, "");

        });


        if (duplicateISBN) {

            showMessage(
                "This ISBN already exists in your library.",
                "error"
            );

            return;

        }

    }


    // Create new book object

    const newBook = {

        id: generateBookId(),

        title: title,

        author: author,

        category: category,

        isbn: isbn,

        status: "Available"

    };


    // Add new book to array

    books.push(newBook);


    // Save updated books

    localStorage.setItem("libraryBooks", JSON.stringify(books));


    // Refresh website

    populateCategoryFilter();

    displayBooks();

    updateDashboardStats();


    // Reset form

    bookForm.reset();


    // Display success message

    showMessage("Book added successfully!", "success");

});


/* =========================================
   11. DELETE BOOK FUNCTIONALITY
========================================= */

// Event Delegation

bookList.addEventListener("click", function(event) {

    // Find the Delete button that was clicked

    const deleteButton = event.target.closest(".book-delete-btn");


    // Stop if another part of the card was clicked

    if (!deleteButton) {

        return;

    }


    // Get the selected book's ID

    const bookId = deleteButton.dataset.bookId;


    // Ask for confirmation

    const confirmDelete = confirm(
        "Are you sure you want to delete this book?"
    );


    // Stop if the user cancels

    if (!confirmDelete) {

        return;

    }


    // Remove the selected book

    books = books.filter(function(book) {

        return book.id !== bookId;

    });


    // Save updated data

    localStorage.setItem("libraryBooks", JSON.stringify(books));


    // Refresh the interface

    populateCategoryFilter();

    displayBooks();

    updateDashboardStats();


    // Show confirmation message

    showMessage("Book deleted successfully!", "success");

});


/* =========================================
   12. SEARCH BOOKS
========================================= */

bookSearch.addEventListener("input", function() {

    displayBooks();

});


/* =========================================
   13. FILTER BOOKS BY CATEGORY
========================================= */

categoryFilterSelect.addEventListener("change", function() {

    displayBooks();

});


/* =========================================
   14. SECOND ADD BOOK BUTTON
========================================= */

secondAddBookButton.addEventListener("click", function() {

    bookForm.scrollIntoView({

        behavior: "smooth",

        block: "center"

    });

    bookTitle.focus();

});


/* =========================================
   15. INITIALIZE LIBRARY
========================================= */

// Populate category dropdown

populateCategoryFilter();


// Display all books

displayBooks();


// Update dashboard

updateDashboardStats();
