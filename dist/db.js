const passio = (() => {
  const menu = [
    ['bac-xiu', 'Bạc xỉu', 'Cà phê', 35000, 'Cà phê đậm vị kết hợp với sữa béo ngọt.', 'coffee'],
    ['latte-da', 'Latte đá', 'Cà phê', 45000, 'Espresso và sữa tươi trên đá.', 'coffee'],
    ['americano', 'Americano đá', 'Cà phê', 39000, 'Espresso pha với nước, hậu vị nhẹ và thanh.', 'coffee'],
    ['tra-dao', 'Trà đào', 'Trà trái cây', 45000, 'Trà mát lạnh với hương đào chín.', 'tea'],
    ['pink-lady', 'Pink Lady Iced Tea', 'Trà trái cây', 49000, 'Trà trái cây với vị chua ngọt tươi mát.', 'tea'],
    ['passio-caramel', 'Passio Caramel', 'Đá xay', 55000, 'Đá xay mịn hòa cùng vị caramel.', 'blended'],
    ['cookie-cream', 'Cookies & Cream', 'Đá xay', 55000, 'Bánh quy cacao xay cùng kem sữa.', 'blended'],
    ['ca-phe-sua-da', 'Cà phê sữa đá', 'Cà phê', 39000, 'Cà phê pha phin, sữa đặc và đá.', 'coffee'],
    ['tra-vai', 'Trà vải', 'Trà trái cây', 49000, 'Trà thơm nhẹ với vị ngọt của vải.', 'tea'],
    ['tra-chanh-day', 'Trà chanh dây', 'Trà trái cây', 45000, 'Trà chanh dây chua dịu, dùng với đá.', 'tea'],
    ['matcha-da-xay', 'Matcha đá xay', 'Đá xay', 59000, 'Bột trà xanh xay cùng sữa và đá.', 'blended']
  ];
  const payments = Object.freeze({
    cash: 'Tiền mặt tại quầy',
    qr: 'QR ngân hàng',
    momo: 'MoMo',
    zalopay: 'ZaloPay'
  });
  const storageKey = 'passio-sqlite-v1';
  const sizePrice = { S: 0, M: 5000, L: 10000 };
  let SQL;
  let db;

  function query(sql, values = []) {
    const statement = db.prepare(sql);
    try {
      statement.bind(values);
      const rows = [];
      while (statement.step()) rows.push(statement.getAsObject());
      return rows;
    } finally {
      statement.free();
    }
  }

  function open(snapshot) {
    const connection = snapshot ? new SQL.Database(Uint8Array.from(atob(snapshot), char => char.charCodeAt(0))) : new SQL.Database();
    try {
      prepareSchema(connection);
      return connection;
    } catch (error) {
      connection.close();
      throw error;
    }
  }

  function save() {
    const bytes = db.export();
    const chunks = [];
    for (let start = 0; start < bytes.length; start += 8192) {
      chunks.push(String.fromCharCode(...bytes.subarray(start, start + 8192)));
    }
    localStorage.setItem(storageKey, btoa(chunks.join('')));
  }

  async function init() {
    SQL = await initSqlJs({ locateFile: file => new URL('vendor/' + file, location.href).href });
    db = open(localStorage.getItem(storageKey));
  }

  function prepareSchema(connection) {
    connection.run(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY, name TEXT, category TEXT, price INTEGER, description TEXT, image TEXT
      );
      CREATE TABLE IF NOT EXISTS cart (
        product_id TEXT REFERENCES products(id), size TEXT CHECK(size IN ('S','M','L')),
        quantity INTEGER CHECK(quantity BETWEEN 1 AND 99), PRIMARY KEY(product_id,size)
      );
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP,
        customer TEXT, method TEXT, items TEXT, total INTEGER
      );
    `);
    const columns = connection.exec('PRAGMA table_info(orders)')[0].values;
    if (!columns.some(column => column[1] === 'payment')) {
      connection.run('ALTER TABLE orders ADD COLUMN payment TEXT');
    }
    for (const item of menu) {
      connection.run(`
        INSERT INTO products VALUES (?,?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET name=excluded.name, category=excluded.category,
          price=excluded.price, description=excluded.description, image=excluded.image
      `, item);
    }
  }

  function refresh() {
    if (!db) return;
    const snapshot = localStorage.getItem(storageKey);
    if (snapshot) {
      const next = open(snapshot);
      db.close();
      db = next;
    }
  }

  async function mutate(change) {
    function transaction() {
      refresh();
      const previous = db.export();
      try {
        db.run('BEGIN');
        const result = change();
        db.run('COMMIT');
        save();
        return result;
      } catch (error) {
        db.close();
        db = new SQL.Database(previous);
        throw error;
      }
    }
    return navigator.locks ? navigator.locks.request(storageKey, transaction) : transaction();
  }

  const products = () => query('SELECT * FROM products ORDER BY rowid');
  const product = id => query('SELECT * FROM products WHERE id=?', [id])[0];
  const cart = () => query(`
    SELECT p.*, c.size, c.quantity
    FROM cart c JOIN products p ON c.product_id=p.id ORDER BY c.rowid
  `);
  const orders = () => query('SELECT * FROM orders ORDER BY id DESC');
  const price = (item, size = 'S') => item.price + sizePrice[size];
  const total = items => items.reduce((sum, item) => sum + price(item, item.size) * item.quantity, 0);

  const add = (id, size) => mutate(() => {
    if (!product(id) || !Object.hasOwn(sizePrice, size)) throw Error('Món hoặc kích cỡ không hợp lệ.');
    db.run(`
      INSERT INTO cart VALUES (?, ?, 1)
      ON CONFLICT(product_id,size) DO UPDATE SET quantity=min(99,quantity+1)
    `, [id, size]);
  });

  const changeQuantity = (id, size, delta) => mutate(() => {
    const [row] = query('SELECT quantity FROM cart WHERE product_id=? AND size=?', [id, size]);
    if (!row) return;
    const quantity = Math.min(99, row.quantity + delta);
    if (quantity < 1) db.run('DELETE FROM cart WHERE product_id=? AND size=?', [id, size]);
    else db.run('UPDATE cart SET quantity=? WHERE product_id=? AND size=?', [quantity, id, size]);
  });
  const remove = (id, size) => mutate(() => db.run('DELETE FROM cart WHERE product_id=? AND size=?', [id, size]));

  const checkout = (customer, method, payment, expectedTotal) => mutate(() => {
    const items = cart();
    if (!items.length || !customer.trim() || !['Mang đi', 'Dùng tại quán'].includes(method)
      || !Object.hasOwn(payments, payment)) {
      throw Error('Kiểm tra lại giỏ hàng và thông tin đặt món.');
    }
    const amount = total(items);
    if (amount !== expectedTotal) throw Error('Giỏ hàng đã thay đổi. Hãy kiểm tra lại tổng tiền.');
    const summary = items.map(item => ({name: item.name, size: item.size, quantity: item.quantity}));
    db.run('INSERT INTO orders(customer, method, items, total, payment) VALUES (?, ?, ?, ?, ?)',
      [customer.trim(), method, JSON.stringify(summary), amount, payment]);
    const [{ id }] = query('SELECT last_insert_rowid() AS id');
    db.run('DELETE FROM cart');
    return id;
  });

  return { init, refresh, storageKey, payments, products, product, cart, orders, price, total, add, changeQuantity, remove, checkout };
})();

