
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


// Ensure every book has required properties and a unique ID.

books.forEach(function(book) {

    if (!book.id) {
        book.id = generateBookId();
    }

    if (!book.status) {
        book.status = "Available";
    }

    if (book.isbn === undefined || book.isbn === null) {
        book.isbn = "";
    }

});


// Save initialized books.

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


// Submit Button

const submitButton = bookForm.querySelector(
    'button[type="submit"]'
);


// Remember the original button text.

const defaultSubmitButtonText = submitButton.textContent.trim();


/* =========================================
   5. EDIT BOOK STATE
========================================= */

// null means we are adding a new book.
// A book ID means we are editing an existing book.

let editingBookId = null;


/* =========================================
   6. DISPLAY FORM MESSAGES
========================================= */

function showMessage(message, type) {

    bookMessage.textContent = message;

    bookMessage.className = type;

}


/* =========================================
   7. RESET EDIT MODE
========================================= */

function resetEditMode() {

    editingBookId = null;

    submitButton.textContent = defaultSubmitButtonText;

}


/* =========================================
   8. POPULATE CATEGORY FILTER
========================================= */

function populateCategoryFilter() {

    // Get category names from all books.

    const categories = books.map(function(book) {
        return book.category;
    });


    // Remove duplicate categories.

    const uniqueCategories = [...new Set(categories)];


    // Sort categories alphabetically.

    uniqueCategories.sort();


    // Remember the selected category.

    const selectedCategory = categoryFilterSelect.value;


    // Create the default option.

    const defaultOption = document.createElement("option");

    defaultOption.value = "All";

    defaultOption.textContent = "All Categories";


    // Create a document fragment.

    const optionsFragment = document.createDocumentFragment();

    optionsFragment.appendChild(defaultOption);


    // Create an option for each category.

    uniqueCategories.forEach(function(category) {

        const option = document.createElement("option");

        option.value = category;

        option.textContent = category;

        optionsFragment.appendChild(option);

    });


    // Replace existing dropdown options.

    categoryFilterSelect.replaceChildren(optionsFragment);


    // Restore the previous selection if it still exists.

    if (uniqueCategories.includes(selectedCategory)) {
        categoryFilterSelect.value = selectedCategory;
    } else {
        categoryFilterSelect.value = "All";
    }

}


/* =========================================
   9. DISPLAY BOOKS AS CARDS
========================================= */

function displayBooks() {

    // Clear existing cards.

    bookList.replaceChildren();


    // Get search text.

    const searchText = bookSearch.value.toLowerCase().trim();


    // Get selected category.

    const selectedCategory = categoryFilterSelect.value;


    // Filter books.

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


    // Display a message if no books match.

    if (filteredBooks.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.textContent = "No books found.";

        emptyMessage.className = "empty-message";

        bookList.appendChild(emptyMessage);

        return;

    }


    // Create a card for every matching book.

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


        // Add category and ISBN to metadata.

        bookMeta.appendChild(category);

        bookMeta.appendChild(isbn);


        // Edit Button

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.className = "book-edit-btn";

        editButton.dataset.bookId = book.id;


        // Delete Button

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "book-delete-btn";

        deleteButton.dataset.bookId = book.id;


        // Assemble the complete card.

        bookCard.appendChild(bookCover);

        bookCard.appendChild(title);

        bookCard.appendChild(author);

        bookCard.appendChild(bookMeta);

        bookCard.appendChild(status);

        bookCard.appendChild(editButton);

        bookCard.appendChild(deleteButton);


        // Add card to the page.

        bookList.appendChild(bookCard);

    });

}


/* =========================================
   10. ISBN VALIDATION
========================================= */

function isValidISBN(isbn) {

    // ISBN is optional.

    if (!isbn) {
        return true;
    }


    // Remove hyphens and spaces.

    const cleanISBN = isbn.replace(/[-\s]/g, "");


    // Accept 10 or 13 digits.

    return /^\d{10}$/.test(cleanISBN) ||
        /^\d{13}$/.test(cleanISBN);

}


/* =========================================
   11. UPDATE DASHBOARD STATISTICS
========================================= */

function updateDashboardStats() {

    const totalBooks = books.length;


    const availableBooks = books.filter(function(book) {
        return book.status === "Available";
    }).length;


    const borrowedBooks = books.filter(function(book) {
        return book.status === "Borrowed";
    }).length;


    const overdueBooks = books.filter(function(book) {
        return book.status === "Overdue";
    }).length;


    // Update dashboard elements.

    totalBooksElement.textContent = totalBooks;

    availableBooksElement.textContent = availableBooks;

    borrowedBooksElement.textContent = borrowedBooks;

    overdueBooksElement.textContent = overdueBooks;

}


/* =========================================
   12. ADD AND UPDATE BOOKS
========================================= */

