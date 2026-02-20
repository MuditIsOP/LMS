-- Seed Members (Demo Data)
INSERT OR IGNORE INTO MEMBERS (membership_id, first_name, last_name, contact_number, contact_address, aadhar_number, start_date, end_date, status) VALUES
('MEM-2026-00001', 'John', 'Doe', '9876543210', '123 Main St, City', '111122223333', '2026-01-01', '2026-12-31', 'Active'),
('MEM-2026-00002', 'Jane', 'Smith', '9123456780', '456 Oak Ave, Town', '444455556666', '2026-02-01', '2026-08-01', 'Active');

-- Seed Users
INSERT OR IGNORE INTO USERS (username, password, user_type, membership_id, is_active) VALUES 
('adm', 'adm', 'Admin', NULL, 1),
('user', 'user', 'User', 'MEM-2026-00001', 1);

-- Seed Items (Books & Movies)
-- Science Books
INSERT OR IGNORE INTO ITEMS (serial_number, title, author_director, category, type, procurement_date, cost, status) VALUES
('SC-B-000001', 'A Brief History of Time', 'Stephen Hawking', 'SC', 'B', '2026-01-15', 500.00, 'Available'),
('SC-B-000002', 'Cosmos', 'Carl Sagan', 'SC', 'B', '2026-01-15', 650.00, 'Available');

-- Fiction Movies
INSERT OR IGNORE INTO ITEMS (serial_number, title, author_director, category, type, procurement_date, cost, status) VALUES
('FC-M-000001', 'Inception', 'Christopher Nolan', 'FC', 'M', '2026-01-20', 1200.00, 'Available');
