CREATE DATABASE IF NOT EXISTS railway_dbs;
USE railway_dbs;

-- Drop existing tables to start fresh
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS trains;
DROP TABLE IF EXISTS users;

-- 1. Users Table (Matches com.irctc.clone.model.User)
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(100)
);

-- 2. Trains Table (Matches com.irctc.clone.model.Train)
CREATE TABLE trains (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    train_number VARCHAR(50) NOT NULL,
    train_name VARCHAR(100) NOT NULL,
    source VARCHAR(100) NOT NULL,
    destination VARCHAR(100) NOT NULL,
    departure_time DATETIME,
    arrival_time DATETIME,
    total_seats INT DEFAULT 100,
    available_seats INT DEFAULT 100,
    price DOUBLE PRECISION
);

-- 3. Bookings Table (Matches com.irctc.clone.model.Booking)
CREATE TABLE bookings (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    train_id BIGINT NOT NULL,
    booking_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    seat_number VARCHAR(10),
    status VARCHAR(20) DEFAULT 'BOOKED',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (train_id) REFERENCES trains(id) ON DELETE CASCADE
);

-- Sample Data for Users
INSERT INTO users (username, password, email, full_name) VALUES
('rahul88', '$2a$10$8.UnVuG9HHgffUDAlk8Kn.2NvX9rR9e36F6D268vT34C8f5L6N6m.', 'rahul@example.com', 'Rahul Sharma'),
('sneha_v', '$2a$10$8.UnVuG9HHgffUDAlk8Kn.2NvX9rR9e36F6D268vT34C8f5L6N6m.', 'sneha@example.com', 'Sneha Verma'),
('amit_k', '$2a$10$8.UnVuG9HHgffUDAlk8Kn.2NvX9rR9e36F6D268vT34C8f5L6N6m.', 'amit@example.com', 'Amit Kumar');

-- Sample Data for Trains
INSERT INTO trains (train_number, train_name, source, destination, departure_time, arrival_time, total_seats, available_seats, price) VALUES
('12301', 'Rajdhani Express', 'New Delhi', 'Howrah', '2026-05-01 16:55:00', '2026-05-02 09:55:00', 500, 500, 2500.00),
('12002', 'Shatabdi Express', 'New Delhi', 'Bhopal', '2026-05-01 06:00:00', '2026-05-01 14:00:00', 300, 300, 1200.00),
('12952', 'Mumbai Rajdhani', 'Mumbai Central', 'New Delhi', '2026-05-01 17:00:00', '2026-05-02 08:30:00', 450, 450, 2800.00),
('22436', 'Vande Bharat', 'Varanasi', 'New Delhi', '2026-05-01 15:00:00', '2026-05-01 23:00:00', 200, 200, 1800.00),
('12627', 'Karnataka Express', 'Bengaluru', 'New Delhi', '2026-05-02 19:20:00', '2026-05-04 10:30:00', 600, 600, 3200.00),
('12007', 'MGR Chennai Shatabdi', 'Chennai Central', 'Bengaluru', '2026-05-02 06:00:00', '2026-05-02 11:00:00', 250, 250, 1100.00),
('12723', 'Telangana Express', 'Hyderabad', 'New Delhi', '2026-05-02 06:25:00', '2026-05-03 09:05:00', 400, 400, 2100.00),
('12123', 'Deccan Queen', 'Pune', 'Mumbai CST', '2026-05-03 07:15:00', '2026-05-03 10:25:00', 150, 150, 600.00),
('12901', 'Gujarat Mail', 'Ahmedabad', 'Mumbai Central', '2026-05-03 22:00:00', '2026-05-04 06:00:00', 350, 350, 950.00),
('20904', 'Ekta Nagar Express', 'Varanasi', 'Ahmedabad', '2026-05-04 05:00:00', '2026-05-05 02:00:00', 300, 300, 1400.00),
('12015', 'Ajmer Shatabdi', 'New Delhi', 'Jaipur', '2026-05-04 06:05:00', '2026-05-04 10:45:00', 200, 200, 900.00);

-- Sample Data for Bookings
INSERT INTO bookings (user_id, train_id, seat_number, status) VALUES
(1, 1, 'B1-12', 'BOOKED'),
(2, 2, 'C2-45', 'BOOKED');

-- Advanced SQL Features (Adapted from old schema)

DELIMITER //

-- Function to calculate dynamic pricing or discounts
CREATE FUNCTION get_discounted_price(original_price DOUBLE)
RETURNS DOUBLE
DETERMINISTIC
BEGIN
    IF original_price > 2000 THEN
        RETURN original_price * 0.95; -- 5% discount for expensive trains
    ELSE
        RETURN original_price;
    END IF;
END //

-- Procedure to safely book a ticket (Handles seat decrement and transaction)
CREATE PROCEDURE book_train_ticket(
    IN p_user_id BIGINT,
    IN p_train_id BIGINT,
    IN p_seat_number VARCHAR(10)
)
BEGIN
    DECLARE v_available_seats INT;
    
    START TRANSACTION;
    
    -- Check seat availability with locking
    SELECT available_seats INTO v_available_seats
    FROM trains
    WHERE id = p_train_id
    FOR UPDATE;
    
    IF v_available_seats > 0 THEN
        -- Insert into bookings
        INSERT INTO bookings (user_id, train_id, seat_number, status, booking_time)
        VALUES (p_user_id, p_train_id, p_seat_number, 'BOOKED', NOW());
        
        -- Decrement available seats in trains table
        UPDATE trains
        SET available_seats = available_seats - 1
        WHERE id = p_train_id;
        
        COMMIT;
        SELECT 'SUCCESS' AS result;
    ELSE
        ROLLBACK;
        SELECT 'NO_SEATS' AS result;
    END IF;
END //

DELIMITER ;

DELIMITER //

-- Procedure to safely cancel a ticket (Handles seat increment and transaction)
CREATE PROCEDURE cancel_train_ticket(
    IN p_booking_id BIGINT
)
BEGIN
    DECLARE v_status VARCHAR(20);
    DECLARE v_train_id BIGINT;
    
    START TRANSACTION;
    
    -- Check current booking status with locking
    SELECT status, train_id INTO v_status, v_train_id
    FROM bookings
    WHERE id = p_booking_id
    FOR UPDATE;
    
    IF v_status = 'BOOKED' THEN
        -- Update booking status to CANCELLED
        UPDATE bookings
        SET status = 'CANCELLED'
        WHERE id = p_booking_id;
        
        -- Increment available seats in trains table
        UPDATE trains
        SET available_seats = available_seats + 1
        WHERE id = v_train_id;
        
        COMMIT;
        SELECT 'CANCELLED' AS result;
    ELSEIF v_status = 'CANCELLED' THEN
        ROLLBACK;
        SELECT 'ALREADY_CANCELLED' AS result;
    ELSE
        ROLLBACK;
        SELECT 'BOOKING_NOT_FOUND' AS result;
    END IF;
END //

DELIMITER ;

-- View for reporting
CREATE OR REPLACE VIEW active_booking_details AS
    SELECT 
        b.id AS booking_id,
        u.full_name,
        u.email,
        t.train_number,
        t.train_name,
        t.source,
        t.destination,
        b.seat_number,
        b.status,
        b.booking_time
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    JOIN trains t ON b.train_id = t.id;

--select*from bookings;