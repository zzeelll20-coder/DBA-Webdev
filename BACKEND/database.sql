-- ==========================================================
-- LIBLIB — LIBRARY MANAGEMENT SYSTEM (MySQL 8.4)
-- Complete DBA Script: DDL, DML, Views, Triggers, Stored Procedures
-- ==========================================================

DROP DATABASE IF EXISTS liblib_db;
CREATE DATABASE liblib_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE liblib_db;

-- ==========================================================
-- 1. DDL: TABLES & CONSTRAINTS (Normalized to 3NF)
-- ==========================================================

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
) ENGINE = InnoDB;

CREATE TABLE books (
    book_id INT AUTO_INCREMENT PRIMARY KEY,
    barcode VARCHAR(30) NOT NULL UNIQUE,
    title VARCHAR(180) NOT NULL,
    author VARCHAR(120) NOT NULL,
    isbn VARCHAR(30) NOT NULL,
    category VARCHAR(60) NOT NULL,
    shelf VARCHAR(20) NOT NULL,
    total_copies INT NOT NULL CHECK (total_copies >= 1),
    available_copies INT NOT NULL CHECK (available_copies >= 0),
    is_new_donation BOOLEAN NOT NULL DEFAULT FALSE,
    donation_ref VARCHAR(20) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB;

CREATE TABLE loans (
    loan_id INT AUTO_INCREMENT PRIMARY KEY,
    book_id INT NOT NULL,
    member_id INT NOT NULL,
    borrowed_date DATE NOT NULL,
    due_date DATE NOT NULL,
    returned_date DATE NULL,
    status ENUM('Active', 'Due soon', 'Overdue', 'Returned') NOT NULL DEFAULT 'Active',
    renewed_count INT NOT NULL DEFAULT 0,
    CONSTRAINT fk_loan_book FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE RESTRICT,
    CONSTRAINT fk_loan_member FOREIGN KEY (member_id) REFERENCES users(user_id) ON DELETE RESTRICT
) ENGINE = InnoDB;

CREATE TABLE reservations (
    reservation_id INT AUTO_INCREMENT PRIMARY KEY,
    book_id INT NOT NULL,
    member_id INT NOT NULL,
    queue_position INT NOT NULL,
    status ENUM('Waiting', 'Ready for pickup') NOT NULL DEFAULT 'Waiting',
    created_at DATE NOT NULL,
    CONSTRAINT fk_res_book FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE,
    CONSTRAINT fk_res_member FOREIGN KEY (member_id) REFERENCES users(user_id) ON DELETE CASCADE,
    UNIQUE KEY uq_member_book_res (book_id, member_id)
) ENGINE = InnoDB;

CREATE TABLE fines (
    fine_id INT AUTO_INCREMENT PRIMARY KEY,
    fine_ref VARCHAR(20) NOT NULL UNIQUE,
    loan_id INT NOT NULL,
    member_id INT NOT NULL,
    book_id INT NOT NULL,
    days_late INT NOT NULL CHECK (days_late >= 1),
    amount_php DECIMAL(10,2) NOT NULL CHECK (amount_php >= 0),
    status ENUM('Unpaid', 'Paid', 'Waived', 'Disputed') NOT NULL DEFAULT 'Unpaid',
    dispute_reason VARCHAR(255) NULL,
    created_at DATE NOT NULL,
    CONSTRAINT fk_fine_loan FOREIGN KEY (loan_id) REFERENCES loans(loan_id) ON DELETE CASCADE,
    CONSTRAINT fk_fine_member FOREIGN KEY (member_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_fine_book FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE
) ENGINE = InnoDB;

CREATE TABLE donations (
    donation_id VARCHAR(20) PRIMARY KEY,
    donor_id INT NOT NULL,
    submitted_date DATE NOT NULL,
    status ENUM('Pending', 'Approved', 'Rejected', 'Cancelled') NOT NULL DEFAULT 'Pending',
    notes VARCHAR(255) NULL,
    reviewer_notes VARCHAR(255) NULL,
    CONSTRAINT fk_don_user FOREIGN KEY (donor_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE = InnoDB;

CREATE TABLE donation_items (
    item_id INT AUTO_INCREMENT PRIMARY KEY,
    donation_id VARCHAR(20) NOT NULL,
    title VARCHAR(180) NOT NULL,
    author VARCHAR(120) NOT NULL,
    isbn VARCHAR(30) NULL,
    category VARCHAR(60) NOT NULL DEFAULT 'General',
    book_condition ENUM('New', 'Good', 'Worn', 'Damaged') NOT NULL DEFAULT 'Good',
    quantity INT NOT NULL CHECK (quantity >= 1),
    CONSTRAINT fk_item_don FOREIGN KEY (donation_id) REFERENCES donations(donation_id) ON DELETE CASCADE
) ENGINE = InnoDB;

CREATE TABLE audit_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    actor_handle VARCHAR(50) NOT NULL,
    action_type VARCHAR(40) NOT NULL,
    record_label VARCHAR(120) NOT NULL,
    field_name VARCHAR(60) NOT NULL,
    before_value VARCHAR(255) NOT NULL,
    after_value VARCHAR(255) NOT NULL,
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB;

-- ==========================================================
-- 2. DML: SEED DATA
-- ==========================================================

INSERT INTO users (user_code, full_name, email, phone, password_hash, role, member_category, organization, status, handle) VALUES
('2021-0044', 'Juan Dela Cruz', 'juan@school.edu', '+63 917 555 0144', 'demo_hash_juan', 'Member', 'Student', NULL, 'Active', 'juan.dc'),
('2022-0310', 'Leo Cruz', 'leo.c@school.edu', '+63 917 555 0198', 'demo_hash_leo', 'Member', 'Student', NULL, 'Suspended', 'leo.c'),
('2023-0118', 'Clara Mendoza', 'clara.m@school.edu', '+63 918 555 0121', 'demo_hash_clara', 'Member', 'Student', NULL, 'Active', 'clara.m'),
('2020-0891', 'Marco Villanueva', 'marco.v@school.edu', '+63 919 555 0175', 'demo_hash_marco', 'Member', 'Student', NULL, 'Active', 'marco.v'),
('2024-0502', 'Paolo Navarro', 'paolo.n@school.edu', '+63 920 555 0162', 'demo_hash_paolo', 'Member', 'Student', NULL, 'Active', 'paolo.n'),
(NULL, 'Maria Santos', 'maria@email.com', '+63 917 555 0210', 'demo_hash_maria', 'Donor', NULL, 'Santos Family Foundation', 'Active', 'maria.s'),
(NULL, 'Pedro Lim', 'pedro.l@email.com', '+63 918 555 0245', 'demo_hash_pedro', 'Donor', NULL, 'Metro Tech Alumni', 'Active', 'pedro.l'),
('F-0012', 'Ana Reyes', 'ana@school.edu', '+63 917 555 0012', 'demo_hash_ana', 'Librarian', NULL, NULL, 'Active', 'lib.ana'),
(NULL, 'Admin', 'admin', '+63 917 555 0001', 'admin321', 'Admin', NULL, NULL, 'Active', 'admin');

INSERT INTO books (barcode, title, author, isbn, category, shelf, total_copies, available_copies) VALUES
('LIB-0221', 'Database Systems', 'R. Elmasri', '978-0133970777', 'Computing', 'C-12', 5, 3),
('LIB-0102', 'Noli Me Tangere', 'J. Rizal', '978-9715690317', 'Fiction', 'F-04', 2, 1),
('LIB-0103', 'Intro to Algorithms', 'T. Cormen', '978-0262046305', 'Computing', 'C-08', 3, 0),
('LIB-0104', 'Principles of Economics', 'N. Gregory Mankiw', '978-0357038314', 'Social Science', 'S-02', 4, 2),
('LIB-0105', 'Calculus', 'J. Stewart', '978-1285741550', 'Mathematics', 'M-01', 2, 0),
('LIB-0106', 'Clean Code', 'Robert C. Martin', '978-0132350884', 'Computing', 'C-14', 4, 3),
('LIB-0107', 'Operating System Concepts', 'A. Silberschatz', '978-1119800361', 'Computing', 'C-15', 3, 2),
('LIB-0108', 'Linear Algebra Done Right', 'S. Axler', '978-3031410253', 'Mathematics', 'M-05', 3, 3),
('LIB-0109', 'El Filibusterismo', 'J. Rizal', '978-9715690324', 'Fiction', 'F-05', 2, 2),
('LIB-0110', 'Organic Chemistry', 'P. Bruice', '978-0134042282', 'Science', 'SC-03', 4, 3),
('LIB-0111', 'Design Patterns', 'E. Gamma', '978-0201633610', 'Computing', 'C-19', 2, 2),
('LIB-0112', 'Philippine History & Culture', 'T. Agoncillo', '978-9711005016', 'History', 'H-01', 3, 3),
('LIB-0113', 'Discrete Mathematics', 'K. Rosen', '978-1259676512', 'Mathematics', 'M-03', 3, 1),
('LIB-0114', 'Molecular Biology of the Cell', 'B. Alberts', '978-0393884821', 'Science', 'SC-09', 2, 2),
('LIB-0115', 'Modern Physics', 'R. Serway', '978-1133109754', 'Science', 'SC-11', 3, 2);

INSERT INTO loans (book_id, member_id, borrowed_date, due_date, returned_date, status) VALUES
(1, 1, '2026-12-08', '2026-12-15', NULL, 'Due soon'),
(4, 1, '2026-12-01', '2026-12-10', NULL, 'Overdue'),
(3, 2, '2026-12-01', '2026-12-08', NULL, 'Overdue'),
(6, 3, '2026-12-09', '2026-12-16', NULL, 'Active'),
(7, 3, '2026-12-10', '2026-12-17', NULL, 'Active'),
(15, 3, '2026-12-11', '2026-12-18', NULL, 'Active'),
(13, 5, '2026-12-09', '2026-12-16', NULL, 'Active'),
(3, 1, '2026-11-10', '2026-11-17', '2026-11-20', 'Returned');

INSERT INTO reservations (book_id, member_id, queue_position, status, created_at) VALUES
(3, 3, 1, 'Waiting', '2026-12-09'),
(3, 1, 2, 'Waiting', '2026-12-10'),
(5, 1, 1, 'Ready for pickup', '2026-12-08');

INSERT INTO fines (fine_ref, loan_id, member_id, book_id, days_late, amount_php, status, created_at) VALUES
('F-2041', 2, 1, 4, 3, 30.00, 'Unpaid', '2026-12-12'),
('F-1988', 8, 1, 3, 3, 30.00, 'Paid', '2026-11-20'),
('F-2042', 3, 2, 3, 5, 50.00, 'Unpaid', '2026-12-12'),
('F-2035', 8, 6, 10, 2, 20.00, 'Unpaid', '2026-12-06');

INSERT INTO donations (donation_id, donor_id, submitted_date, status, notes, reviewer_notes) VALUES
('D-018', 7, '2026-12-10', 'Pending', 'Used undergraduate STEM textbooks.', NULL),
('D-017', 8, '2026-12-08', 'Pending', 'Alumni book drive batch #2.', NULL),
('D-014', 7, '2026-12-01', 'Approved', 'Clean copies for CS & Math shelves.', 'All 4 copies inspected and shelved.'),
('D-009', 7, '2026-10-05', 'Rejected', 'Attic cleanout box.', 'Water damage on spines.');

INSERT INTO donation_items (donation_id, title, author, isbn, category, book_condition, quantity) VALUES
('D-018', 'Calculus', 'J. Stewart', '978-1285741559', 'Mathematics', 'Good', 1),
('D-018', 'Physics I', 'Halliday', '978-1118230718', 'Science', 'Worn', 1),
('D-017', 'Design Patterns', 'E. Gamma', '978-0201633610', 'Computing', 'Good', 3),
('D-017', 'Modern Physics', 'R. Serway', '978-1133109754', 'Science', 'New', 5),
('D-014', 'Clean Code', 'Robert C. Martin', '978-0132350884', 'Computing', 'New', 2),
('D-014', 'Linear Algebra Done Right', 'S. Axler', '978-3031410253', 'Mathematics', 'Good', 2);

INSERT INTO audit_logs (actor_handle, action_type, record_label, field_name, before_value, after_value) VALUES
('lib.ana', 'Update', 'Book #221', 'Total copies', '4', '5'),
('admin', 'Role change', 'leo.c', 'Status', 'Active', 'Suspended'),
('lib.ana', 'Approve', 'Donation D-014', 'Status', 'Pending', 'Approved');

-- ==========================================================
-- 3. VIEWS (JOINs for Reporting & Application Queries)
-- ==========================================================

CREATE VIEW vw_active_loans_detail AS
SELECT
    l.loan_id,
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
SELECT
    f.fine_ref,
    u.full_name AS member_name,
    u.user_code,
    b.title AS book_title,
    f.days_late,
    f.amount_php,
    f.status
FROM fines f
INNER JOIN users u ON f.member_id = u.user_id
INNER JOIN books b ON f.book_id = b.book_id;

-- ==========================================================
-- 4. TRIGGERS (Automated Audit Trail)
-- ==========================================================

DELIMITER $$

CREATE TRIGGER trg_after_book_update
AFTER UPDATE ON books
FOR EACH ROW
BEGIN
    IF OLD.available_copies <> NEW.available_copies THEN
        INSERT INTO audit_logs (actor_handle, action_type, record_label, field_name, before_value, after_value)
        VALUES ('system', 'Inventory', CONCAT('Book #', NEW.book_id), 'Available copies', CAST(OLD.available_copies AS CHAR), CAST(NEW.available_copies AS CHAR));
    END IF;
END $$

CREATE TRIGGER trg_after_donation_update
AFTER UPDATE ON donations
FOR EACH ROW
BEGIN
    IF OLD.status <> NEW.status THEN
        INSERT INTO audit_logs (actor_handle, action_type, record_label, field_name, before_value, after_value)
        VALUES ('lib.ana', 'Donation', CONCAT('Donation ', NEW.donation_id), 'Status', OLD.status, NEW.status);
    END IF;
END $$

-- ==========================================================
-- 5. STORED PROCEDURES (ACID Transactions & Concurrency)
-- ==========================================================

CREATE PROCEDURE sp_borrow_book(IN p_member_id INT, IN p_book_id INT)
BEGIN
    DECLARE v_status VARCHAR(20);
    DECLARE v_active_loans INT;
    DECLARE v_unpaid_fines DECIMAL(10,2);
    DECLARE v_avail INT;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT status INTO v_status FROM users WHERE user_id = p_member_id FOR UPDATE;
    IF v_status <> 'Active' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Member account is Suspended.';
    END IF;

    SELECT COUNT(*) INTO v_active_loans FROM loans WHERE member_id = p_member_id AND status <> 'Returned';
    IF v_active_loans >= 3 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Max 3 active loans limit reached.';
    END IF;

    SELECT COALESCE(SUM(amount_php), 0) INTO v_unpaid_fines FROM fines WHERE member_id = p_member_id AND status IN ('Unpaid', 'Disputed');
    IF v_unpaid_fines > 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Blocking unpaid fines must be settled first.';
    END IF;

    -- Lock the book row so two concurrent checkouts cannot take the last copy
    SELECT available_copies INTO v_avail FROM books WHERE book_id = p_book_id FOR UPDATE;
    IF v_avail <= 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No copies available.';
    END IF;

    UPDATE books SET available_copies = available_copies - 1 WHERE book_id = p_book_id;
    INSERT INTO loans (book_id, member_id, borrowed_date, due_date, status)
    VALUES (p_book_id, p_member_id, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'Active');

    COMMIT;
END $$

CREATE PROCEDURE sp_approve_donation(IN p_donation_id VARCHAR(20), IN p_reviewer_notes VARCHAR(255))
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    UPDATE donations
    SET status = 'Approved', reviewer_notes = p_reviewer_notes
    WHERE donation_id = p_donation_id AND status = 'Pending';

    INSERT INTO books (barcode, title, author, isbn, category, shelf, total_copies, available_copies, is_new_donation, donation_ref)
    SELECT
        CONCAT('LIB-D', item_id),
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
END $$

DELIMITER ;
