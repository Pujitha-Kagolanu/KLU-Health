-- Migration: 01_init.sql
-- Description: Create tables for users, appointments, and medicines

-- Roles can be: 'admin', 'patient', 'doctor', 'pharmacist', 'receptionist'
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    pwd TEXT NOT NULL,
    role TEXT NOT NULL,
    name TEXT,
    age INTEGER,
    gender TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Pre-populate admin user
-- admin@klu.com / admin
INSERT INTO users (username, email, pwd, role)
VALUES ('admin', 'admin@klu.com', 'admin', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Pre-populate some static users for testing (Optional, but useful)
INSERT INTO users (username, email, pwd, role, name)
VALUES 
('dr_smith', 'smith@klu.com', 'doctor123', 'doctor', 'Dr. Smith'),
('dr_jones', 'jones@klu.com', 'doctor123', 'doctor', 'Dr. Jones'),
('pharma_user', 'pharma@klu.com', 'pharma123', 'pharmacist', 'John Pharmacist'),
('reception_user', 'reception@klu.com', 'reception123', 'receptionist', 'Mary Receptionist')
ON CONFLICT (email) DO NOTHING;

CREATE TABLE IF NOT EXISTS appointments (
    id SERIAL PRIMARY KEY,
    doctor_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    patient_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    booked_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    date DATE NOT NULL,
    time_slot TEXT NOT NULL,
    booked_for_name TEXT,
    amount NUMERIC DEFAULT 500,
    payment_status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS medicines (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    price NUMERIC NOT NULL
);

-- Pre-populate static medicines (15-20 items)
INSERT INTO medicines (name, price) VALUES
('Paracetamol 500mg', 20),
('Amoxicillin 500mg', 120),
('Ibuprofen 400mg', 45),
('Cetirizine 10mg', 30),
('Omeprazole 20mg', 85),
('Azithromycin 500mg', 150),
('Metformin 500mg', 40),
('Atorvastatin 10mg', 110),
('Amlodipine 5mg', 55),
('Losartan 50mg', 90),
('Albuterol Inhaler', 350),
('Pantoprazole 40mg', 75),
('Montelukast 10mg', 130),
('Vitamin C 500mg', 25),
('Vitamin D3 60K UI', 120),
('B-Complex Capsules', 60),
('Cough Syrup 100ml', 80),
('Antiseptic Cream 20g', 50),
('Pain Relief Gel 30g', 95),
('ORS Sachet', 10);
