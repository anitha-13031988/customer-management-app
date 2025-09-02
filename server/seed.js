import { Database } from "sqlite3";

const db = new Database("./data/database.db");

const seed = async () => {
  await new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run("DELETE FROM addresses");
      db.run("DELETE FROM customers");
      db.run(`INSERT INTO customers (first_name, last_name, phone_number) VALUES
        ('Anita', 'Sharma', '9876543210'),
        ('Ravi', 'Kumar', '9998887776'),
        ('Meena', 'Iyer', '9123456780')
      `);
      db.run(`INSERT INTO addresses (customer_id, address_details, city, state, pin_code) VALUES
        (1, '12, MG Road', 'Bengaluru', 'Karnataka', '560001'),
        (1, '45, Park Street', 'Kolkata', 'West Bengal', '700016'),
        (2, '7, Station Road', 'Hyderabad', 'Telangana', '500001')
      `, (err) => err ? reject(err) : resolve());
    });
  });
  console.log("Database seeded.");
  db.close();
};

seed().catch(e => console.error(e));
