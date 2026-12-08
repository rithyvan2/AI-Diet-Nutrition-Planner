const ACCOUNT_KEY = 'nutriai_accounts';
const USER_KEY = 'user';

const foodDatabase = {
  pizza: { calories: 266, protein: 11, carbs: 33, fat: 10, fiber: 2.3 },
  apple: { calories: 52, protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4 },
  banana: { calories: 89, protein: 1.1, carbs: 23, fat: 0.3, fiber: 2.6 },
  rice: { calories: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4 },
  chicken: { calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
  egg: { calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0 },
  bread: { calories: 265, protein: 9, carbs: 49, fat: 3.2, fiber: 2.7 },
  milk: { calories: 42, protein: 3.4, carbs: 5, fat: 1, fiber: 0 },
  salad: { calories: 20, protein: 1.8, carbs: 3.5, fat: 0.2, fiber: 2 },
  burger: { calories: 295, protein: 17, carbs: 24, fat: 14, fiber: 1.3 },
  pasta: { calories: 220, protein: 8, carbs: 43, fat: 1.3, fiber: 2.5 },
  salmon: { calories: 208, protein: 20, carbs: 0, fat: 13, fiber: 0 },
  broccoli: { calories: 34, protein: 2.8, carbs: 7, fat: 0.4, fiber: 2.6 },
  yogurt: { calories: 59, protein: 3.5, carbs: 3.6, fat: 3.3, fiber: 0 },
  oatmeal: { calories: 68, protein: 2.4, carbs: 12, fat: 1.4, fiber: 1.7 },
  sandwich: { calories: 250, protein: 12, carbs: 30, fat: 8, fiber: 2 },
  orange: { calories: 47, protein: 0.9, carbs: 12, fat: 0.1, fiber: 2.4 },
  chocolate: { calories: 546, protein: 5, carbs: 60, fat: 31, fiber: 7 },
  steak: { calories: 271, protein: 26, carbs: 0, fat: 18, fiber: 0 },
  soup: { calories: 50, protein: 2, carbs: 9, fat: 0.8, fiber: 1 },
};

const foodAlternatives = {
  pizza: ['Whole wheat vegetable pizza', 'Cauliflower crust pizza', 'Grilled chicken wrap'],
  burger: ['Grilled chicken burger', 'Veggie burger', 'Turkey burger with salad'],
  pasta: ['Whole wheat pasta', 'Zucchini noodles (zoodles)', 'Lentil pasta'],
  chocolate: ['Dark chocolate (70%+)', 'Mixed berries', 'Dates with almond butter'],
  bread: ['Whole grain bread', 'Sourdough bread', 'Rice cakes'],
  rice: ['Brown rice', 'Quinoa', 'Cauliflower rice'],
  sandwich: ['Whole wheat wrap', 'Lettuce wrap', 'Pita with hummus'],
};

const mealSuggestions = {
  weight_loss: {
    breakfast: ['Oatmeal with berries & nuts', 'Greek yogurt with fruit', 'Egg whites with spinach omelette', 'Smoothie with protein powder'],
    lunch: ['Grilled chicken salad', 'Lentil soup with whole grain bread', 'Turkey wrap with veggies', 'Quinoa & vegetable bowl'],
    dinner: ['Grilled salmon with steamed broccoli', 'Chicken stir-fry with veggies', 'Baked cod with sweet potato', 'Lean beef with green beans'],
    snacks: ['Apple slices with almond butter', 'Carrot sticks', 'Handful of mixed nuts', 'Celery with hummus'],
  },
  maintenance: {
    breakfast: ['Whole grain toast with avocado & eggs', 'Granola with milk and fruit', 'Pancakes with berries', 'Overnight oats'],
    lunch: ['Chicken rice bowl', 'Pasta with marinara sauce', 'Tuna sandwich on whole wheat', 'Buddha bowl with tahini'],
    dinner: ['Pasta with chicken & vegetables', 'Rice with grilled fish & salad', 'Chicken curry with brown rice', 'Beef stew with root vegetables'],
    snacks: ['Fruit & nut mix', 'Yogurt parfait', 'Whole grain crackers with cheese', 'Banana with peanut butter'],
  },
  weight_gain: {
    breakfast: ['Large omelette with cheese (4 eggs)', 'Protein smoothie with oats & banana', 'Peanut butter toast with banana & milk', 'Full English breakfast'],
    lunch: ['Double chicken rice bowl', 'Large whole wheat pasta with meat sauce', 'Big burrito with rice & beans', 'Whole grain wrap with chicken, avocado & cheese'],
    dinner: ['Steak with baked potato & vegetables', 'Large salmon with rice & vegetables', 'Chicken pasta primavera', 'Beef burger on whole grain bun with sweet potato fries'],
    snacks: ['Mass gainer shake', 'Cheese & crackers with nuts', 'Protein bar', 'Peanut butter sandwich'],
  },
};

const activityMultipliers = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

function readJson(key, fallback) {
  const value = localStorage.getItem(key);
  return value === null ? fallback : JSON.parse(value);
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getUserCollectionKey(collection, userId) {
  return `nutriai_${collection}_${userId}`;
}

function createId() {
  return crypto.randomUUID();
}

export function createAccount(formData) {
  const accounts = readJson(ACCOUNT_KEY, []);
  const email = formData.email.trim().toLowerCase();
  if (accounts.some(account => account.email === email)) {
    throw new Error('An account already exists with this email');
  }

  const user = {
    _id: createId(),
    name: formData.name.trim(),
    email,
    weight: Number(formData.weight) || 70,
    height: Number(formData.height) || 170,
    age: Number(formData.age) || 25,
    gender: formData.gender || 'male',
    goal: formData.goal || 'maintenance',
    activityLevel: formData.activityLevel || 'moderate',
  };
  accounts.push({ ...user, password: formData.password });
  writeJson(ACCOUNT_KEY, accounts);
  writeJson(USER_KEY, user);
  return user;
}

export function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const account = readJson(ACCOUNT_KEY, []).find(
    savedAccount => savedAccount.email === normalizedEmail && savedAccount.password === password,
  );
  if (!account) throw new Error('Invalid email or password');

  const user = { ...account };
  delete user.password;
  writeJson(USER_KEY, user);
  return user;
}

export function updateUserProfile(user, updates) {
  const updatedUser = { ...user, ...updates };
  for (const field of ['weight', 'height', 'age']) {
    if (updatedUser[field] !== undefined) updatedUser[field] = Number(updatedUser[field]);
  }

  const accounts = readJson(ACCOUNT_KEY, []);
  const accountIndex = accounts.findIndex(account => account._id === user._id);
  if (accountIndex !== -1) {
    accounts[accountIndex] = { ...accounts[accountIndex], ...updatedUser };
    writeJson(ACCOUNT_KEY, accounts);
  }
  writeJson(USER_KEY, updatedUser);
  return updatedUser;
}

export function detectFood(foodName) {
  const query = foodName.trim();
  if (!query) throw new Error('Food name is required');
  const key = query.toLowerCase();
  const matchKey = Object.keys(foodDatabase).find(food => key === food || key.includes(food) || food.includes(key));
  const nutrition = foodDatabase[matchKey];
  const alternativeKey = Object.keys(foodAlternatives).find(food => key.includes(food));

  return {
    foodName: query,
    ...(nutrition || { calories: 150, protein: 5, carbs: 20, fat: 5, fiber: 2 }),
    serving: '100g',
    source: nutrition ? 'Local nutrition database' : 'Estimated',
    alternatives: foodAlternatives[alternativeKey] || ['Try more vegetables!', 'Add fruits to your diet', 'Choose whole grains'],
  };
}

export function addFoodLog(userId, entry) {
  const key = getUserCollectionKey('food_logs', userId);
  const logs = readJson(key, []);
  const log = { ...entry, _id: createId(), createdAt: new Date().toISOString() };
  logs.push(log);
  writeJson(key, logs);
  return log;
}

export function getTodayFoodLog(userId) {
  const today = new Date();
  const logs = readJson(getUserCollectionKey('food_logs', userId), [])
    .filter(log => new Date(log.createdAt).toDateString() === today.toDateString())
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const totals = logs.reduce((sum, log) => {
    sum.calories += Number(log.calories) || 0;
    sum.protein += Number(log.protein) || 0;
    sum.carbs += Number(log.carbs) || 0;
    sum.fat += Number(log.fat) || 0;
    return sum;
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  return { logs, totals };
}

export function deleteFoodLog(userId, id) {
  const key = getUserCollectionKey('food_logs', userId);
  writeJson(key, readJson(key, []).filter(log => log._id !== id));
}

export function getWeeklyFoodData(userId) {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return {
      date: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      dateKey: date.toDateString(),
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    };
  });
  const logs = readJson(getUserCollectionKey('food_logs', userId), []);
  logs.forEach(log => {
    const day = days.find(item => item.dateKey === new Date(log.createdAt).toDateString());
    if (day) {
      for (const field of ['calories', 'protein', 'carbs', 'fat']) {
        day[field] += Number(log[field]) || 0;
      }
    }
  });
  return days.map(day => {
    const chartDay = { ...day };
    delete chartDay.dateKey;
    return chartDay;
  });
}

export function getDietRecommendation(user) {
  const weight = Number(user.weight);
  const height = Number(user.height);
  const age = Number(user.age);
  const bmr = user.gender === 'female'
    ? 447.593 + (9.247 * weight) + (3.098 * height) - (4.33 * age)
    : 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
  const tdee = Math.round(bmr * (activityMultipliers[user.activityLevel] || 1.55));
  const calorieAdjustment = user.goal === 'weight_loss' ? -500 : user.goal === 'weight_gain' ? 500 : 0;
  const targetCalories = tdee + calorieAdjustment;
  const goalDescription = user.goal === 'weight_loss'
    ? 'Weight Loss — 500 calorie deficit for sustainable fat loss (~0.5kg/week)'
    : user.goal === 'weight_gain'
      ? 'Weight Gain — 500 calorie surplus for lean muscle building (~0.5kg/week)'
      : 'Maintenance — keeping your current weight stable';

  return {
    bmr: Math.round(bmr),
    tdee,
    targetCalories,
    calorieAdjustment,
    goal: user.goal,
    goalDescription,
    macros: {
      protein: Math.round((targetCalories * 0.3) / 4),
      carbs: Math.round((targetCalories * 0.4) / 4),
      fat: Math.round((targetCalories * 0.3) / 9),
    },
    mealSuggestions: mealSuggestions[user.goal] || mealSuggestions.maintenance,
    hydration: Math.round(weight * 0.033 * 10) / 10,
  };
}

export function addWeightEntry(userId, entry) {
  const key = getUserCollectionKey('weight_logs', userId);
  const logs = readJson(key, []);
  const log = {
    weight: Number(entry.weight),
    note: entry.note || '',
    _id: createId(),
    createdAt: new Date().toISOString(),
  };
  logs.push(log);
  writeJson(key, logs);
  return log;
}

export function getWeightHistory(userId) {
  return readJson(getUserCollectionKey('weight_logs', userId), [])
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .slice(-30);
}

export function deleteWeightEntry(userId, id) {
  const key = getUserCollectionKey('weight_logs', userId);
  writeJson(key, readJson(key, []).filter(log => log._id !== id));
}
