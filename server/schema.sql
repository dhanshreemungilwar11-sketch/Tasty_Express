-- Tasty Express database (MySQL 8)

CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(80)  NOT NULL,
  email         VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role          ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS menu_items (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(80)  NOT NULL,
  description  VARCHAR(255) NOT NULL DEFAULT '',
  price        INT NOT NULL,
  category     VARCHAR(50)  NOT NULL,
  image_url    VARCHAR(500) NOT NULL DEFAULT '',
  is_veg       BOOLEAN NOT NULL DEFAULT TRUE,
  is_popular   BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS orders (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  status         ENUM('placed', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')
                 NOT NULL DEFAULT 'placed',
  subtotal       INT NOT NULL,
  delivery_fee   INT NOT NULL,
  total          INT NOT NULL,
  address        VARCHAR(300) NOT NULL,
  phone          VARCHAR(15)  NOT NULL,
  payment_method ENUM('cod', 'upi_on_delivery') NOT NULL DEFAULT 'cod',
  notes          VARCHAR(300) NULL,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id)
);

-- Name and price are copied here, so changing the menu later
-- doesn't change what an old order says the customer paid.
CREATE TABLE IF NOT EXISTS order_items (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  order_id     INT NOT NULL,
  menu_item_id INT NOT NULL,
  name         VARCHAR(80) NOT NULL,
  price        INT NOT NULL,
  quantity     INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items (id)
);
