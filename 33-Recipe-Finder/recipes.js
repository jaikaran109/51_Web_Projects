/* Bundled sample recipe dataset (no external API required) */
const RECIPES = [
  {
    id: 'r1',
    title: 'Classic Margherita Pizza',
    category: 'Dinner',
    dietary: ['vegetarian'],
    ingredients: [
      'Pizza dough (1 lb)',
      'Tomato sauce (1/2 cup)',
      'Fresh mozzarella (8 oz, sliced)',
      'Fresh basil leaves',
      'Extra virgin olive oil',
      'Salt to taste'
    ],
    instructions: [
      'Preheat oven to 475°F (245°C).',
      'Roll out the pizza dough on a floured surface.',
      'Spread tomato sauce evenly, leaving a border.',
      'Arrange mozzarella slices over the sauce.',
      'Bake for 10-12 minutes until crust is golden.',
      'Top with fresh basil and a drizzle of olive oil.'
    ]
  },
  {
    id: 'r2',
    title: 'Chicken Caesar Salad',
    category: 'Lunch',
    dietary: ['dairy-free'],
    ingredients: [
      'Romaine lettuce (1 head, chopped)',
      'Grilled chicken breast (1, sliced)',
      'Croutons (1/2 cup)',
      'Parmesan shavings (optional)',
      'Caesar dressing (1/4 cup)',
      'Lemon wedge'
    ],
    instructions: [
      'Toss romaine lettuce with Caesar dressing.',
      'Top with grilled chicken slices.',
      'Sprinkle croutons and parmesan shavings.',
      'Serve with a lemon wedge on the side.'
    ]
  },
  {
    id: 'r3',
    title: 'Blueberry Overnight Oats',
    category: 'Breakfast',
    dietary: ['vegetarian', 'gluten-free'],
    ingredients: [
      'Rolled oats (1/2 cup)',
      'Almond milk (1/2 cup)',
      'Greek yogurt (1/4 cup)',
      'Blueberries (1/4 cup)',
      'Chia seeds (1 tsp)',
      'Honey (1 tsp, optional)'
    ],
    instructions: [
      'Combine oats, almond milk, yogurt, and chia seeds in a jar.',
      'Stir in blueberries and honey.',
      'Refrigerate overnight (at least 6 hours).',
      'Stir and enjoy cold in the morning.'
    ]
  },
  {
    id: 'r4',
    title: 'Beef and Broccoli Stir-Fry',
    category: 'Dinner',
    dietary: ['dairy-free'],
    ingredients: [
      'Beef sirloin (8 oz, thinly sliced)',
      'Broccoli florets (2 cups)',
      'Soy sauce (3 tbsp)',
      'Garlic (2 cloves, minced)',
      'Ginger (1 tsp, grated)',
      'Sesame oil (1 tbsp)',
      'Cooked rice (for serving)'
    ],
    instructions: [
      'Heat sesame oil in a wok over high heat.',
      'Stir-fry beef until browned; remove and set aside.',
      'Add garlic and ginger, cook 30 seconds.',
      'Add broccoli and a splash of water; cook 3-4 minutes.',
      'Return beef, add soy sauce, and toss to coat.',
      'Serve over cooked rice.'
    ]
  },
  {
    id: 'r5',
    title: 'Vegan Lentil Soup',
    category: 'Soup',
    dietary: ['vegan', 'gluten-free'],
    ingredients: [
      'Dried lentils (1 cup, rinsed)',
      'Onion (1, diced)',
      'Carrots (2, diced)',
      'Celery (2 stalks, diced)',
      'Garlic (3 cloves, minced)',
      'Vegetable broth (4 cups)',
      'Cumin (1 tsp)',
      'Salt and pepper to taste'
    ],
    instructions: [
      'Sauté onion, carrots, celery, and garlic until softened.',
      'Add lentils, cumin, and vegetable broth.',
      'Bring to a boil, then simmer 25-30 minutes until lentils are tender.',
      'Season with salt and pepper. Serve warm.'
    ]
  },
  {
    id: 'r6',
    title: 'Strawberry Banana Smoothie',
    category: 'Breakfast',
    dietary: ['vegetarian', 'gluten-free'],
    ingredients: [
      'Banana (1, frozen)',
      'Strawberries (1/2 cup, frozen)',
      'Greek yogurt (1/2 cup)',
      'Almond milk (1/2 cup)',
      'Honey (1 tsp, optional)'
    ],
    instructions: [
      'Add all ingredients to a blender.',
      'Blend until smooth and creamy.',
      'Pour into a glass and serve immediately.'
    ]
  },
  {
    id: 'r7',
    title: 'Chocolate Avocado Mousse',
    category: 'Dessert',
    dietary: ['vegan', 'gluten-free', 'dairy-free'],
    ingredients: [
      'Ripe avocados (2)',
      'Cocoa powder (1/4 cup)',
      'Maple syrup (1/4 cup)',
      'Almond milk (1/4 cup)',
      'Vanilla extract (1 tsp)',
      'Pinch of salt'
    ],
    instructions: [
      'Scoop avocado flesh into a blender.',
      'Add cocoa powder, maple syrup, almond milk, vanilla, and salt.',
      'Blend until completely smooth.',
      'Chill for 30 minutes before serving.'
    ]
  },
  {
    id: 'r8',
    title: 'Greek Quinoa Salad',
    category: 'Lunch',
    dietary: ['vegetarian', 'gluten-free'],
    ingredients: [
      'Cooked quinoa (1 cup)',
      'Cucumber (1/2, diced)',
      'Cherry tomatoes (1/2 cup, halved)',
      'Red onion (1/4, thinly sliced)',
      'Kalamata olives (1/4 cup)',
      'Feta cheese (1/4 cup, crumbled)',
      'Olive oil and lemon juice (for dressing)'
    ],
    instructions: [
      'Combine quinoa, cucumber, tomatoes, onion, olives, and feta in a bowl.',
      'Drizzle with olive oil and lemon juice.',
      'Toss gently and season with pepper.',
      'Serve chilled or at room temperature.'
    ]
  },
  {
    id: 'r9',
    title: 'Spicy Shrimp Tacos',
    category: 'Dinner',
    dietary: ['dairy-free'],
    ingredients: [
      'Shrimp (12, peeled and deveined)',
      'Corn tortillas (4)',
      'Chili powder (1 tsp)',
      'Cumin (1/2 tsp)',
      'Cabbage slaw (1 cup)',
      'Lime (1, cut into wedges)',
      'Avocado (1/2, sliced)'
    ],
    instructions: [
      'Season shrimp with chili powder and cumin.',
      'Sauté shrimp until pink, about 2 minutes per side.',
      'Warm tortillas in a dry skillet.',
      'Fill tortillas with shrimp, cabbage slaw, and avocado.',
      'Serve with lime wedges.'
    ]
  },
  {
    id: 'r10',
    title: 'Caprese Stuffed Avocado',
    category: 'Snack',
    dietary: ['vegetarian', 'gluten-free'],
    ingredients: [
      'Avocado (1, halved and pitted)',
      'Cherry tomatoes (6, halved)',
      'Fresh mozzarella balls (1/4 cup)',
      'Fresh basil (chopped)',
      'Balsamic glaze (for drizzle)',
      'Salt and pepper'
    ],
    instructions: [
      'Scoop out a little avocado flesh from each half.',
      'Fill with tomatoes, mozzarella balls, and basil.',
      'Season with salt and pepper.',
      'Drizzle with balsamic glaze and serve.'
    ]
  },
  {
    id: 'r11',
    title: 'Tomato Basil Soup',
    category: 'Soup',
    dietary: ['vegetarian', 'gluten-free'],
    ingredients: [
      'Tomatoes (4, chopped)',
      'Onion (1, diced)',
      'Garlic (2 cloves, minced)',
      'Vegetable broth (2 cups)',
      'Fresh basil (1/4 cup)',
      'Heavy cream (2 tbsp, optional)',
      'Olive oil, salt, pepper'
    ],
    instructions: [
      'Sauté onion and garlic in olive oil until soft.',
      'Add tomatoes and broth; simmer 15 minutes.',
      'Blend until smooth.',
      'Stir in basil and cream if using.',
      'Season with salt and pepper.'
    ]
  },
  {
    id: 'r12',
    title: 'Oatmeal Banana Cookies',
    category: 'Dessert',
    dietary: ['vegetarian'],
    ingredients: [
      'Rolled oats (1 1/2 cups)',
      'Ripe bananas (2, mashed)',
      'Almond butter (1/4 cup)',
      'Cinnamon (1 tsp)',
      'Raisins or chocolate chips (1/3 cup)',
      'Baking soda (1/2 tsp)'
    ],
    instructions: [
      'Preheat oven to 350°F (175°C).',
      'Mix all ingredients in a bowl until combined.',
      'Scoop tablespoon-sized portions onto a baking sheet.',
      'Flatten slightly with a fork.',
      'Bake 12-14 minutes until golden. Cool and serve.'
    ]
  },
  {
    id: 'r13',
    title: 'Caprese Salad',
    category: 'Lunch',
    dietary: ['vegetarian', 'gluten-free'],
    ingredients: [
      'Fresh mozzarella (8 oz, sliced)',
      'Tomatoes (2, sliced)',
      'Fresh basil leaves',
      'Extra virgin olive oil',
      'Balsamic glaze',
      'Salt and pepper'
    ],
    instructions: [
      'Layer tomato and mozzarella slices on a plate.',
      'Tuck fresh basil leaves between layers.',
      'Drizzle with olive oil and balsamic glaze.',
      'Season with salt and pepper. Serve immediately.'
    ]
  },
  {
    id: 'r14',
    title: 'Mango Chia Pudding',
    category: 'Breakfast',
    dietary: ['vegan', 'gluten-free', 'dairy-free'],
    ingredients: [
      'Chia seeds (1/4 cup)',
      'Coconut milk (1 cup)',
      'Mango puree (1/2 cup)',
      'Maple syrup (1 tbsp)',
      'Fresh mango cubes (for topping)'
    ],
    instructions: [
      'Whisk chia seeds, coconut milk, mango puree, and maple syrup.',
      'Refrigerate for at least 4 hours or overnight.',
      'Stir before serving.',
      'Top with fresh mango cubes.'
    ]
  }
];

function getCategories() {
  const cats = new Set();
  RECIPES.forEach(r => cats.add(r.category));
  return [...cats].sort();
}
function getDietary() {
  const diets = new Set();
  RECIPES.forEach(r => (r.dietary || []).forEach(d => diets.add(d)));
  return [...diets].sort();
}

window.__recipes = { RECIPES, getCategories, getDietary };
