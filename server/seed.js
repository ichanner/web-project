import {closeConnection, dbConnection} from './src/config/mongoConnection.js';
import {
  categories,
  menuItems,
  orders,
  restaurants,
  serviceRequests,
  tables,
  users
} from './src/config/mongoCollections.js';
import {closeRedis, connectRedis} from './src/config/redisConnection.js';
import {config} from './src/config/settings.js';
import {createRestaurant} from './src/data/restaurants.js';
import {createUser} from './src/data/users.js';
import {createCategory, createMenuItem, getFullMenu} from './src/data/menu.js';
import {createTable} from './src/data/tables.js';

const clearCollections = async () => {
  const cols = await Promise.all([
    restaurants(),
    users(),
    categories(),
    menuItems(),
    tables(),
    orders(),
    serviceRequests()
  ]);
  await Promise.all(cols.map((col) => col.deleteMany({})));
};

const runSeed = async () => {
  await dbConnection();
  await connectRedis();

  console.log(`Seeding database "${config.databaseName}"...`);
  await clearCollections();

  const restaurant = await createRestaurant({
    name: 'TableTap Bistro',
    slug: 'tabletap-bistro',
    address: '1 Castle Point Terrace, Hoboken, NJ',
    currency: 'USD'
  });

  const staffPassword = 'password123';
  await Promise.all([
    createUser({
      restaurantId: restaurant._id,
      name: 'Manager Demo',
      email: 'manager@tabletap.dev',
      password: staffPassword,
      role: 'manager'
    }),
    createUser({
      restaurantId: restaurant._id,
      name: 'Kitchen Demo',
      email: 'kitchen@tabletap.dev',
      password: staffPassword,
      role: 'kitchen'
    }),
    createUser({
      restaurantId: restaurant._id,
      name: 'Server Demo',
      email: 'server@tabletap.dev',
      password: staffPassword,
      role: 'server'
    })
  ]);

  const [starters, mains, desserts, drinks] = await Promise.all([
    createCategory({restaurantId: restaurant._id, name: 'Starters', sortOrder: 1}),
    createCategory({restaurantId: restaurant._id, name: 'Mains', sortOrder: 2}),
    createCategory({restaurantId: restaurant._id, name: 'Desserts', sortOrder: 3}),
    createCategory({restaurantId: restaurant._id, name: 'Drinks', sortOrder: 4})
  ]);

  await Promise.all([
    createMenuItem({
      restaurantId: restaurant._id,
      categoryId: starters._id,
      name: 'Crispy Calamari',
      description: 'Lightly battered calamari with lemon aioli and marinara.',
      price: 13.5,
      dietaryTags: [],
      modifiers: [{name: 'Dipping Sauce', options: ['Lemon Aioli', 'Marinara', 'Spicy Mayo']}]
    }),
    createMenuItem({
      restaurantId: restaurant._id,
      categoryId: starters._id,
      name: 'Edamame & Sea Salt',
      description: 'Steamed edamame pods tossed with flaky sea salt.',
      price: 8.0,
      dietaryTags: ['vegan', 'gluten-free'],
      modifiers: [{name: 'Seasoning', options: ['Sea Salt', 'Chili Garlic']}]
    }),
    createMenuItem({
      restaurantId: restaurant._id,
      categoryId: mains._id,
      name: 'Spicy Dan Dan Noodles',
      description: 'Hand-pulled noodles in Sichuan chili sesame sauce with crispy tofu.',
      price: 17.0,
      dietaryTags: ['vegan', 'spicy'],
      modifiers: [{name: 'Spice Level', options: ['Mild', 'Medium', 'Hot']}]
    }),
    createMenuItem({
      restaurantId: restaurant._id,
      categoryId: mains._id,
      name: 'Herb-Crusted Salmon',
      description: 'Pan-seared Atlantic salmon with roasted asparagus and quinoa.',
      price: 24.5,
      dietaryTags: ['gluten-free'],
      modifiers: [{name: 'Temperature', options: ['Medium Rare', 'Medium', 'Well Done']}]
    }),
    createMenuItem({
      restaurantId: restaurant._id,
      categoryId: mains._id,
      name: 'Truffle Mushroom Risotto',
      description: 'Creamy arborio rice with wild mushrooms and parmesan.',
      price: 21.0,
      dietaryTags: ['vegetarian', 'gluten-free'],
      modifiers: [{name: 'Add-ons', options: ['None', 'Extra Parmesan', 'Poached Egg']}]
    }),
    createMenuItem({
      restaurantId: restaurant._id,
      categoryId: desserts._id,
      name: 'Matcha Tiramisu',
      description: 'Mascarpone cream layered with ceremonial matcha sponge.',
      price: 10.5,
      dietaryTags: ['vegetarian'],
      modifiers: []
    }),
    createMenuItem({
      restaurantId: restaurant._id,
      categoryId: drinks._id,
      name: 'Yuzu Sparkling Lemonade',
      description: 'Fresh yuzu citrus with sparkling mineral water.',
      price: 6.0,
      dietaryTags: ['vegan', 'gluten-free'],
      modifiers: [{name: 'Ice', options: ['Regular Ice', 'Light Ice', 'No Ice']}]
    }),
    createMenuItem({
      restaurantId: restaurant._id,
      categoryId: drinks._id,
      name: 'Iced Oolong Tea',
      description: 'Cold-brewed roasted oolong tea, unsweetened.',
      price: 5.0,
      dietaryTags: ['vegan', 'gluten-free'],
      modifiers: [{name: 'Sweetness', options: ['Unsweetened', '50% Sugar']}]
    })
  ]);

  const seededTables = await Promise.all([
    createTable({restaurantId: restaurant._id, tableNumber: 'T1', capacity: 2}),
    createTable({restaurantId: restaurant._id, tableNumber: 'T2', capacity: 2}),
    createTable({restaurantId: restaurant._id, tableNumber: 'T3', capacity: 4}),
    createTable({restaurantId: restaurant._id, tableNumber: 'T4', capacity: 4}),
    createTable({restaurantId: restaurant._id, tableNumber: 'T5', capacity: 6}),
    createTable({restaurantId: restaurant._id, tableNumber: 'T6', capacity: 6})
  ]);

  // Warm the Redis menu cache
  await getFullMenu(restaurant._id);

  console.log('Seed completed successfully.');
  console.log(`Restaurant: ${restaurant.name} (${restaurant._id})`);
  console.log('Staff accounts (password: password123):');
  console.log('  manager@tabletap.dev (manager)');
  console.log('  kitchen@tabletap.dev (kitchen)');
  console.log('  server@tabletap.dev  (server)');
  console.log(`Sample diner URL for T1: ${config.publicWebUrl}/t/${seededTables[0].token}`);
};

runSeed()
  .catch((error) => {
    console.error(`Seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeRedis();
    await closeConnection();
  });