bookForm.addEventListener("submit", function(event) {

    // Prevent page refresh.

    event.preventDefault();


    // Get form values.

    const title = bookTitle.value.trim();

    const author = bookAuthor.value.trim();

    const isbn = bookISBN.value.trim();

    const category = bookCategory.value;


    // Validate required fields.

    if (!title || !author || !category) {

        showMessage(
            "Please fill in all required fields.",
            "error"
        );

        return;

    }


    // Validate ISBN if provided.

    if (!isValidISBN(isbn)) {

        showMessage(
            "Please enter a valid 10 or 13 digit ISBN.",
            "error"
        );

        return;

    }


    // Check for duplicate ISBN.
    // Ignore the current book when editing it.

    const duplicateISBN = books.some(function(book) {

        if (book.id === editingBookId) {
            return false;
        }

        return isbn &&
            book.isbn &&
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


    /* -------------------------------------
       UPDATE EXISTING BOOK
    ------------------------------------- */

    if (editingBookId !== null) {

        const bookToUpdate = books.find(function(book) {
            return book.id === editingBookId;
        });


        if (!bookToUpdate) {

            showMessage(
                "Book could not be found.",
                "error"
            );

            resetEditMode();

            return;

        }


        // Update the existing book.
        // Its ID and status remain unchanged.

        bookToUpdate.title = title;

        bookToUpdate.author = author;

        bookToUpdate.isbn = isbn;

        bookToUpdate.category = category;


        showMessage(
            "Book updated successfully!",
            "success"
        );

    }


    /* -------------------------------------
       ADD NEW BOOK
    ------------------------------------- */

    else {

        const newBook = {

            id: generateBookId(),

            title: title,

            author: author,

            category: category,

            isbn: isbn,

            status: "Available"

        };


        books.push(newBook);


        showMessage(
            "Book added successfully!",
            "success"
        );

    }


    // Save changes to LocalStorage.

    localStorage.setItem(
        "libraryBooks",
        JSON.stringify(books)
    );


    // Return to Add Book mode.

    resetEditMode();


    // Clear the form.

    bookForm.reset();


    // Refresh the interface.

    populateCategoryFilter();

    displayBooks();

    updateDashboardStats();

});


/* =========================================
   13. EDIT BOOK FUNCTIONALITY
========================================= */

bookList.addEventListener("click", function(event) {

    // Find the Edit button.

    const editButton = event.target.closest(".book-edit-btn");


    // Stop if another element was clicked.

    if (!editButton) {
        return;
    }


    // Get the selected book ID.

    const bookId = editButton.dataset.bookId;


    // Find the existing book.

    const selectedBook = books.find(function(book) {
        return book.id === bookId;
    });


    if (!selectedBook) {

        showMessage("Book could not be found.", "error");

        return;

    }


    // Enter Edit Mode.

    editingBookId = selectedBook.id;


    // Fill the form with existing information.

    bookTitle.value = selectedBook.title;

    bookAuthor.value = selectedBook.author;

    bookISBN.value = selectedBook.isbn || "";

    bookCategory.value = selectedBook.category;


    // Change submit button text.

    submitButton.textContent = "Update Book";


    // Display an instruction.

    showMessage(
        "Editing: " + selectedBook.title,
        "success"
    );


    // Scroll to the form.

    bookForm.scrollIntoView({
        behavior: "smooth",
        block: "center",
    });
    const bookData = {
        title: bookTitle.value.trim(),
        author: bookAuthor.value.trim(),
        isbn: bookISBN.value.trim(),
        category: bookCategory.value.trim()
    };  
    const validationError = validateBookData(bookData);
    if (validationError) {
        showMessage(validationError, "error");
        return;
    }   


    // Focus on the title field.

    bookTitle.focus();

});


/* =========================================
   14. DELETE BOOK FUNCTIONALITY
========================================= */

bookList.addEventListener("click", function(event) {

    // Find the Delete button.

    const deleteButton = event.target.closest(".book-delete-btn");


    // Stop if another element was clicked.

    if (!deleteButton) {
        return;
    }


    // Get the selected book ID.

    const bookId = deleteButton.dataset.bookId;


    // Ask for confirmation.

    const confirmDelete = confirm(
        "Are you sure you want to delete this book?"
    );


    if (!confirmDelete) {
        return;
    }


    // Remove the selected book.

    books = books.filter(function(book) {
        return book.id !== bookId;
    });


    // If the deleted book was being edited, reset the form.

    if (editingBookId === bookId) {

        bookForm.reset();

        resetEditMode();

    }


    // Save updated data.

    localStorage.setItem(
        "libraryBooks",
        JSON.stringify(books)
    );


    // Refresh the interface.

    populateCategoryFilter();

    displayBooks();

    updateDashboardStats();


    showMessage(
        "Book deleted successfully!",
        "success"
    );

});


/* =========================================
   15. SEARCH BOOKS
========================================= */

bookSearch.addEventListener("input", function() {
    displayBooks();
});


/* =========================================
   16. FILTER BOOKS BY CATEGORY
========================================= */

categoryFilterSelect.addEventListener("change", function() {
    displayBooks();
});


/* =========================================
   17. SECOND ADD BOOK BUTTON
========================================= */

secondAddBookButton.addEventListener("click", function() {

    // If currently editing, return to Add Book mode.

    if (editingBookId !== null) {

        bookForm.reset();

        resetEditMode();

    }


    bookForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });


    bookTitle.focus();

});


/* =========================================
   18. INITIALIZE LIBRARY
========================================= */

// Populate category dropdown.

populateCategoryFilter();


// Display all books.

displayBooks();


// Update dashboard statistics.

updateDashboardStats();
function validateBookData(book) {
    if (!book.title) {
        return "Please enter a book title.";
    }

    if (!book.author) {
        return "Please enter the author's name.";
    }

    if (!book.category) {
        return "Please select a book category.";
    }

    return null;
}   