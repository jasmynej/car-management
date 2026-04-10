-- Car Inventory Management System Database Schema
-- PostgreSQL Database Schema for Car Showroom

-- Drop existing tables if they exist (for clean initialization)
DROP TABLE IF EXISTS car_images CASCADE;
DROP TABLE IF EXISTS service_records CASCADE;
DROP TABLE IF EXISTS sales CASCADE;
DROP TABLE IF EXISTS cars CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS employees CASCADE;

-- Create ENUM types
DO $$ BEGIN
    CREATE TYPE car_status AS ENUM ('available', 'sold', 'reserved', 'maintenance');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE transmission_type AS ENUM ('manual', 'automatic', 'cvt', 'dct');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE fuel_type AS ENUM ('gasoline', 'diesel', 'electric', 'hybrid', 'plugin_hybrid');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Cars Table (Main Inventory)
CREATE TABLE IF NOT EXISTS cars (
    id SERIAL PRIMARY KEY,
    vin VARCHAR(17) UNIQUE NOT NULL,
    make VARCHAR(50) NOT NULL,
    model VARCHAR(50) NOT NULL,
    year INTEGER NOT NULL CHECK (year >= 1900 AND year <= EXTRACT(YEAR FROM CURRENT_DATE) + 1),
    color VARCHAR(30),
    mileage INTEGER DEFAULT 0 CHECK (mileage >= 0),
    price DECIMAL(12, 2) NOT NULL CHECK (price >= 0),
    cost DECIMAL(12, 2) CHECK (cost >= 0),
    transmission transmission_type NOT NULL,
    fuel_type fuel_type NOT NULL,
    engine_size VARCHAR(20),
    horsepower INTEGER,
    doors INTEGER CHECK (doors > 0),
    seats INTEGER CHECK (seats > 0),
    status car_status DEFAULT 'available',
    description TEXT,
    features JSONB,
    location VARCHAR(100),
    date_acquired DATE DEFAULT CURRENT_DATE,
    date_sold DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Car Images Table
CREATE TABLE IF NOT EXISTS car_images (
    id SERIAL PRIMARY KEY,
    car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
    image_url VARCHAR(500) NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customers Table
CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(50),
    state VARCHAR(50),
    zip_code VARCHAR(10),
    date_of_birth DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Employees Table
CREATE TABLE IF NOT EXISTS employees (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    position VARCHAR(50),
    hire_date DATE DEFAULT CURRENT_DATE,
    salary DECIMAL(10, 2),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sales Table
CREATE TABLE IF NOT EXISTS sales (
    id SERIAL PRIMARY KEY,
    car_id INTEGER NOT NULL REFERENCES cars(id),
    customer_id INTEGER NOT NULL REFERENCES customers(id),
    employee_id INTEGER REFERENCES employees(id),
    sale_price DECIMAL(12, 2) NOT NULL CHECK (sale_price >= 0),
    sale_date DATE DEFAULT CURRENT_DATE,
    payment_method VARCHAR(50),
    financing_approved BOOLEAN DEFAULT FALSE,
    down_payment DECIMAL(12, 2),
    trade_in_value DECIMAL(12, 2),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Service Records Table
CREATE TABLE IF NOT EXISTS service_records (
    id SERIAL PRIMARY KEY,
    car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
    service_date DATE DEFAULT CURRENT_DATE,
    service_type VARCHAR(100) NOT NULL,
    description TEXT,
    cost DECIMAL(10, 2) CHECK (cost >= 0),
    performed_by VARCHAR(100),
    next_service_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance optimization
CREATE INDEX IF NOT EXISTS idx_cars_status ON cars(status);
CREATE INDEX IF NOT EXISTS idx_cars_make_model ON cars(make, model);
CREATE INDEX IF NOT EXISTS idx_cars_year ON cars(year);
CREATE INDEX IF NOT EXISTS idx_cars_price ON cars(price);
CREATE INDEX IF NOT EXISTS idx_cars_vin ON cars(vin);
CREATE INDEX IF NOT EXISTS idx_car_images_car_id ON car_images(car_id);
CREATE INDEX IF NOT EXISTS idx_sales_car_id ON sales(car_id);
CREATE INDEX IF NOT EXISTS idx_sales_customer_id ON sales(customer_id);
CREATE INDEX IF NOT EXISTS idx_sales_sale_date ON sales(sale_date);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);

-- Trigger function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers to tables
DROP TRIGGER IF EXISTS update_cars_updated_at ON cars;
CREATE TRIGGER update_cars_updated_at
    BEFORE UPDATE ON cars
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_customers_updated_at ON customers;
CREATE TRIGGER update_customers_updated_at
    BEFORE UPDATE ON customers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_employees_updated_at ON employees;
CREATE TRIGGER update_employees_updated_at
    BEFORE UPDATE ON employees
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_sales_updated_at ON sales;
CREATE TRIGGER update_sales_updated_at
    BEFORE UPDATE ON sales
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data for testing
INSERT INTO cars (vin, make, model, year, color, mileage, price, cost, transmission, fuel_type, engine_size, horsepower, doors, seats, status, description, location)
VALUES 
    ('1HGBH41JXMN109186', 'Toyota', 'Camry', 2023, 'Silver', 5000, 28999.99, 24000.00, 'automatic', 'gasoline', '2.5L', 203, 4, 5, 'available', 'Well-maintained sedan with low mileage', 'Lot A'),
    ('2HGFC2F59MH123456', 'Honda', 'Civic', 2022, 'Blue', 15000, 24999.99, 21000.00, 'cvt', 'gasoline', '2.0L', 158, 4, 5, 'available', 'Fuel-efficient compact car', 'Lot A'),
    ('5YJSA1E26MF123789', 'Tesla', 'Model 3', 2023, 'White', 2000, 45999.99, 42000.00, 'automatic', 'electric', 'Electric', 283, 4, 5, 'available', 'Electric vehicle with autopilot', 'Lot B'),
    ('1FTFW1ET5MFC12345', 'Ford', 'F-150', 2021, 'Black', 35000, 38999.99, 34000.00, 'automatic', 'gasoline', '3.5L V6', 375, 4, 6, 'reserved', 'Powerful pickup truck', 'Lot C')
ON CONFLICT (vin) DO NOTHING;

COMMENT ON TABLE cars IS 'Main inventory table storing all car information';
COMMENT ON TABLE car_images IS 'Stores multiple images for each car';
COMMENT ON TABLE customers IS 'Customer information for sales tracking';
COMMENT ON TABLE employees IS 'Employee records including sales staff';
COMMENT ON TABLE sales IS 'Sales transaction records';
COMMENT ON TABLE service_records IS 'Maintenance and service history for cars';
