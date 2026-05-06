-- LocalServe Database Schema
DROP DATABASE IF EXISTS localserve;
CREATE DATABASE localserve;
USE localserve;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('client', 'provider') NOT NULL DEFAULT 'client',
  initials VARCHAR(5),
  color VARCHAR(10) DEFAULT '#00022E',
  phone VARCHAR(20),
  location VARCHAR(100) DEFAULT '',
  reset_token VARCHAR(255),
  reset_token_expires DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Providers table (extends users for provider role)
CREATE TABLE IF NOT EXISTS providers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  business_name VARCHAR(150) NOT NULL,
  category ENUM('Barber', 'Salon', 'Nails', 'Other') NOT NULL DEFAULT 'Barber',
  status ENUM('Open', 'Busy', 'Closed') DEFAULT 'Open',
  avg_wait VARCHAR(20) DEFAULT '15 min',
  address VARCHAR(255),
  description TEXT,
  logo_url VARCHAR(255),
  banner_url VARCHAR(255),
  weekday_open TIME DEFAULT '09:00:00',
  weekday_close TIME DEFAULT '17:00:00',
  weekend_open TIME DEFAULT '10:00:00',
  weekend_close TIME DEFAULT '15:00:00',
  verified BOOLEAN DEFAULT FALSE,
  rating DECIMAL(2,1) DEFAULT 0.0,
  review_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Services table
CREATE TABLE IF NOT EXISTS services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  provider_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE CASCADE
);

-- Portfolio Items table
CREATE TABLE IF NOT EXISTS portfolio_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  provider_id INT NOT NULL,
  media_type ENUM('image', 'video') DEFAULT 'image',
  media_url VARCHAR(255) NOT NULL,
  description TEXT,
  service_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE SET NULL
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  provider_id INT NOT NULL,
  service_id INT NOT NULL,
  notes TEXT,
  reference_image_url VARCHAR(255),
  portfolio_item_id INT,
  status ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
  FOREIGN KEY (portfolio_item_id) REFERENCES portfolio_items(id) ON DELETE SET NULL
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  method ENUM('cash', 'card', 'eft') DEFAULT 'cash',
  status ENUM('pending', 'paid', 'refunded') DEFAULT 'pending',
  paid_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- Calls table
CREATE TABLE IF NOT EXISTS calls (
  id INT AUTO_INCREMENT PRIMARY KEY,
  caller_id INT NOT NULL,
  receiver_id INT NOT NULL,
  duration INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (caller_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =====================
-- PERFORMANCE INDEXES
-- =====================
CREATE INDEX idx_users_location ON users(location);
CREATE INDEX idx_providers_category ON providers(category);
CREATE INDEX idx_providers_business_name ON providers(business_name);
CREATE INDEX idx_services_provider_id ON services(provider_id);
CREATE INDEX idx_portfolio_provider_id ON portfolio_items(provider_id);
CREATE INDEX idx_bookings_client_id ON bookings(client_id);
CREATE INDEX idx_bookings_provider_id ON bookings(provider_id);
