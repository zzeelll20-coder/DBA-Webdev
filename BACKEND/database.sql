-- ==========================================================
-- LESSON 1 - Introduction to Database Administration & SQL
-- ==========================================================
DROP DATABASE IF EXISTS liblib_db;
CREATE DATABASE liblib_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE liblib_db;
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    user_code VARCHAR(20) UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    phone VARCHAR(30) DEFAULT '',
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('Member', 'Donor', 'Librarian', 'Admin') NOT NULL DEFAULT 'Member',
    member_category ENUM('Student', 'Faculty') NULL,
    organization VARCHAR(120) NULL,
    status ENUM('Active', 'Suspended') NOT NULL DEFAULT 'Active',
    handle VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE books (
    book_id INT AUTO_INCREMENT PRIMARY KEY,
    barcode VARCHAR(30) NOT NULL UNIQUE,
    title VARCHAR(180) NOT NULL,
    author VARCHAR(120) NOT NULL,
    isbn VARCHAR(30) NOT NULL,
    category VARCHAR(60) NOT NULL,
    shelf VARCHAR(20) NOT NULL,
    total_copies INT NOT NULL,
    available_copies INT NOT NULL,
    is_new_donation BOOLEAN NOT NULL DEFAULT FALSE,
    donation_ref VARCHAR(20) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE loans (
    loan_id INT AUTO_INCREMENT PRIMARY KEY,
    book_id INT NOT NULL,
    member_id INT NOT NULL,
    borrowed_date DATE NOT NULL,
    due_date DATE NOT NULL,
    returned_date DATE NULL,
    status ENUM('Active', 'Due soon', 'Overdue', 'Returned') NOT NULL DEFAULT 'Active',
    renewed_count INT NOT NULL DEFAULT 0,
    FOREIGN KEY (book_id) REFERENCES books(book_id),
    FOREIGN KEY (member_id) REFERENCES users(user_id)
);
CREATE TABLE reservations (
    reservation_id INT AUTO_INCREMENT PRIMARY KEY,
    book_id INT NOT NULL,
    member_id INT NOT NULL,
    queue_position INT NOT NULL,
    status ENUM('Waiting', 'Ready for pickup') NOT NULL DEFAULT 'Waiting',
    created_at DATE NOT NULL,
    FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE,
    FOREIGN KEY (member_id) REFERENCES users(user_id) ON DELETE CASCADE,
    UNIQUE (book_id, member_id)
);
CREATE TABLE fines (
    fine_id INT AUTO_INCREMENT PRIMARY KEY,
    fine_ref VARCHAR(20) NOT NULL UNIQUE,
    loan_id INT NOT NULL,
    member_id INT NOT NULL,
    book_id INT NOT NULL,
    days_late INT NOT NULL,
    amount_php DECIMAL(10, 2) NOT NULL,
    status ENUM('Unpaid', 'Paid', 'Waived', 'Disputed') NOT NULL DEFAULT 'Unpaid',
    dispute_reason VARCHAR(255) NULL,
    created_at DATE NOT NULL,
    FOREIGN KEY (loan_id) REFERENCES loans(loan_id) ON DELETE CASCADE,
    FOREIGN KEY (member_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE
);
CREATE TABLE donations (
    donation_id VARCHAR(20) PRIMARY KEY,
    donor_id INT NOT NULL,
    submitted_date DATE NOT NULL,
    status ENUM('Pending', 'Approved', 'Rejected', 'Cancelled') NOT NULL DEFAULT 'Pending',
    notes VARCHAR(255) NULL,
    reviewer_notes VARCHAR(255) NULL,
    FOREIGN KEY (donor_id) REFERENCES users(user_id) ON DELETE CASCADE
);
CREATE TABLE donation_items (
    item_id INT AUTO_INCREMENT PRIMARY KEY,
    donation_id VARCHAR(20) NOT NULL,
    title VARCHAR(180) NOT NULL,
    author VARCHAR(120) NOT NULL,
    isbn VARCHAR(30) NULL,
    category VARCHAR(60) NOT NULL DEFAULT 'General',
    book_condition ENUM('New', 'Good', 'Worn', 'Damaged') NOT NULL DEFAULT 'Good',
    quantity INT NOT NULL,
    FOREIGN KEY (donation_id) REFERENCES donations(donation_id) ON DELETE CASCADE
);
CREATE TABLE audit_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    actor_handle VARCHAR(50) NOT NULL,
    action_type VARCHAR(40) NOT NULL,
    record_label VARCHAR(120) NOT NULL,
    field_name VARCHAR(60) NOT NULL,
    before_value VARCHAR(255) NOT NULL,
    after_value VARCHAR(255) NOT NULL,
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO users (
        user_code,
        full_name,
        email,
        phone,
        password_hash,
        role,
        member_category,
        organization,
        status,
        handle
    )
VALUES (
        '2021-0044',
        'Juan Dela Cruz',
        'juan@school.edu',
        '+63 917 555 0144',
        '$2b$10$gqi5od2iia4ou34ZCec4Z.2kM1thMBGBbHX27jFkwRP7kiEoCFj82',
        'Member',
        'Student',
        NULL,
        'Active',
        'juan.dc'
    ),
    (
        '2022-0310',
        'Leo Cruz',
        'leo.c@school.edu',
        '+63 917 555 0198',
        'demo_hash_leo',
        'Member',
        'Student',
        NULL,
        'Suspended',
        'leo.c'
    ),
    (
        '2023-0118',
        'Clara Mendoza',
        'clara.m@school.edu',
        '+63 918 555 0121',
        'demo_hash_clara',
        'Member',
        'Student',
        NULL,
        'Active',
        'clara.m'
    ),
    (
        NULL,
        'Maria Santos',
        'maria@email.com',
        '+63 917 555 0210',
        '$2b$10$gqi5od2iia4ou34ZCec4Z.2kM1thMBGBbHX27jFkwRP7kiEoCFj82',
        'Donor',
        NULL,
        'Santos Family Foundation',
        'Active',
        'maria.s'
    ),
    (
        'F-0012',
        'Ana Reyes',
        'ana@school.edu',
        '+63 917 555 0012',
        '$2b$10$gqi5od2iia4ou34ZCec4Z.2kM1thMBGBbHX27jFkwRP7kiEoCFj82',
        'Librarian',
        NULL,
        NULL,
        'Active',
        'lib.ana'
    ),
    (
        NULL,
        'Admin',
        'admin',
        '+63 917 555 0001',
        '$2b$10$gqi5od2iia4ou34ZCec4Z.2kM1thMBGBbHX27jFkwRP7kiEoCFj82',
        'Admin',
        NULL,
        NULL,
        'Active',
        'admin'
    );
INSERT INTO books (
        barcode,
        title,
        author,
        isbn,
        category,
        shelf,
        total_copies,
        available_copies
    )
VALUES (
        'LIB-0221',
        'Database Systems',
        'R. Elmasri',
        '978-0133970777',
        'Computing',
        'C-12',
        5,
        3
    ),
    (
        'LIB-0102',
        'Noli Me Tangere',
        'J. Rizal',
        '978-9715690317',
        'Fiction',
        'F-04',
        2,
        1
    ),
    (
        'LIB-0103',
        'Intro to Algorithms',
        'T. Cormen',
        '978-0262046305',
        'Computing',
        'C-08',
        3,
        0
    ),
    (
        'LIB-0104',
        'Principles of Economics',
        'N. Gregory Mankiw',
        '978-0357038314',
        'Social Science',
        'S-02',
        4,
        2
    ),
    (
        'LIB-0106',
        'Clean Code',
        'Robert C. Martin',
        '978-0132350884',
        'Computing',
        'C-14',
        4,
        3
    ),
    (
        'LIB-0108',
        'Linear Algebra Done Right',
        'S. Axler',
        '978-3031410253',
        'Mathematics',
        'M-05',
        3,
        3
    );
INSERT INTO loans (
        book_id,
        member_id,
        borrowed_date,
        due_date,
        returned_date,
        status
    )
VALUES (
        1,
        1,
        '2026-12-08',
        '2026-12-15',
        NULL,
        'Due soon'
    ),
    (
        4,
        1,
        '2026-12-01',
        '2026-12-10',
        NULL,
        'Overdue'
    ),
    (
        3,
        2,
        '2026-12-01',
        '2026-12-08',
        NULL,
        'Overdue'
    ),
    (5, 3, '2026-12-09', '2026-12-16', NULL, 'Active');
INSERT INTO reservations (
        book_id,
        member_id,
        queue_position,
        status,
        created_at
    )
VALUES (3, 3, 1, 'Waiting', '2026-12-09');
INSERT INTO fines (
        fine_ref,
        loan_id,
        member_id,
        book_id,
        days_late,
        amount_php,
        status,
        created_at
    )
VALUES (
        'F-2041',
        2,
        1,
        4,
        3,
        30.00,
        'Unpaid',
        '2026-12-12'
    ),
    (
        'F-2042',
        3,
        2,
        3,
        5,
        50.00,
        'Unpaid',
        '2026-12-12'
    );
INSERT INTO donations (
        donation_id,
        donor_id,
        submitted_date,
        status,
        notes,
        reviewer_notes
    )
VALUES (
        'D-018',
        4,
        '2026-12-10',
        'Pending',
        'Used undergraduate STEM textbooks.',
        NULL
    ),
    (
        'D-014',
        4,
        '2026-12-01',
        'Approved',
        'Clean copies for CS & Math shelves.',
        'All copies inspected and shelved.'
    );
INSERT INTO donation_items (
        donation_id,
        title,
        author,
        isbn,
        category,
        book_condition,
        quantity
    )
VALUES (
        'D-018',
        'Calculus',
        'J. Stewart',
        '978-1285741559',
        'Mathematics',
        'Good',
        1
    ),
    (
        'D-018',
        'Physics I',
        'Halliday',
        '978-1118230718',
        'Science',
        'Worn',
        1
    ),
    (
        'D-014',
        'Clean Code',
        'Robert C. Martin',
        '978-0132350884',
        'Computing',
        'New',
        2
    );
INSERT INTO audit_logs (
        actor_handle,
        action_type,
        record_label,
        field_name,
        before_value,
        after_value
    )
VALUES (
        'lib.ana',
        'Update',
        'Book #221',
        'Total copies',
        '4',
        '5'
    ),
    (
        'lib.ana',
        'Approve',
        'Donation D-014',
        'Status',
        'Pending',
        'Approved'
    );
SELECT *
FROM books
ORDER BY title ASC;
SELECT *
FROM books
ORDER BY available_copies DESC;
SELECT title,
    author
FROM books
WHERE category = 'Computing'
    AND available_copies > 0;
SELECT title,
    category
FROM books
WHERE category = 'Fiction'
    OR category = 'Mathematics';
SELECT full_name,
    role
FROM users
WHERE NOT role = 'Member';
SELECT title
FROM books
WHERE title LIKE '%Code%';
SELECT full_name,
    email
FROM users
WHERE email LIKE '%@school.edu';
SELECT COUNT(*),
    SUM(total_copies),
    AVG(available_copies),
    MAX(total_copies),
    MIN(total_copies)
FROM books;
SELECT category,
    COUNT(*)
FROM books
GROUP BY category;
SELECT category,
    SUM(available_copies)
FROM books
GROUP BY category
HAVING SUM(available_copies) > 3;
UPDATE users
SET phone = '+63 917 555 0145'
WHERE user_code = '2021-0044';
INSERT INTO users (full_name, email, password_hash, handle)
VALUES (
        'Test User',
        'test@school.edu',
        'test_hash',
        'test.u'
    );
DELETE FROM users
WHERE email = 'test@school.edu';
-- ==========================================================
-- LESSON 2 - Structured Query Language
-- ==========================================================
SELECT title AS book_title,
    available_copies AS copies_left
FROM books;
SELECT DISTINCT category
FROM books;
SELECT title,
    category
FROM books
WHERE category IN ('Computing', 'Mathematics');
SELECT loan_id,
    borrowed_date
FROM loans
WHERE borrowed_date BETWEEN '2026-12-01' AND '2026-12-09';
SELECT loan_id,
    due_date
FROM loans
WHERE returned_date IS NULL;
SELECT full_name,
    organization
FROM users
WHERE organization IS NOT NULL;
SELECT UPPER(title) AS title_upper,
    LOWER(author) AS author_lower,
    LENGTH(title) AS title_length,
    CONCAT(title, ' by ', author) AS book_label
FROM books;
SELECT ROUND(AVG(available_copies), 2) AS average_copies,
    CEIL(AVG(available_copies)) AS rounded_up,
    FLOOR(AVG(available_copies)) AS rounded_down
FROM books;
SELECT CURRENT_DATE AS today;
SELECT loan_id,
    borrowed_date,
    EXTRACT(
        MONTH
        FROM borrowed_date
    ) AS month_borrowed,
    EXTRACT(
        YEAR
        FROM borrowed_date
    ) AS year_borrowed
FROM loans;
SELECT title,
    available_copies
FROM books
ORDER BY available_copies DESC
LIMIT 3;
SELECT title,
    available_copies,
    CASE
        WHEN available_copies = 0 THEN 'Out of stock'
        WHEN available_copies <= 2 THEN 'Low stock'
        ELSE 'In stock'
    END AS stock_level
FROM books;
-- ==========================================================
-- LESSON 3 - Integrity Constraints
-- ==========================================================
ALTER TABLE books
ADD CONSTRAINT chk_total_copies CHECK (total_copies >= 1);
ALTER TABLE books
ADD CONSTRAINT chk_available_copies CHECK (available_copies >= 0);
ALTER TABLE fines
ADD CONSTRAINT chk_days_late CHECK (days_late >= 1);
ALTER TABLE fines
ADD CONSTRAINT chk_amount_php CHECK (amount_php >= 0);
ALTER TABLE donation_items
ADD CONSTRAINT chk_quantity CHECK (quantity >= 1);
-- ==========================================================
-- LESSON 4 - Working with Multiple Tables
-- ==========================================================
SELECT u.full_name,
    b.title,
    l.due_date,
    l.status
FROM loans l
    INNER JOIN users u ON l.member_id = u.user_id
    INNER JOIN books b ON l.book_id = b.book_id;
SELECT u.full_name,
    u.role,
    l.loan_id,
    l.status
FROM users u
    LEFT JOIN loans l ON u.user_id = l.member_id;
SELECT l.loan_id,
    l.status,
    b.title
FROM loans l
SELECT u.full_name,
    l.loan_id,
    l.status
FROM users u
    LEFT JOIN loans l ON u.user_id = l.member_id
UNION
SELECT u.full_name,
    l.loan_id,
    l.status
FROM users u
    RIGHT JOIN loans l ON u.user_id = l.member_id;
SELECT u.full_name,
    b.title,
    l.due_date
FROM loans l
    INNER JOIN users u ON l.member_id = u.user_id
    INNER JOIN books b ON l.book_id = b.book_id
WHERE l.status = 'Overdue';
-- ==========================================================
-- LESSON 5 - Subqueries and Transactions
-- ==========================================================
SELECT title,
    available_copies
FROM books
WHERE available_copies > (
        SELECT AVG(available_copies)
        FROM books
    );
SELECT fine_ref,
    amount_php,
    status
FROM fines
WHERE amount_php > (
        SELECT AVG(amount_php)
        FROM fines
    );
SELECT full_name,
    email
FROM users
WHERE user_id IN (
        SELECT member_id
        FROM loans
        WHERE status = 'Overdue'
    );
SELECT title,
    author
FROM books
WHERE book_id NOT IN (
        SELECT book_id
        FROM loans
    );
START TRANSACTION;
UPDATE loans
SET renewed_count = renewed_count + 1
WHERE loan_id = 4;
COMMIT;
START TRANSACTION;
UPDATE fines
SET status = 'Waived'
WHERE fine_ref = 'F-2041';
ROLLBACK;
-- ==========================================================
-- LESSON 6 - Stored Procedures and Views
-- ==========================================================
CREATE VIEW vw_active_loans_detail AS
SELECT l.loan_id,
    u.user_code,
    u.full_name AS member_name,
    b.barcode,
    b.title AS book_title,
    l.borrowed_date,
    l.due_date,
    l.status
FROM loans l
    INNER JOIN users u ON l.member_id = u.user_id
    INNER JOIN books b ON l.book_id = b.book_id
WHERE l.status <> 'Returned';
CREATE VIEW vw_overdue_fines_summary AS
SELECT f.fine_ref,
    u.full_name AS member_name,
    u.user_code,
    b.title AS book_title,
    f.days_late,
    f.amount_php,
    f.status
FROM fines f
    INNER JOIN users u ON f.member_id = u.user_id
    INNER JOIN books b ON f.book_id = b.book_id;
CREATE VIEW vw_member_public AS
SELECT user_id,
    user_code,
    full_name,
    email,
    role,
    status
FROM users;
SELECT *
FROM vw_active_loans_detail;
SELECT *
FROM vw_overdue_fines_summary
WHERE status = 'Unpaid';
SELECT *
FROM vw_member_public;
CREATE VIEW vw_available_books AS
SELECT title,
    author
FROM books
WHERE available_copies > 0;
CREATE OR REPLACE VIEW vw_available_books AS
SELECT title,
    author,
    shelf
FROM books
WHERE available_copies > 0;
SELECT *
FROM vw_available_books;
DROP VIEW vw_available_books;
DELIMITER $$ CREATE PROCEDURE sp_unpaid_fines() BEGIN
SELECT *
FROM vw_overdue_fines_summary
WHERE status = 'Unpaid';
END $$ CREATE PROCEDURE sp_books_by_category(IN p_category VARCHAR(60)) BEGIN
SELECT title,
    author,
    shelf,
    available_copies
FROM books
WHERE category = p_category;
END $$ DELIMITER;
CALL sp_unpaid_fines();
CALL sp_books_by_category('Computing');
-- ==========================================================
-- LESSON 7 - Triggers and Error Handling
-- ==========================================================
DELIMITER $$ CREATE TRIGGER trg_after_book_update
AFTER
UPDATE ON books FOR EACH ROW BEGIN IF OLD.available_copies <> NEW.available_copies THEN
INSERT INTO audit_logs (
        actor_handle,
        action_type,
        record_label,
        field_name,
        before_value,
        after_value
    )
VALUES (
        'system',
        'Inventory',
        CONCAT('Book #', NEW.book_id),
        'Available copies',
        CAST(OLD.available_copies AS CHAR),
        CAST(NEW.available_copies AS CHAR)
    );
END IF;
END $$ CREATE TRIGGER trg_after_donation_update
AFTER
UPDATE ON donations FOR EACH ROW BEGIN IF OLD.status <> NEW.status THEN
INSERT INTO audit_logs (
        actor_handle,
        action_type,
        record_label,
        field_name,
        before_value,
        after_value
    )
VALUES (
        'lib.ana',
        'Donation',
        CONCAT('Donation ', NEW.donation_id),
        'Status',
        OLD.status,
        NEW.status
    );
END IF;
END $$ CREATE TRIGGER trg_before_loan_insert BEFORE
INSERT ON loans FOR EACH ROW BEGIN IF NEW.due_date < NEW.borrowed_date THEN SIGNAL SQLSTATE '45000'
SET MESSAGE_TEXT = 'Due date cannot be earlier than the borrowed date.';
END IF;
END $$ CREATE PROCEDURE sp_approve_donation(
    IN p_donation_id VARCHAR(20),
    IN p_notes VARCHAR(255)
) BEGIN
DECLARE v_status VARCHAR(20);
DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK;
RESIGNAL;
END;
START TRANSACTION;
SELECT status INTO v_status
FROM donations
WHERE donation_id = p_donation_id FOR
UPDATE;
IF v_status IS NULL
OR v_status <> 'Pending' THEN SIGNAL SQLSTATE '45000'
SET MESSAGE_TEXT = 'Only Pending donations can be approved.';
END IF;
UPDATE donations
SET status = 'Approved',
    reviewer_notes = p_notes
WHERE donation_id = p_donation_id;
INSERT INTO books (
        barcode,
        title,
        author,
        isbn,
        category,
        shelf,
        total_copies,
        available_copies,
        is_new_donation,
        donation_ref
    )
SELECT CONCAT('LIB-D', item_id),
    title,
    author,
    COALESCE(isbn, CONCAT('978-00000', item_id)),
    category,
    CONCAT('D-', LPAD(item_id, 2, '0')),
    quantity,
    quantity,
    TRUE,
    donation_id
FROM donation_items
WHERE donation_id = p_donation_id;
COMMIT;
END $$ DELIMITER;
CALL sp_approve_donation('D-018', 'Inspected and shelved.');
SELECT *
FROM audit_logs;
-- ==========================================================
-- LESSON 8 - Backup and Recovery
-- ==========================================================
SELECT fine_ref,
    member_name,
    book_title,
    days_late,
    amount_php,
    status
FROM vw_overdue_fines_summary INTO OUTFILE 'C:/ProgramData/MySQL/MySQL Server 8.4/Uploads/liblib_fines_report.csv' FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' LINES TERMINATED BY '\n';
-- ==========================================================
-- LESSON 9 - Concurrency Control
-- ==========================================================
START TRANSACTION;
SELECT title,
    available_copies
FROM books
WHERE book_id = 2 FOR SHARE;
COMMIT;
START TRANSACTION;
SELECT available_copies
FROM books
WHERE book_id = 2 FOR
UPDATE;
UPDATE books
SET available_copies = available_copies - 1
WHERE book_id = 2;
ROLLBACK;
SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;
SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ;
DELIMITER $$ CREATE PROCEDURE sp_borrow_book(IN p_member_id INT, IN p_book_id INT) BEGIN
DECLARE v_status VARCHAR(20);
DECLARE v_loans INT;
DECLARE v_fines DECIMAL(10, 2);
DECLARE v_avail INT;
DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK;
RESIGNAL;
END;
START TRANSACTION;
SELECT status INTO v_status
FROM users
WHERE user_id = p_member_id FOR
UPDATE;
IF v_status <> 'Active' THEN SIGNAL SQLSTATE '45000'
SET MESSAGE_TEXT = 'Member account is Suspended.';
END IF;
SELECT COUNT(*) INTO v_loans
FROM loans
WHERE member_id = p_member_id
    AND status <> 'Returned';
IF v_loans >= 3 THEN SIGNAL SQLSTATE '45000'
SET MESSAGE_TEXT = 'Max 3 active loans limit reached.';
END IF;
SELECT COALESCE(SUM(amount_php), 0) INTO v_fines
FROM fines
WHERE member_id = p_member_id
    AND status IN ('Unpaid', 'Disputed');
IF v_fines > 0 THEN SIGNAL SQLSTATE '45000'
SET MESSAGE_TEXT = 'Unpaid fines must be settled first.';
END IF;
SELECT available_copies INTO v_avail
FROM books
WHERE book_id = p_book_id FOR
UPDATE;
IF v_avail <= 0 THEN SIGNAL SQLSTATE '45000'
SET MESSAGE_TEXT = 'No copies available.';
END IF;
UPDATE books
SET available_copies = available_copies - 1
WHERE book_id = p_book_id;
INSERT INTO loans (
        book_id,
        member_id,
        borrowed_date,
        due_date,
        status
    )
VALUES (
        p_book_id,
        p_member_id,
        CURDATE(),
        DATE_ADD(CURDATE(), INTERVAL 7 DAY),
        'Active'
    );
COMMIT;
END $$ DELIMITER;
CALL sp_borrow_book(3, 2);
-- LESSON 10 - Data Import / Export
-- ==========================================================
LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.4/Uploads/books_dec.csv' IGNORE INTO TABLE books FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' LINES TERMINATED BY '\n' IGNORE 1 ROWS (
    barcode,
    title,
    author,
    isbn,
    category,
    shelf,
    total_copies,
    available_copies
);
SELECT book_id,
    barcode,
    title,
    author,
    isbn,
    category,
    shelf,
    available_copies,
    total_copies
FROM books INTO OUTFILE 'C:/ProgramData/MySQL/MySQL Server 8.4/Uploads/liblib_books_export.csv' FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' LINES TERMINATED BY '\n';