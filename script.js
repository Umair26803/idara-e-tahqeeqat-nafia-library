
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
   2. LOAD BOOKS FROM LOCAL STORAGE
========================================= */

let books;

const savedBooks = localStorage.getItem("books");

if (savedBooks !== null) {

    try {

        const parsedBooks = JSON.parse(savedBooks);

        if (Array.isArray(parsedBooks)) {
            books = parsedBooks;
        } else {
            books = defaultBooks;
        }

    } catch (error) {

        console.error("Unable to load saved books:", error);

        books = defaultBooks;
    }

} else {

    books = defaultBooks;
}


// Make sure every book has a status.

books.forEach(function(book) {

    if (!book.status) {
        book.status = "Available";
    }

});


// Save the initial or updated book data.

localStorage.setItem("books", JSON.stringify(books));


/* =========================================
   3. SELECT HTML ELEMENTS
========================================= */

// Book form elements

const bookForm = document.getElementById("bookForm");

const bookTitleInput = document.getElementById("bookTitle");

const bookAuthorInput = document.getElementById("bookAuthor");

const bookISBNInput = document.getElementById("bookISBN");

const bookCategoryInput = document.getElementById("bookCategory");


// Search and filter elements

const bookSearch = document.getElementById("bookSearch");

const categoryFilterSelect = document.getElementById("categoryFilterSelect");


// Other elements

const bookMessage = document.getElementById("bookMessage");

const bookList = document.getElementById("bookList");

const secondAddBookButton = document.getElementById("secondAddBookButton");


// Dashboard statistics elements

const totalBooksElement = document.getElementById("totalBooks");

const availableBooksElement = document.getElementById("availableBooks");

const borrowedBooksElement = document.getElementById("borrowedBooks");

const overdueBooksElement = document.getElementById("overdueBooks");


/* =========================================
   4. DISPLAY FORM MESSAGES
========================================= */

function showMessage(message, type) {

    if (!bookMessage) return;

    bookMessage.textContent = message;

    bookMessage.className = type;
}


/* =========================================
   5. POPULATE CATEGORY FILTER
========================================= */

function populateCategoryFilter() {

    if (!categoryFilterSelect) return;

    // Get all category names.

    const categories = books.map(function(book) {

        return book.category;

    });


    // Remove duplicate categories and sort alphabetically.

    const uniqueCategories = [...new Set(categories)].sort();


    // Remember the currently selected category.

    const previousSelection = categoryFilterSelect.value;


    // Clear existing options.

    categoryFilterSelect.replaceChildren();


    // Create the default option.

    const allOption = document.createElement("option");

    allOption.value = "";

    allOption.textContent = "All Categories";

    categoryFilterSelect.appendChild(allOption);


    // Create options for each category.

    uniqueCategories.forEach(function(category) {

        const option = document.createElement("option");

        option.value = category;

        option.textContent = category;

        categoryFilterSelect.appendChild(option);

    });


    // Restore previous selection if it still exists.

    if (uniqueCategories.includes(previousSelection)) {

        categoryFilterSelect.value = previousSelection;

    }

}


/* =========================================
   6. DISPLAY BOOKS
========================================= */

function displayBooks() {

    if (!bookList) return;

    // Clear previously displayed books.

    bookList.replaceChildren();


    // Get search and category filter values.

    const searchTerm = bookSearch
        ? bookSearch.value.toLowerCase().trim()
        : "";

    const selectedCategory = categoryFilterSelect
        ? categoryFilterSelect.value
        : "";


    // Filter books.

    const filteredBooks = books.filter(function(book) {

        const matchesSearch =
            book.title.toLowerCase().includes(searchTerm) ||
            book.author.toLowerCase().includes(searchTerm) ||
            book.isbn.toLowerCase().includes(searchTerm);

        const matchesCategory =
            selectedCategory === "" ||
            book.category === selectedCategory;

        return matchesSearch && matchesCategory;

    });


    // Display message if no books are found.

    if (filteredBooks.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.textContent = "No books found.";

        emptyMessage.className = "empty-message";

        bookList.appendChild(emptyMessage);

        return;
    }


    // Create and display each book card.

    filteredBooks.forEach(function(book) {

        const bookCard = document.createElement("div");

        bookCard.className = "dynamic-book";


        const title = document.createElement("h3");

        title.textContent = book.title;


        const author = document.createElement("p");

        author.textContent = "Author: " + book.author;


        const category = document.createElement("p");

        category.textContent = "Category: " + book.category;


        const isbn = document.createElement("p");

        isbn.textContent = "ISBN: " + book.isbn;


        const status = document.createElement("span");

        status.textContent = book.status;

        status.className = "book-status " + book.status.toLowerCase();


        // Add all elements to the book card.

        bookCard.append(
            title,
            author,
            category,
            isbn,
            status
        );


        // Add the card to the book list.

        bookList.appendChild(bookCard);

    });

}


/* =========================================
   7. VALIDATE ISBN
========================================= */

function isValidISBN(isbn) {

    // Remove hyphens and spaces.

    const cleanedISBN = isbn.replace(/[-\s]/g, "");


    // ISBN must contain either 10 or 13 digits.

    return /^\d{10}$|^\d{13}$/.test(cleanedISBN);

}


/* =========================================
   8. UPDATE DASHBOARD STATISTICS
========================================= */

function updateDashboardStats() {

    // Calculate total books.

    const totalBooks = books.length;


    // Count available books.

    const availableBooks = books.filter(function(book) {

        return book.status === "Available";

    }).length;


    // Count borrowed books.

    const borrowedBooks = books.filter(function(book) {

        return book.status === "Borrowed";

    }).length;


    // Count overdue books.

    const overdueBooks = books.filter(function(book) {

        return book.status === "Overdue";

    }).length;


    // Update dashboard HTML.

    if (totalBooksElement) {
        totalBooksElement.textContent = totalBooks;
    }

    if (availableBooksElement) {
        availableBooksElement.textContent = availableBooks;
    }

    if (borrowedBooksElement) {
        borrowedBooksElement.textContent = borrowedBooks;
    }

    if (overdueBooksElement) {
        overdueBooksElement.textContent = overdueBooks;
    }

}


/* =========================================
   9. ADD NEW BOOK
========================================= */

if (bookForm) {

    bookForm.addEventListener("submit", function(event) {

        // Prevent page refresh.

        event.preventDefault();


        // Get form values.

        const title = bookTitleInput.value.trim();

        const author = bookAuthorInput.value.trim();

        const isbn = bookISBNInput.value.trim();

        const category = bookCategoryInput.value;


        // Validate empty fields.

        if (!title || !author || !isbn || !category) {

            showMessage("Please fill in all fields.", "error");

            return;
        }


        // Validate ISBN.

        if (!isValidISBN(isbn)) {

            showMessage(
                "Please enter a valid 10 or 13 digit ISBN.",
                "error"
            );

            return;
        }


        // Check for duplicate ISBN.

        const duplicateISBN = books.some(function(book) {

            return book.isbn.replace(/[-\s]/g, "") ===
                isbn.replace(/[-\s]/g, "");

        });


        if (duplicateISBN) {

            showMessage("This ISBN already exists.", "error");

            return;
        }


        // Create a new book object.

        const newBook = {

            title: title,

            author: author,

            category: category,

            isbn: isbn,

            status: "Available"

        };


        // Add new book to the array.

        books.push(newBook);


        // Save updated books in LocalStorage.

        localStorage.setItem("books", JSON.stringify(books));


        // Refresh website components.

        populateCategoryFilter();

        displayBooks();

        updateDashboardStats();


        // Display success message.

        showMessage("Book added successfully!", "success");


        // Reset the form.

        bookForm.reset();

    });

}


/* =========================================
   10. SEARCH BOOKS
========================================= */

if (bookSearch) {

    bookSearch.addEventListener("input", function() {

        displayBooks();

    });

}


/* =========================================
   11. FILTER BOOKS BY CATEGORY
========================================= */

if (categoryFilterSelect) {

    categoryFilterSelect.addEventListener("change", function() {

        displayBooks();

    });

}


/* =========================================
   12. SECOND ADD BOOK BUTTON
========================================= */

if (secondAddBookButton) {

    secondAddBookButton.addEventListener("click", function() {

        if (bookForm) {

            bookForm.scrollIntoView({

                behavior: "smooth",

                block: "center"

            });

            if (bookTitleInput) {
                bookTitleInput.focus();
            }

        }

    });

}


/* =========================================
   13. INITIAL WEBSITE SETUP
========================================= */

// Populate category dropdown.

populateCategoryFilter();


// Display all books.

displayBooks();


// Calculate dashboard statistics.

updateDashboardStats();
